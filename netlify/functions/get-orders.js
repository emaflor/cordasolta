exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const res = await fetch(`${process.env.FIREBASE_DATABASE_URL}/orders.json`);
    if (!res.ok) throw new Error('Firebase error ' + res.status);
    const data = await res.json();
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      },
      body: JSON.stringify(data || {})
    };
  } catch (e) {
    console.error('get-orders error:', e.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to fetch orders' }) };
  }
};
