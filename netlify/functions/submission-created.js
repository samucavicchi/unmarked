// Netlify trigger automatico su ogni submission di un Form Netlify
// Viene eseguita ogni volta che qualcuno invia un form sul sito.
// Gestisce i form "northern-line-premier" e "northern-line-locandina".

const PREZZO_LOCANDINA = 5;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Avviso interno a hello@ con tutti i dati del form (richiesta di Samu, 02/12/2026).
// Rispondendo alla mail si scrive direttamente a chi ha compilato il form.
const ETICHETTE = { nome: 'Nome', cognome: 'Cognome', email: 'Email', telefono: 'Telefono', copie: 'Copie', codice_fiscale: 'Codice fiscale',
  indirizzo: 'Indirizzo', cap: 'CAP', citta: 'Città', provincia: 'Provincia', partecipanti: 'Partecipanti', stato: 'Stato' };
async function avvisoInterno(oggetto, intro, d) {
  try {
    const righe = Object.entries(d || {}).filter(([k, v]) => !['bot-field', 'privacy', 'ip', 'user_agent', 'referrer'].includes(k) && String(v ?? '').trim())
      .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#777;font-size:13px;white-space:nowrap;vertical-align:top;">${esc(ETICHETTE[k] || k)}</td><td style="padding:6px 0;font-size:14px;color:#111;">${esc(v)}</td></tr>`).join('');
    const email = String(d.email || '').trim();
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Sito Unmarked', email: 'hello@unmarked.it' },
        to: [{ email: 'hello@unmarked.it', name: 'Unmarked' }],
        ...(email.includes('@') ? { replyTo: { email, name: `${d.nome || ''} ${d.cognome || ''}`.trim() || email } } : {}),
        subject: oggetto,
        tags: ['avviso-interno'],
        htmlContent: `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;max-width:560px;"><p style="font-size:15px;color:#111;margin:0 0 14px;">${esc(intro)}</p><table cellpadding="0" cellspacing="0">${righe}</table><p style="font-size:12px;color:#999;margin-top:18px;">Ricevuto il ${new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' })}. Rispondi a questa mail per scrivere direttamente a chi ha compilato il form. Tutte le richieste: Netlify → Forms.</p></div>`,
      }),
    });
    if (!res.ok) console.error('Brevo error (avviso interno):', await res.text());
  } catch (e) { console.error('avviso interno:', e); }
}

