exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const b = JSON.parse(event.body || '{}');
  const email = String(b.email || '').trim();
  // Consensi separati (dal muro degli articoli, 14/12/2026): MARKETING solo se spuntato; un "no" non cancella un sì dato prima.
  const attributes = {};
  if (b.marketing === true) attributes.MARKETING = true;  // (FONTE non si tocca: sovrascriverebbe quella di altre iscrizioni, es. annunci Namibia)

  if (!email || !email.includes('@')) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Email non valida' }),
    };
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
        'accept': 'application/json',
      },
      body: JSON.stringify({
        email,
        ...(Object.keys(attributes).length ? { attributes } : {}),
        listIds: [6],
        updateEnabled: true,
      }),
    });

    // 201 = nuovo contatto, 204 = già esistente aggiornato
    if (res.status === 201 || res.status === 204) {
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true }),
      };
    }

    const data = await res.json();
    return {
      statusCode: 400,
      body: JSON.stringify({ error: data.message || 'Errore Brevo' }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Errore server' }),
    };
  }
};
