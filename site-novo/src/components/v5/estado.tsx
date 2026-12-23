"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { contar, descrever, EXPEDIENTE_PADRAO, grade, type Expediente } from "@/lib/v5/semana";

type Semana = {
  expediente: Expediente;
  aberta: boolean[];
  /** Verdadeiro quando a grade veio dos controles e não de toques avulsos. */
  regular: boolean;
  horas: number;
  descricao: string | null;
  mudarExpediente: (e: Expediente) => void;
  pintar: (i: number, aberta: boolean) => void;
};

const Ctx = createContext<Semana | null>(null);

/** O horário que a pessoa marca na grade segue com ela até a mensagem do fim da página. */
export function SemanaProvider({ children }: { children: React.ReactNode }) {
  const [expediente, setExpediente] = useState<Expediente>(EXPEDIENTE_PADRAO);
  const [aberta, setAberta] = useState(() => grade(EXPEDIENTE_PADRAO));
  const [regular, setRegular] = useState(true);
  const valor = useMemo<Semana>(
    () => ({
      expediente,
      aberta,
      regular,
      horas: contar(aberta),
      descricao: regular ? descrever(expediente) : null,
      mudarExpediente: (e) => {
        setExpediente(e);
        setAberta(grade(e));
        setRegular(true);
      },
      pintar: (i, v) => {
        setAberta((g) => (g[i] === v ? g : g.map((x, k) => (k === i ? v : x))));
        setRegular(false);
      },
    }),
    [expediente, aberta, regular],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useSemana() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSemana fora do SemanaProvider");
  return s;
}
