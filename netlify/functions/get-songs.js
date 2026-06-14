exports.handler = async () => {
  try {
    const res = await fetch(`${process.env.FIREBASE_DATABASE_URL}/songs.json`);
    if (!res.ok) throw new Error('Firebase error');
    const data = await res.json();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
      body: JSON.stringify(data)
    };
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to fetch songs' }) };
  }
};
