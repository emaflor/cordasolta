exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    let order;
    try { order = JSON.parse(event.body); } catch { return { statusCode: 400, body: 'Invalid JSON' }; }

    if (!order.nome || !order.email || !order.letra) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing required fields' }) };
    }

    const orderData = {
      nome: String(order.nome).slice(0, 200),
      email: String(order.email).slice(0, 200),
      letra: String(order.letra).slice(0, 5000),
      ocasiao: String(order.ocasiao || '').slice(0, 100),
      estilo: String(order.estilo || '').slice(0, 100),
      duracao: String(order.duracao || '').slice(0, 50),
      prazo: String(order.prazo || '').slice(0, 50),
      extra: String(order.extra || '').slice(0, 2000),
      status: 'Novo',
      createdAt: new Date().toISOString()
    };

    const res = await fetch(`${process.env.FIREBASE_DATABASE_URL}/orders.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    if (!res.ok) throw new Error('Firebase write failed');

    // Send email notification via Resend (non-blocking — order is saved regardless)
    if (process.env.RESEND_API_KEY) {
      const fromAddr = process.env.NOTIFY_EMAIL_FROM || 'Corda Solta <orders@cordasolta.com>';
      const htmlBody = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0D0A06;color:#F5EDD8;padding:32px;border-radius:12px;">
          <h2 style="color:#C9A84C;font-size:22px;margin-bottom:4px">🎵 Novo Pedido Recebido</h2>
          <p style="color:#7A6B50;font-size:13px;margin-bottom:24px">${new Date().toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon' })}</p>

          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr>
              <td style="padding:8px 0;color:#7A6B50;width:140px;">Nome</td>
              <td style="padding:8px 0;font-weight:600">${orderData.nome}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7A6B50;">Email</td>
              <td style="padding:8px 0"><a href="mailto:${orderData.email}" style="color:#C9A84C">${orderData.email}</a></td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7A6B50;">Ocasião</td>
              <td style="padding:8px 0">${orderData.ocasiao || '—'}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7A6B50;">Estilo</td>
              <td style="padding:8px 0">${orderData.estilo || '—'}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7A6B50;">Duração</td>
              <td style="padding:8px 0">${orderData.duracao || '—'}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7A6B50;">Prazo</td>
              <td style="padding:8px 0">${orderData.prazo || '—'}</td>
            </tr>
          </table>

          <div style="margin:20px 0;padding:16px;background:#1A1510;border-radius:8px;border-left:3px solid #C9A84C;">
            <p style="color:#7A6B50;font-size:12px;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.08em">Letra / Detalhes</p>
            <p style="white-space:pre-wrap;font-size:14px">${orderData.letra}</p>
          </div>

          ${orderData.extra ? `
          <div style="margin:20px 0;padding:16px;background:#1A1510;border-radius:8px;">
            <p style="color:#7A6B50;font-size:12px;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.08em">Informações Adicionais</p>
            <p style="white-space:pre-wrap;font-size:14px">${orderData.extra}</p>
          </div>` : ''}

          <p style="margin-top:24px;font-size:12px;color:#7A6B50;text-align:center">
            Aceda ao painel de administração para gerir este pedido.
          </p>
        </div>
      `;

      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`
          },
          body: JSON.stringify({
            from: fromAddr,
            to: ['cordasolta6@gmail.com'],
            subject: `🎵 Novo Pedido: ${orderData.nome}${orderData.ocasiao ? ' – ' + orderData.ocasiao : ''}`,
            html: htmlBody
          })
        });
        if (!emailRes.ok) {
          const errBody = await emailRes.text();
          console.error('Resend email failed:', emailRes.status, errBody);
        }
      } catch (emailErr) {
        console.error('Email send error:', emailErr.message);
      }
    } else {
      console.log('RESEND_API_KEY not set — email notification skipped');
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true })
    };
  } catch (e) {
    console.error('submit-order error:', e.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to submit order' }) };
  }
};
