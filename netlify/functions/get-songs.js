exports.handler = async () => {
  try {
    const { getDatabase } = await import('@netlify/database');
    const db = getDatabase();
    const rows = await db.sql`SELECT * FROM songs ORDER BY created_at ASC`;
    const songs = {};
    for (const row of rows) {
      songs[row.id] = {
        id: row.id,
        title: row.title,
        description: row.description,
        category: row.category,
        emoji: row.emoji,
        color: row.color,
        audioUrl: row.audio_url,
        duration: row.duration,
        active: row.active,
        createdAt: row.created_at
      };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
      body: JSON.stringify(songs)
    };
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to fetch songs' }) };
  }
};
