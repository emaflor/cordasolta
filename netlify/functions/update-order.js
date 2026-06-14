const VALID_STATUSES = ['Novo', 'Em Processo', 'Concluído', 'Cancelado'];

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    let body;
    try { body = JSON.parse(event.body); } catch { return { statusCode: 400, body: 'Invalid JSON' }; }

    const { id, status } = body;
    if (!id || !status) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing id or status' }) };
    }
    if (!VALID_STATUSES.includes(status)) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid status' }) };
    }

    const safeId = String(id).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeId) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid id' }) };
    }

    const res = await fetch(`${process.env.FIREBASE_DATABASE_URL}/orders/${safeId}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });

    if (!res.ok) throw new Error('Firebase update failed: ' + res.status);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true })
    };
  } catch (e) {
    console.error('update-order error:', e.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to update order' }) };
  }
};
