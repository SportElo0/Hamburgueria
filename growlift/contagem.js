// conta a visita só para quem já tocou em "Pode" no aviso da página inicial (Web Analytics da Vercel, sem cookies)
try { if (localStorage.getItem('growlift-contagem') === 'sim') { const e = document.createElement('script'); e.id = 'contagem'; e.src = '/_vercel/insights/script.js'; e.defer = true; document.head.append(e); } } catch {}
