exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const { getDatabase } = await import('@netlify/database');
    const db = getDatabase();
    const rows = await db.sql`SELECT * FROM orders ORDER BY created_at DESC`;
    const orders = {};
    for (const row of rows) {
      orders[row.id] = {
        id: row.id,
        nome: row.nome,
        email: row.email,
        letra: row.letra,
        ocasiao: row.ocasiao,
        estilo: row.estilo,
        duracao: row.duracao,
        prazo: row.prazo,
        extra: row.extra,
        status: row.status,
        createdAt: row.created_at
      };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify(orders)
    };
  } catch (e) {
    console.error('get-orders error:', e.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to fetch orders' }) };
  }
};