// Conferma di prenotazione della locandina di Northern Line
async function confermaLocandina(d) {
  const email = String(d.email || '').trim();
  if (!email.includes('@')) return { statusCode: 200, body: 'no email' };
  const nome = esc(d.nome);
  const copie = Math.min(5, Math.max(1, parseInt(d.copie, 10) || 1));
  const totale = copie * PREZZO_LOCANDINA;
  const riga = (label, val, ultima) => `
                <tr>
                  <td style="padding:18px 0;${ultima ? '' : 'border-bottom:1px solid rgba(201,185,154,0.1);'}">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">${label}</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">${val}</span>
                  </td>
                </tr>`;
  const html = `
<!DOCTYPE html>
<html lang="it">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#0E0C0A;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0E0C0A;padding:48px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr><td style="padding:0 40px 40px;text-align:center;">
          <span style="font-family:Georgia,serif;font-size:20px;font-weight:400;letter-spacing:0.15em;text-transform:uppercase;color:#FAFAF8;">UNMARKED<span style="color:#C4855A;">.</span></span>
        </td></tr>
        <tr><td style="background:#161310;border:1px solid rgba(201,185,154,0.12);padding:48px 40px;">
          <p style="font-size:9px;font-weight:500;letter-spacing:0.28em;text-transform:uppercase;color:#C4855A;margin:0 0 20px;">Northern Line · Locandina</p>
          <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;font-style:italic;color:#FAFAF8;margin:0 0 24px;line-height:1.2;">Grazie, è tua.</h1>
          <p style="font-size:14px;font-weight:300;color:rgba(250,250,248,0.6);line-height:1.8;margin:0 0 32px;">
            Ciao ${nome},<br/><br/>
            abbiamo ricevuto la tua prenotazione della locandina di <em>Northern Line</em>. La trovi pronta in sala la sera della première, a tuo nome.<br/><br/>
            Grazie davvero: progetti come questo li portiamo avanti quasi da soli, e ogni locandina ci aiuta a partire per la prossima storia.
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,185,154,0.15);border-bottom:1px solid rgba(201,185,154,0.15);margin-bottom:32px;">
            ${riga('La tua prenotazione', `${copie} ${copie === 1 ? 'locandina' : 'locandine'} A3 · ${totale} €`)}
            ${riga('Ritiro', '17 dicembre 2026 · Sala Martinovich, Bassano del Grappa')}
            ${riga('Pagamento', 'Al ritiro: in contanti, PayPal o Revolut', true)}
          </table>
          <p style="font-size:13px;font-weight:300;color:rgba(250,250,248,0.4);line-height:1.75;margin:0;">
            La fattura elettronica la emettiamo con i dati che ci hai lasciato.<br/>Per qualsiasi cosa rispondi pure a questa mail.<br/><br/>
            A presto,<br/>
            <span style="color:rgba(250,250,248,0.6);">Samuele &amp; Alice · Unmarked</span>
          </p>
        </td></tr>
        <tr><td style="padding:28px 40px;text-align:center;">
          <p style="font-size:10px;font-weight:300;color:rgba(250,250,248,0.18);letter-spacing:0.05em;margin:0;">unmarked.it &nbsp;·&nbsp; hello@unmarked.it</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Unmarked', email: 'hello@unmarked.it' },
      to: [{ email, name: `${d.nome || ''} ${d.cognome || ''}`.trim() || email }],
      subject: 'La tua locandina di Northern Line è prenotata',
      htmlContent: html,
    }),
  });
  if (!res.ok) {
    console.error('Brevo error (locandina):', await res.text());
    return { statusCode: 500, body: 'Email error' };
  }
  return { statusCode: 200, body: 'ok' };
}

exports.handler = async (event) => {
  try {
    const payload = JSON.parse(event.body).payload;

    if (payload.form_name === 'northern-line-locandina') {
      const d = payload.data || {};
      await avvisoInterno(`Nuova locandina: ${d.nome || ''} ${d.cognome || ''} · ${d.copie || 1} ${String(d.copie) === '1' || !d.copie ? 'copia' : 'copie'}`.replace(/\s+/g, ' '),
        'Qualcuno ha prenotato la locandina di Northern Line. Ecco i dati:', d);
      return await confermaLocandina(payload.data);
    }

    // Ignora tutti gli altri form
    if (payload.form_name !== 'northern-line-premier') {
      return { statusCode: 200, body: 'ignored' };
    }

    const { nome, cognome, email, partecipanti, stato } = payload.data;
    const nomeCompleto = `${nome} ${cognome}`;
    const posti = partecipanti === '1' ? '1 persona' : `${partecipanti} persone`;
    const isListaAttesa = stato === 'lista-attesa';
    await avvisoInterno(`${isListaAttesa ? 'Lista d\'attesa' : 'Nuovo iscritto'} première: ${nomeCompleto} · ${posti}`,
      isListaAttesa ? 'Nuova iscrizione alla lista d\'attesa della première di Northern Line:' : 'Nuova iscrizione alla première di Northern Line (posto confermato):', payload.data);

    const htmlEmail = isListaAttesa ? `
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#0E0C0A;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0E0C0A;padding:48px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td style="padding:0 40px 40px;text-align:center;">
              <span style="font-family:Georgia,serif;font-size:20px;font-weight:400;letter-spacing:0.15em;text-transform:uppercase;color:#FAFAF8;">
                UNMARKED<span style="color:#C4855A;">.</span>
              </span>
            </td>
          </tr>
          <tr>
            <td style="background:#161310;border:1px solid rgba(201,185,154,0.12);padding:48px 40px;">
              <p style="font-size:9px;font-weight:500;letter-spacing:0.28em;text-transform:uppercase;color:#C4855A;margin:0 0 20px;">
                Première · 17 Dicembre 2026
              </p>
              <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;font-style:italic;color:#FAFAF8;margin:0 0 24px;line-height:1.2;">
                Sei in lista d'attesa.
              </h1>
              <p style="font-size:14px;font-weight:300;color:rgba(250,250,248,0.6);line-height:1.8;margin:0 0 32px;">
                Ciao ${nome},<br/><br/>
                la sala è al completo, ma abbiamo registrato la tua iscrizione alla lista d'attesa per la première di <em>Northern Line</em>.<br/><br/>
                Se qualcuno disdice il primo spettacolo (ore 20:00), il posto viene assegnato in ordine di iscrizione.<br/><br/>
                Se raggiungiamo 50 persone in lista, organizzeremo un <strong style="font-weight:400;">secondo spettacolo alle 21:30</strong>. Ti avviseremo non appena confermato.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,185,154,0.15);border-bottom:1px solid rgba(201,185,154,0.15);margin-bottom:32px;">
                <tr>
                  <td style="padding:18px 0;border-bottom:1px solid rgba(201,185,154,0.1);">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">Data</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">17 Dicembre 2026 · ore 21:30 (secondo spettacolo, da confermare)</span><br/><span style="font-size:12px;font-weight:300;color:rgba(250,250,248,0.5);">oppure ore 20:00, se si libera un posto nel primo</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 0;border-bottom:1px solid rgba(201,185,154,0.1);">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">Luogo</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">Sala Martinovich · Bassano del Grappa</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 0;">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">Partecipanti richiesti</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">${posti}</span>
                  </td>
                </tr>
              </table>
              <p style="font-size:13px;font-weight:300;color:rgba(250,250,248,0.4);line-height:1.75;margin:0;">
                Ti aggiorneremo non appena avremo notizie.<br/><br/>
                A presto,<br/>
                <span style="color:rgba(250,250,248,0.6);">Samuele &amp; Alice · Unmarked</span>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 40px;text-align:center;">
              <p style="font-size:10px;font-weight:300;color:rgba(250,250,248,0.18);letter-spacing:0.05em;margin:0;">
                unmarked.it &nbsp;·&nbsp; hello@unmarked.it
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>` : `
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#0E0C0A;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0E0C0A;padding:48px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td style="padding:0 40px 40px;text-align:center;">
              <span style="font-family:Georgia,serif;font-size:20px;font-weight:400;letter-spacing:0.15em;text-transform:uppercase;color:#FAFAF8;">
                UNMARKED<span style="color:#C4855A;">.</span>
              </span>
            </td>
          </tr>
          <tr>
            <td style="background:#161310;border:1px solid rgba(201,185,154,0.12);padding:48px 40px;">
              <p style="font-size:9px;font-weight:500;letter-spacing:0.28em;text-transform:uppercase;color:#C4855A;margin:0 0 20px;">
                Première · 17 Dicembre 2026
              </p>
              <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;font-style:italic;color:#FAFAF8;margin:0 0 24px;line-height:1.2;">
                Il tuo posto è riservato.
              </h1>
              <p style="font-size:14px;font-weight:300;color:rgba(250,250,248,0.6);line-height:1.8;margin:0 0 32px;">
                Ciao ${nome},<br/><br/>
                abbiamo registrato la tua adesione alla première di <em>Northern Line</em>.<br/>
                Ti aspettiamo il <strong style="color:rgba(250,250,248,0.85);font-weight:400;">17 dicembre 2026 alle 20:00</strong>.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,185,154,0.15);border-bottom:1px solid rgba(201,185,154,0.15);margin-bottom:32px;">
                <tr>
                  <td style="padding:18px 0;border-bottom:1px solid rgba(201,185,154,0.1);">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">Luogo</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">Sala Martinovich · Bassano del Grappa</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 0;border-bottom:1px solid rgba(201,185,154,0.1);">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">Orario</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">Ore 20:00</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 0;border-bottom:1px solid rgba(201,185,154,0.1);">
                    <span style="font-size:8px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:#C4855A;display:block;margin-bottom:5px;">Partecipanti</span>
                    <span style="font-size:14px;font-weight:300;color:#FAFAF8;">${posti}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 0;">
                    <a href="https://maps.google.com/?q=Via+Ognissanti+2,+Bassano+del+Grappa" style="display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:400;letter-spacing:0.16em;text-transform:uppercase;color:#C4855A;text-decoration:none;">
                      &#9679; Apri in Google Maps
                    </a>
                  </td>
                </tr>
              </table>
              <p style="font-size:13px;font-weight:300;color:rgba(250,250,248,0.4);line-height:1.75;margin:0;">
                L'ingresso è libero. In caso di variazioni ti contatteremo a questo indirizzo email.<br/><br/>
                A presto,<br/>
                <span style="color:rgba(250,250,248,0.6);">Samuele &amp; Alice · Unmarked</span>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 40px;text-align:center;">
              <p style="font-size:10px;font-weight:300;color:rgba(250,250,248,0.18);letter-spacing:0.05em;margin:0;">
                unmarked.it &nbsp;·&nbsp; hello@unmarked.it
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const subject = isListaAttesa
      ? 'Lista d\'attesa — Northern Line, 17 dicembre'
      : 'Posto confermato — Northern Line, 17 dicembre';

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Unmarked', email: 'hello@unmarked.it' },
        to: [{ email, name: nomeCompleto }],
        subject,
        htmlContent: htmlEmail,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('Brevo error:', err);
      return { statusCode: 500, body: 'Email error' };
    }

    return { statusCode: 200, body: 'ok' };

  } catch (err) {
    console.error('submission-created error:', err);
    return { statusCode: 500, body: 'Server error' };
  }
};
