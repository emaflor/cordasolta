exports.handler = async () => {
  try {
    const { getDatabase } = await import('@netlify/database');
    const db = getDatabase();
    const rows = await db.sql`SELECT key, value FROM content`;
    const content = {};
    for (const row of rows) content[row.key] = row.value;
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
      body: JSON.stringify(content)
    };
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to fetch content' }) };
  }
};
