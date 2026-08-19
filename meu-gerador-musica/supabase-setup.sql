-- =============================================
-- RODE ESTE SQL NO SUPABASE (SQL Editor)
-- Ele cria as tabelas necessarias para o site
-- =============================================

-- Tabela de perfis de usuario
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de acessos diarios
CREATE TABLE IF NOT EXISTS daily_access (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  accessed_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de musicas geradas
CREATE TABLE IF NOT EXISTS generations (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  prompt TEXT,
  style TEXT,
  lyrics TEXT,
  duration_seconds INTEGER,
  audio_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indice para consultas por data
CREATE INDEX IF NOT EXISTS idx_daily_access_date ON daily_access(accessed_at);
CREATE INDEX IF NOT EXISTS idx_generations_user ON generations(user_id);

-- Habilitar RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

-- Politicas de seguranca
CREATE POLICY "Usuarios podem ver seu proprio perfil"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuarios podem atualizar seu proprio perfil"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Qualquer um pode inserir perfil"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuarios podem ver seus proprios acessos"
  ON daily_access FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuarios podem registrar acesso"
  ON daily_access FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios podem ver suas musicas"
  ON generations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuarios podem criar musicas"
  ON generations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Funcao para criar perfil automaticamente ao cadastrar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil automaticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- View para estatisticas do admin (sem RLS)
CREATE OR REPLACE VIEW admin_stats AS
SELECT
  (SELECT COUNT(*) FROM profiles) AS total_users,
  (SELECT COUNT(DISTINCT user_id) FROM daily_access WHERE accessed_at = CURRENT_DATE) AS today_access,
  (SELECT COUNT(*) FROM generations) AS total_generations,
  (SELECT COUNT(*) FROM generations WHERE created_at >= CURRENT_DATE) AS today_generations;

-- Funcao RPC para buscar stats (acessivel pelo frontend)
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS JSON AS $$
  SELECT json_build_object(
    'total_users', (SELECT COUNT(*) FROM profiles),
    'today_access', (SELECT COUNT(DISTINCT user_id) FROM daily_access WHERE accessed_at = CURRENT_DATE),
    'total_generations', (SELECT COUNT(*) FROM generations),
    'today_generations', (SELECT COUNT(*) FROM generations WHERE created_at >= CURRENT_DATE)
  );
$$ LANGUAGE sql SECURITY DEFINER;
