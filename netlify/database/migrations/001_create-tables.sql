CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nome TEXT NOT NULL,
  email TEXT NOT NULL,
  letra TEXT NOT NULL,
  ocasiao TEXT DEFAULT '',
  estilo TEXT DEFAULT '',
  duracao TEXT DEFAULT '',
  prazo TEXT DEFAULT '',
  extra TEXT DEFAULT '',
  status TEXT DEFAULT 'Novo',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT '',
  emoji TEXT DEFAULT '🎵',
  color TEXT DEFAULT '',
  audio_url TEXT DEFAULT '',
  duration TEXT DEFAULT '',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
