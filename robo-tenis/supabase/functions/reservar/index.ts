import { adminDb, cors, json, stripe, usuario } from "./comum.ts";

const HORA_MS = 3600000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const user = await usuario(req);
    if (!user) return json({ erro: "Entre com seu celular para reservar." }, 401);
    const st = stripe();
    if (!st) return json({ erro: "O pagamento ainda não está configurado." }, 503);

    const { academia_id, inicio } = await req.json();
    const ini = new Date(inicio);
    if (!academia_id || isNaN(ini.getTime())) return json({ erro: "Horário inválido." }, 400);
    if (ini.getUTCMinutes() !== 0 || ini.getUTCSeconds() !== 0) return json({ erro: "Escolha um horário cheio." }, 400);
    if (ini.getTime() <= Date.now()) return json({ erro: "Esse horário já passou." }, 400);
    const fim = new Date(ini.getTime() + HORA_MS);

    const db = adminDb();
    const { data: jogador } = await db.from("jogadores").select("*").eq("id", user.id).maybeSingle();
    if (!jogador) return json({ erro: "Complete seu cadastro antes de reservar." }, 400);

    const diaSP = new Date(ini.getTime() - 3 * HORA_MS).toISOString().slice(0, 10);
    const horaSP = new Date(ini.getTime() - 3 * HORA_MS).getUTCHours();
    const { data: bloco } = await db
      .from("blocos")
      .select("*")
      .eq("academia_id", academia_id)
      .lte("inicio", diaSP)
      .gte("fim", diaSP)
      .maybeSingle();
    if (!bloco) return json({ erro: "O robô não está nessa academia nesse dia." }, 400);
    if (horaSP < bloco.hora_abre || horaSP >= bloco.hora_fecha) return json({ erro: "Fora do horário de funcionamento." }, 400);

    // Regra do negócio (01/12/2026): o mesmo jogador não pode ter dois horários seguidos.
    // Conta reservas pagas, em uso ou concluídas, e as pendentes que ainda não expiraram.
    const { data: vizinhas, error: errViz } = await db
      .from("reservas")
      .select("id, status, expira_em")
      .eq("jogador_id", jogador.id)
      .neq("status", "cancelada")
      .or(`fim.eq.${ini.toISOString()},inicio.eq.${fim.toISOString()}`);
    if (errViz) throw errViz;
    const agora = Date.now();
    const seguida = (vizinhas ?? []).some(
      (r) => r.status !== "pendente" || (r.expira_em && new Date(r.expira_em).getTime() > agora),
    );
    if (seguida) return json({ erro: "Não dá para reservar dois horários seguidos. Escolha outro horário." }, 409);

    const { data: ocupados, error: errOc } = await db.rpc("horarios_ocupados", {
      p_inicio: ini.toISOString(),
      p_fim: fim.toISOString(),
    });
    if (errOc) throw errOc;
    if (ocupados && ocupados.length > 0) return json({ erro: "Esse horário acabou de ser reservado. Escolha outro." }, 409);

    let customerId = jogador.stripe_customer_id as string | null;
    if (!customerId) {
      const c = await st.customers.create({
        name: jogador.nome,
        email: jogador.email ?? undefined,
        phone: jogador.celular ?? undefined,
        metadata: { jogador_id: jogador.id },
      });
      customerId = c.id;
      await db.from("jogadores").update({ stripe_customer_id: customerId }).eq("id", jogador.id);
    }

    const { data: reserva, error: errRes } = await db
      .from("reservas")
      .insert({
        jogador_id: jogador.id,
        academia_id,
        inicio: ini.toISOString(),
        fim: fim.toISOString(),
        valor_centavos: bloco.preco_centavos,
        status: "pendente",
        expira_em: new Date(Date.now() + 15 * 60000).toISOString(),
      })
      .select()
      .single();
    if (errRes) throw errRes;

    const pi = await st.paymentIntents.create({
      amount: bloco.preco_centavos,
      currency: "brl",
      customer: customerId,
      setup_future_usage: "off_session",
      payment_method_types: ["card"],
      description: `Robô de tênis: 1 hora`,
      metadata: { reserva_id: reserva.id, tipo: "hora" },
    });
    await db.from("reservas").update({ stripe_payment_intent_id: pi.id }).eq("id", reserva.id);

    return json({ reserva_id: reserva.id, client_secret: pi.client_secret });
  } catch (e) {
    console.error(e);
    return json({ erro: "Não deu para reservar agora. Tente de novo em instantes." }, 500);
  }
});
