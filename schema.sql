-- Skema Database Teman Bicara AI (v5.1 - Ruang Curhat Natural & Healing Planner Terpisah)
-- Migrasi data dari skema aplikasi lama ke nama kolom yang dipakai V5.1.
DO $$
BEGIN
  IF to_regclass('public.users') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'name')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'nama') THEN
      ALTER TABLE users RENAME COLUMN name TO nama;
    END IF;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS max_budget INTEGER DEFAULT 150000;
  END IF;

  IF to_regclass('public.chat_sessions') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_sessions' AND column_name = 'category')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_sessions' AND column_name = 'kategori') THEN
      ALTER TABLE chat_sessions RENAME COLUMN category TO kategori;
    END IF;
    ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'ACTIVE';
    ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS started_at TIMESTAMP;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_sessions' AND column_name = 'created_at') THEN
      UPDATE chat_sessions SET started_at = COALESCE(started_at, created_at);
    ELSE
      UPDATE chat_sessions SET started_at = CURRENT_TIMESTAMP WHERE started_at IS NULL;
    END IF;
    ALTER TABLE chat_sessions ALTER COLUMN started_at SET DEFAULT CURRENT_TIMESTAMP;
  END IF;

  IF to_regclass('public.chat_messages') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_messages' AND column_name = 'role')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_messages' AND column_name = 'sender') THEN
      ALTER TABLE chat_messages RENAME COLUMN role TO sender;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_messages' AND column_name = 'content')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_messages' AND column_name = 'message_text') THEN
      ALTER TABLE chat_messages RENAME COLUMN content TO message_text;
    END IF;
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS chat_messages_role_check;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_messages' AND column_name = 'sender') THEN
      UPDATE chat_messages SET sender = 'ai' WHERE sender = 'assistant';
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.chat_messages'::regclass AND conname = 'chat_messages_sender_check') THEN
        ALTER TABLE chat_messages ADD CONSTRAINT chat_messages_sender_check CHECK (sender IN ('user', 'ai'));
      END IF;
    END IF;
  END IF;

  IF to_regclass('public.mood_logs') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'mood_logs' AND column_name = 'mood_score')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'mood_logs' AND column_name = 'stress_level') THEN
      ALTER TABLE mood_logs DROP CONSTRAINT IF EXISTS mood_logs_mood_score_check;
      UPDATE mood_logs SET mood_score = 6 - mood_score;
      ALTER TABLE mood_logs RENAME COLUMN mood_score TO stress_level;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'mood_logs' AND column_name = 'note')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'mood_logs' AND column_name = 'trigger_note') THEN
      ALTER TABLE mood_logs RENAME COLUMN note TO trigger_note;
    END IF;
    ALTER TABLE mood_logs ADD COLUMN IF NOT EXISTS kategori VARCHAR(50) DEFAULT 'Diri Sendiri';
    ALTER TABLE mood_logs ADD COLUMN IF NOT EXISTS primary_emotion VARCHAR(50);
    ALTER TABLE mood_logs ADD COLUMN IF NOT EXISTS ai_reframe TEXT;
    ALTER TABLE mood_logs ADD COLUMN IF NOT EXISTS logged_at TIMESTAMP;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'mood_logs' AND column_name = 'created_at') THEN
      UPDATE mood_logs SET logged_at = created_at WHERE logged_at IS NULL;
    END IF;
    ALTER TABLE mood_logs ALTER COLUMN logged_at SET DEFAULT CURRENT_TIMESTAMP;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'mood_logs' AND column_name = 'user_id') THEN
      ALTER TABLE mood_logs ALTER COLUMN user_id DROP NOT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.mood_logs'::regclass AND conname = 'mood_logs_stress_level_check') THEN
      ALTER TABLE mood_logs ADD CONSTRAINT mood_logs_stress_level_check CHECK (stress_level BETWEEN 1 AND 10);
    END IF;
  END IF;

  IF to_regclass('public.action_plans') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'action_plans' AND column_name = 'title')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'action_plans' AND column_name = 'tugas') THEN
      ALTER TABLE action_plans RENAME COLUMN title TO tugas;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'action_plans' AND column_name = 'is_done')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'action_plans' AND column_name = 'selesai') THEN
      ALTER TABLE action_plans RENAME COLUMN is_done TO selesai;
    END IF;
    ALTER TABLE action_plans ADD COLUMN IF NOT EXISTS hari VARCHAR(20) DEFAULT 'Hari 1';
    ALTER TABLE action_plans ADD COLUMN IF NOT EXISTS kategori_energi VARCHAR(20) DEFAULT 'Ringan';
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'action_plans' AND column_name = 'user_id') THEN
      ALTER TABLE action_plans ALTER COLUMN user_id DROP NOT NULL;
    END IF;
  END IF;

  IF to_regclass('public.referrals') IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'referrals' AND column_name = 'consent_given')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'referrals' AND column_name = 'user_consent') THEN
      ALTER TABLE referrals RENAME COLUMN consent_given TO user_consent;
    END IF;
    ALTER TABLE referrals ADD COLUMN IF NOT EXISTS user_consent BOOLEAN DEFAULT FALSE;
    ALTER TABLE referrals ADD COLUMN IF NOT EXISTS rekomendasi_klinik TEXT;
    ALTER TABLE referrals ADD COLUMN IF NOT EXISTS ringkasan_laporan TEXT;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'referrals' AND column_name = 'user_id') THEN
      ALTER TABLE referrals ALTER COLUMN user_id DROP NOT NULL;
    END IF;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    max_budget INTEGER DEFAULT 150000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    kategori VARCHAR(50) DEFAULT 'Diri Sendiri',
    status VARCHAR(30) DEFAULT 'ACTIVE',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES chat_sessions(id) ON DELETE CASCADE,
    sender VARCHAR(10) CHECK (sender IN ('user', 'ai')),
    message_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mood_logs (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES chat_sessions(id) ON DELETE CASCADE,
    kategori VARCHAR(50) DEFAULT 'Diri Sendiri',
    primary_emotion VARCHAR(50),
    stress_level INTEGER CHECK (stress_level BETWEEN 1 AND 10),
    trigger_note TEXT,
    ai_reframe TEXT,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS action_plans (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES chat_sessions(id) ON DELETE CASCADE,
    hari VARCHAR(20) NOT NULL,
    tugas TEXT NOT NULL,
    kategori_energi VARCHAR(20) DEFAULT 'Ringan',
    selesai BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS referrals (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES chat_sessions(id) ON DELETE CASCADE,
    user_consent BOOLEAN DEFAULT FALSE,
    rekomendasi_klinik TEXT,
    ringkasan_laporan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_mood_logs_session ON mood_logs(session_id, logged_at);
CREATE INDEX IF NOT EXISTS idx_mood_logs_category ON mood_logs(kategori, logged_at);
CREATE INDEX IF NOT EXISTS idx_action_plans_session ON action_plans(session_id, id);
CREATE INDEX IF NOT EXISTS idx_referrals_session ON referrals(session_id, created_at);

INSERT INTO users (id, nama, email, max_budget)
VALUES (1, 'Mahasiswa Uji Coba', 'user@temanbicara.id', 150000)
ON CONFLICT DO NOTHING;

INSERT INTO chat_sessions (id, user_id, kategori, status)
VALUES (1, 1, 'Pendidikan', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO mood_logs (session_id, kategori, primary_emotion, stress_level, trigger_note, ai_reframe)
SELECT 1, seed.kategori, seed.primary_emotion, seed.stress_level, seed.trigger_note, seed.ai_reframe
FROM (VALUES
  ('Pendidikan', 'Kurang baik', 6, 'Deadline bab 3 dan revisi dosen', 'Membagi bab 3 menjadi sub-bagian 30 menit membantu menurunkan beban awal.'),
  ('Pendidikan', 'Berat', 8, 'Bingung merancang pengujian sistem skripsi', 'Fokus menguji satu alur utama lebih dulu sudah merupakan progres nyata.'),
  ('Kerja', 'Biasa', 5, 'Jadwal rapat padat', 'Prioritaskan 2 tugas paling berdampak hari ini.'),
  ('Keluarga', 'Baik', 3, 'Diskusi santai akhir pekan', 'Momen jeda bersama keluarga menjaga kestabilan energi.'),
  ('Cinta', 'Baik', 4, 'Komunikasi berjalan lancar', 'Kejelasan ekspektasi mengurangi beban pikiran.')
) AS seed(kategori, primary_emotion, stress_level, trigger_note, ai_reframe)
WHERE NOT EXISTS (
  SELECT 1 FROM mood_logs existing
  WHERE existing.session_id = 1
    AND existing.kategori = seed.kategori
    AND existing.trigger_note = seed.trigger_note
);

INSERT INTO action_plans (session_id, hari, tugas, kategori_energi, selesai)
SELECT 1, seed.hari, seed.tugas, seed.kategori_energi, seed.selesai
FROM (VALUES
  ('Hari 1', 'Latihan Grounding 5-4-3-2-1 selama 2 menit saat mulai cemas', 'Ringan', TRUE),
  ('Hari 2', 'Pecah 1 target skripsi menjadi sub-tugas 25 menit (Pomodoro)', 'Ringan', TRUE),
  ('Hari 3', 'Tulis 1 kalimat pemicu stres sebelum tidur agar pikiran lebih lega', 'Ringan', FALSE)
) AS seed(hari, tugas, kategori_energi, selesai)
WHERE NOT EXISTS (
  SELECT 1 FROM action_plans existing
  WHERE existing.session_id = 1 AND existing.tugas = seed.tugas
);

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM users), 1));
SELECT setval(pg_get_serial_sequence('chat_sessions', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM chat_sessions), 1));
SELECT setval(pg_get_serial_sequence('chat_messages', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM chat_messages), 1));
SELECT setval(pg_get_serial_sequence('mood_logs', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM mood_logs), 1));
SELECT setval(pg_get_serial_sequence('action_plans', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM action_plans), 1));
SELECT setval(pg_get_serial_sequence('referrals', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM referrals), 1));
