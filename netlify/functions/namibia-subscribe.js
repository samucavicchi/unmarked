// /namibia-in-diretta — iscrizione gratuita a Unmarked + diario Namibia (13/12/2026)
// Consensi separati (testi di Alice): ISCRIZIONE obbligatoria (diario + contenuti editoriali), MARKETING facoltativo.
// Il contatto entra nella lista "Namibia in diretta" e nella newsletter editoriale (6); il consenso marketing
// è salvato a parte nell'attributo MARKETING (le mail commerciali vanno SOLO a chi ha MARKETING = true).
// Subito dopo parte la mail di benvenuto "Sei a bordo".
//
// Da configurare su Netlify (variabili d'ambiente), dopo l'ok di Samu:
//   BREVO_API_KEY            già presente
//   BREVO_NAMIBIA_LIST_ID    id della lista "Namibia in diretta" in Brevo
// Attributi Brevo usati: NOME, COGNOME (esistono già) + MARKETING (booleano), FONTE (testo), DATA_ISCRIZIONE (data)

const LISTA_NEWSLETTER = 6;
const MITTENTE = { email: 'hello@unmarked.it', name: 'Samuele & Alice · Unmarked' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function benvenuto(nome) {
  const p = (t) => `<p style="font-size:15px;font-weight:300;color:rgba(250,250,248,0.72);line-height:1.8;margin:0 0 18px;">${t}</p>`;
  return `<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><meta name="color-scheme" content="dark" /><title>Sei a bordo</title></head>
<body style="margin:0;padding:0;background:#0E0C0A;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">La prima cartolina dalla Namibia arriva la sera del 23 dicembre.</div>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0E0C0A;padding:44px 0;"><tr><td align="center">
<table width="660" cellpadding="0" cellspacing="0" style="max-width:660px;width:100%;">
<tr><td style="padding:0 40px 36px;text-align:center;"><a href="https://unmarked.it" style="text-decoration:none;"><span style="font-family:Georgia,serif;font-size:20px;letter-spacing:0.15em;text-transform:uppercase;color:#FAFAF8;">UNMARKED<span style="color:#C4855A;">.</span></span></a></td></tr>
<tr><td style="background:#161310;border:1px solid rgba(201,185,154,0.12);padding:44px 40px 26px;">
<p style="font-size:9px;font-weight:600;letter-spacing:0.28em;text-transform:uppercase;color:#C4855A;margin:0 0 20px;">Namibia in diretta · 23 dicembre – 5 gennaio</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:400;font-style:italic;color:#FAFAF8;margin:0 0 24px;line-height:1.2;">Sei a bordo${nome ? ', ' + esc(nome) : ''}.</h1>
${p('Il 20 dicembre partiamo per la Namibia e da quel momento viaggi con noi.')}
${p('Dalla sera del <strong style="color:#FAFAF8;font-weight:600;">23 dicembre</strong>, per 14 sere, ti arriva qui una cartolina dal deserto: le foto migliori della giornata e com\'è andata davvero, scritto da noi. Dune, canyon, strade sterrate, notti sotto le stelle.')}
${p('Un consiglio: sposta questa mail nella posta principale (o aggiungi hello@unmarked.it ai contatti), così le cartoline non finiscono in Promozioni.')}
${p('Se hai domande sul viaggio, o vuoi dirci cosa ti piacerebbe vedere, rispondi pure a questa mail: la leggiamo noi.')}
<p style="font-size:14px;font-weight:300;color:rgba(250,250,248,0.4);line-height:1.75;margin:10px 0 0;">Ci vediamo nel deserto,<br/><span style="color:rgba(250,250,248,0.72);">Samuele & Alice · Unmarked</span></p>
</td></tr>
<tr><td style="padding:28px 40px;text-align:center;"><p style="font-size:10px;font-weight:300;color:rgba(250,250,248,0.28);line-height:1.9;margin:0;">
<a href="https://unmarked.it" style="color:rgba(250,250,248,0.28);text-decoration:none;">unmarked.it</a><br/>
Ricevi questa mail perché ti sei iscritto ad Unmarked su unmarked.it/namibia-in-diretta. Per cancellarti in qualsiasi momento usa il link in fondo alle cartoline o rispondi a questa mail.<br/>
<a href="https://unmarked.it/privacy-iscrizione" style="color:rgba(250,250,248,0.28);text-decoration:underline;">Informativa privacy</a></p></td></tr>
</table></td></tr></table></body></html>`;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  let b = {};
  try { b = JSON.parse(event.body || '{}'); } catch { /* corpo non valido */ }
  const email = String(b.email || '').trim().toLowerCase();
  const nome = String(b.nome || '').trim().slice(0, 60);
  const cognome = String(b.cognome || '').trim().slice(0, 60);
  const fonte = String(b.fonte || 'landing').replace(/[^a-z0-9-]/gi, '').slice(0, 40) || 'landing';

  if (b.sito) return { statusCode: 200, body: JSON.stringify({ success: true }) }; // trappola anti-bot
  if (!nome) return { statusCode: 400, body: JSON.stringify({ error: 'Scrivi il tuo nome' }) }; // cognome facoltativo dal 15/12
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { statusCode: 400, body: JSON.stringify({ error: 'Email non valida' }) };
  if (b.iscrizione !== true) return { statusCode: 400, body: JSON.stringify({ error: 'Per iscriverti spunta la prima casella' }) };

  const lista = Number(process.env.BREVO_NAMIBIA_LIST_ID || 0);
  if (!lista) return { statusCode: 503, body: JSON.stringify({ error: 'Iscrizioni non ancora attive' }) };
  const H = { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' };

  try {
    const attributes = { NOME: nome, ...(cognome ? { COGNOME: cognome } : {}), FONTE: fonte, DATA_ISCRIZIONE: new Date().toISOString().slice(0, 10) };
    if (b.marketing === true) attributes.MARKETING = true; // un "no" non cancella un consenso dato prima: si revoca dal link nelle mail
    const res = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST', headers: H,
      body: JSON.stringify({ email, attributes, listIds: [lista, LISTA_NEWSLETTER], updateEnabled: true }),
    });
    if (!(res.status === 201 || res.status === 204)) {
      const data = await res.json().catch(() => ({}));
      return { statusCode: 400, body: JSON.stringify({ error: data.message || 'Errore Brevo' }) };
    }
    // mail di benvenuto (se non parte, l'iscrizione resta valida)
    await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: H,
      body: JSON.stringify({ sender: MITTENTE, replyTo: { email: 'hello@unmarked.it' }, to: [{ email, name: `${nome} ${cognome}`.trim() }],
        subject: 'Sei a bordo: dal 23 dicembre la Namibia nella tua mail', htmlContent: benvenuto(nome), tags: ['namibia-benvenuto'] }),
    }).catch(() => {});
    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: 'Errore server' }) };
  }
};
