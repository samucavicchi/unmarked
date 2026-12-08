// /start — iscrizione unica Unmarked con interessi (piano lead generation, 07/12/2026)
// Una lista sola (newsletter, id 6) + etichette negli attributi del contatto.
// Doppia conferma (GDPR): Brevo manda la mail di conferma; il contatto entra in lista solo dopo il clic.
//
// Da configurare su Netlify (variabili d'ambiente), dopo l'ok di Samu:
//   BREVO_API_KEY         già presente
//   BREVO_DOI_TEMPLATE_ID id del modello "Conferma iscrizione" in Brevo (deve contenere {{ doubleoptin }})
// Attributi da creare in Brevo (Contatti › Impostazioni › Attributi), tipo testo:
//   INTERESSI  (es. "viaggi,fotografia")   FONTE  (es. "start", "reel-namibia", "magnet-namibia")
//   e il campo NOME (FIRSTNAME esiste già di serie)

const LISTA = 6;
const INTERESSI_OK = ['viaggi', 'namibia', 'islanda', 'africa', 'nord', 'fotografia', 'shop', 'film'];

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

  let b = {};
  try { b = JSON.parse(event.body || '{}'); } catch { /* corpo non valido */ }
  const email = String(b.email || '').trim().toLowerCase();
  const nome = String(b.nome || '').trim().slice(0, 60);
  const fonte = String(b.fonte || 'start').replace(/[^a-z0-9-]/gi, '').slice(0, 40) || 'start';
  const interessi = [...new Set((Array.isArray(b.interessi) ? b.interessi : []).map(String).filter((x) => INTERESSI_OK.includes(x)))];

  if (b.sito) return { statusCode: 200, body: JSON.stringify({ success: true }) }; // trappola anti-bot (campo nascosto)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { statusCode: 400, body: JSON.stringify({ error: 'Email non valida' }) };
  if (!b.consenso) return { statusCode: 400, body: JSON.stringify({ error: 'Serve il consenso per scriverti' }) };

  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID || 0);
  if (!templateId) return { statusCode: 503, body: JSON.stringify({ error: 'Iscrizioni non ancora attive' }) };

  const ritorno = 'https://unmarked.it/start/grazie';
  try {
    const res = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        email,
        includeListIds: [LISTA],
        templateId,
        redirectionUrl: ritorno,
        attributes: { ...(nome ? { FIRSTNAME: nome } : {}), INTERESSI: interessi.join(','), FONTE: fonte },
      }),
    });
    if (res.status === 201 || res.status === 204) return { statusCode: 200, body: JSON.stringify({ success: true }) };
    const data = await res.json().catch(() => ({}));
    return { statusCode: 400, body: JSON.stringify({ error: data.message || 'Errore Brevo' }) };
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: 'Errore server' }) };
  }
};
