import { describe, expect, it } from 'vitest';
// @ts-expect-error build script in plain JavaScript
import { comando, deveLigar, ligar, SEGREDO, TAREFA } from '../scripts/despertador.mjs';

const ok = { VERCEL: '1', VERCEL_ENV: 'production', PAINEL_URL: 'https://painel.example/', CRON_SECRET: 's'.repeat(40), POSTGRES_URL: 'postgres://x' };

describe('despertador da Agenda', () => {
  it('só liga no build de produção, com tudo configurado', () => {
    expect(deveLigar(ok)).toEqual({ ok: true, url: 'https://painel.example/api/instagram/tick' });
    for (const ruim of [{ VERCEL_ENV: 'preview' }, { VERCEL: undefined }, { DESPERTADOR: '0' }, { CRON_SECRET: 'curto' }, { POSTGRES_URL: '' }, { PAINEL_URL: 'http://painel.example' }, { PAINEL_URL: "https://x'; drop table y" }])
      expect(deveLigar({ ...ok, ...ruim }).ok).toBe(false);
  });

  it('a chave vai para o cofre e nunca para o texto da tarefa', async () => {
    for (const existe of [false, true]) {
      const chamadas: { texto: string; valores: unknown[] }[] = [];
      const sql = async (t: TemplateStringsArray, ...valores: unknown[]) => {
        chamadas.push({ texto: t.join('?'), valores });
        return existe && t.join('?').includes('from vault.secrets') ? [{ id: 'abc' }] : [];
      };
      await ligar(sql, 'https://painel.example/api/instagram/tick', ok.CRON_SECRET);
      const comChave = chamadas.filter((c) => c.valores.includes(ok.CRON_SECRET));
      expect(comChave.map((c) => c.texto.includes(existe ? 'vault.update_secret' : 'vault.create_secret'))).toEqual([true]);
      const tarefa = chamadas.find((c) => c.valores[0] === TAREFA);
      expect(tarefa?.valores[2]).toBe(comando('https://painel.example/api/instagram/tick'));
      expect(String(tarefa?.valores[2])).toContain(SEGREDO);
      expect(JSON.stringify(tarefa)).not.toContain(ok.CRON_SECRET);
    }
  });
});
