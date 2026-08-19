# 🎵 MusicAI — Seu Gerador de Musica com IA

## PASSO A PASSO PARA COLOCAR O SITE NO AR (custo R$0)

Siga na ordem. Cada passo leva poucos minutos.

---

## PASSO 1: Criar conta no Supabase (banco de dados + login Google)

1. Acesse: https://supabase.com
2. Clique em "Start your project" e entre com sua conta do GitHub
   - Se nao tem GitHub, crie em https://github.com (e gratis)
3. Clique em "New Project"
4. Preencha:
   - Name: `musicai`
   - Database Password: crie uma senha forte e anote
   - Region: escolha o mais perto (South America se tiver)
5. Clique "Create new project" e aguarde (~2 minutos)

### Configurar o banco de dados:
1. No menu lateral, clique em "SQL Editor"
2. Clique em "New query"
3. Copie TODO o conteudo do arquivo `supabase-setup.sql` e cole la
4. Clique em "Run" (botao verde)
5. Deve aparecer "Success" embaixo

### Configurar Login com Google:
1. No menu lateral, clique em "Authentication" > "Providers"
2. Encontre "Google" e clique para expandir
3. Ative o toggle "Enable Google provider"
4. Agora voce precisa criar as credenciais do Google:
   - Acesse: https://console.cloud.google.com
   - Crie um novo projeto (ou use um existente)
   - Va em "APIs & Services" > "Credentials"
   - Clique "Create Credentials" > "OAuth client ID"
   - Application type: "Web application"
   - Name: "MusicAI"
   - Authorized redirect URIs: adicione a URL que o Supabase mostra
     (algo como `https://xxxx.supabase.co/auth/v1/callback`)
   - Clique "Create"
   - Copie o "Client ID" e "Client Secret"
5. Volte ao Supabase e cole o Client ID e Client Secret
6. Clique "Save"

### Pegar as chaves do Supabase:
1. No menu lateral, clique em "Settings" > "API"
2. Anote:
   - **Project URL** (algo como `https://xxxxx.supabase.co`)
   - **anon public key** (uma chave longa)

---

## PASSO 2: Criar conta no Hugging Face (IA de musica e letra)

1. Acesse: https://huggingface.co e crie uma conta
2. Va em: https://huggingface.co/settings/tokens
3. Clique "Create new token"
4. Name: "MusicAI", Type: "Read"
5. Clique "Create" e copie o token

---

## PASSO 3: Colocar o site no ar com Vercel

### Preparar o codigo:
1. Acesse: https://github.com e faca login
2. Clique no "+" no canto superior direito > "New repository"
3. Name: `meu-gerador-musica`
4. Deixe como "Public" e clique "Create repository"
5. Agora suba os arquivos:
   - Na pagina do repositorio, clique "uploading an existing file"
   - Arraste TODOS os arquivos e pastas do projeto para la
   - Clique "Commit changes"

### Ou pelo terminal (se souber usar):
```bash
cd meu-gerador-musica
git init
git add .
git commit -m "primeiro commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/meu-gerador-musica.git
git push -u origin main
```

### Deploy na Vercel:
1. Acesse: https://vercel.com
2. Faca login com GitHub
3. Clique "Add New..." > "Project"
4. Encontre "meu-gerador-musica" e clique "Import"
5. Em "Environment Variables", adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = a URL do Supabase (Passo 1)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = a anon key do Supabase (Passo 1)
   - `HUGGINGFACE_API_KEY` = o token do Hugging Face (Passo 2)
6. Clique "Deploy"
7. Aguarde ~2 minutos
8. Pronto! Seu site esta no ar! 🎉

### Atualizar URL de callback no Supabase:
1. Copie a URL que a Vercel gerou (tipo `https://meu-gerador-musica.vercel.app`)
2. Volte ao Supabase > Authentication > URL Configuration
3. Em "Site URL", coloque a URL da Vercel
4. Em "Redirect URLs", adicione: `https://meu-gerador-musica.vercel.app/auth/callback`
5. Salve

---

## PRONTO! 🎉

Seu site esta no ar com:
- ✅ Interface bonita estilo Suno
- ✅ Login com Google (1 clique)
- ✅ Geracao de musica com IA
- ✅ Geracao de letra com IA
- ✅ 15 estilos musicais
- ✅ Painel admin com contadores
- ✅ Download e compartilhamento
- ✅ Funciona no celular

### Links uteis:
- Seu site: `https://meu-gerador-musica.vercel.app`
- Painel admin: `https://meu-gerador-musica.vercel.app/admin`
- Dashboard Supabase: https://supabase.com/dashboard
- Dashboard Vercel: https://vercel.com/dashboard

### Duvidas?
Me pergunte a qualquer momento! Estou aqui para ajudar.
