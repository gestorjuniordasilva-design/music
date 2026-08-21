'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { User } from '@supabase/supabase-js';
import LyricsEditor from './LyricsEditor';
import AudioPlayer from './AudioPlayer';
import { FiMusic, FiClock, FiZap, FiSliders } from 'react-icons/fi';

const POPULAR_STYLES = [
  'Pop', 'Rock', 'Lo-Fi', 'Eletronica', 'Hip-Hop', 'Jazz', 'Classica',
  'Bossa Nova', 'Sertanejo', 'Funk', 'Forro', 'Reggae', 'R&B', 'Ambient',
  'Cinematico', 'Blues', 'Country', 'Metal', 'Punk', 'Soul', 'Gospel',
  'Samba', 'MPB', 'Pagode', 'Axe', 'Trap', 'Drill', 'Dubstep', 'House',
  'Techno', 'Trance', 'Drum and Bass', 'K-Pop', 'J-Pop', 'Afrobeat',
  'Dancehall', 'Ska', 'Grunge', 'Indie', 'Alternative', 'Folk',
  'Acoustic', 'Opera', 'Chillwave', 'Synthwave', 'Vaporwave',
  'Progressive Rock', 'Psychedelic', 'Disco', 'Motown', 'New Wave',
  'Post-Punk', 'Shoegaze', 'Dream Pop', 'Emo', 'Hardcore',
  'Death Metal', 'Black Metal', 'Power Metal', 'Thrash Metal',
  'Reggaeton', 'Cumbia', 'Salsa', 'Bachata', 'Tango', 'Flamenco',
  'Celtic', 'Medieval', 'Chiptune', '8-bit', 'Lounge', 'Swing',
  'Big Band', 'Bebop', 'Smooth Jazz', 'Fusion', 'Latin Jazz',
  'World Music', 'New Age', 'Meditation', 'Cinematic Epic',
  'Soundtrack', 'Musical Theater', 'Cabaret', 'Chanson',
  'Fado', 'Zouk', 'Kizomba', 'Semba', 'Kuduro', 'Baile Funk',
  'Piseiro', 'Arrocha', 'Tecnobrega', 'Lambada', 'Maracatu',
  'Frevo', 'Choro', 'Tropicalia', 'Manguebeat',
];

export default function MusicGenerator() {
  const [user, setUser] = useState<User | null>(null);
  const [styleText, setStyleText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Pop']);
  const [showAllStyles, setShowAllStyles] = useState(false);
  const [description, setDescription] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [duration, setDuration] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState<{ audio: string; contentType: string; prompt: string } | null>(null);
  const [error, setError] = useState('');

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const displayedStyles = showAllStyles ? POPULAR_STYLES : POPULAR_STYLES.slice(0, 20);

  const handleGenerate = async () => {
    if (!user) {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      return;
    }

    setGenerating(true);
    setError('');
    setResult(null);
    setProgress('Preparando o modelo de IA...');

    try {
      // Build the style prompt from tags + free text
      const allStyles = [...selectedTags];
      if (styleText.trim()) {
        allStyles.push(styleText.trim());
      }
      const stylePrompt = allStyles.length > 0
        ? allStyles.join(', ')
        : 'pop';

      // Build the final prompt
      let finalPrompt = `${stylePrompt} music`;

      // Add description/arrangement instructions
      if (description.trim()) {
        finalPrompt += `. Musical arrangement: ${description.trim()}`;
      }

      // Add lyrics context
      if (lyrics.trim()) {
        finalPrompt += `. Song context: ${lyrics.substring(0, 300)}`;
      }

      setProgress('Gerando sua musica... isso pode levar ate 2 minutos');

      const response = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          duration: duration,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao gerar musica');
      }

      setResult({
        audio: data.audio,
        contentType: data.contentType,
        prompt: finalPrompt,
      });

      // Save to DB
      await supabase.from('generations').insert({
        user_id: user.id,
        prompt: finalPrompt,
        style: stylePrompt,
        lyrics: lyrics || null,
        duration_seconds: duration,
      });

      setProgress('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao gerar musica. Tente novamente.';
      setError(message);
      setProgress('');
    } finally {
      setGenerating(false);
    }
  };

  const combinedStyle = [...selectedTags, styleText].filter(Boolean).join(', ') || 'Pop';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Crie Musica com IA
        </h1>
        <p className="text-gray-400 text-lg">
          Descreva o estilo, escreva a letra e gere sua musica em segundos
        </p>
      </div>

      {/* Estilo Musical */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-300">
          <FiMusic className="inline mr-1.5" />
          Estilo Musical (clique para selecionar ou digite abaixo)
        </label>

        {/* Tags clicaveis */}
        <div className="flex flex-wrap gap-1.5">
          {displayedStyles.map((style) => (
            <button
              key={style}
              onClick={() => toggleTag(style)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedTags.includes(style)
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : 'bg-[#1a1230] border border-[#2d2250] text-gray-400 hover:border-brand-500/50 hover:text-white'
              }`}
            >
              {style}
            </button>
          ))}
          <button
            onClick={() => setShowAllStyles(!showAllStyles)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1a1230] border border-brand-500/30 text-brand-400 hover:bg-brand-600/20 transition-all"
          >
            {showAllStyles ? 'Ver menos â²' : `+${POPULAR_STYLES.length - 20} estilos â¼`}
          </button>
        </div>

        {/* Campo livre para digitar estilo */}
        <input
          type="text"
          value={styleText}
          onChange={(e) => setStyleText(e.target.value)}
          placeholder="Ou digite o estilo que quiser (ex: Sertanejo Universitario com Viola Caipira)"
          className="w-full px-4 py-2.5 rounded-xl bg-[#0f0a1a] border border-[#2d2250] text-white placeholder-gray-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all text-sm"
        />

        {selectedTags.length > 0 && (
          <p className="text-xs text-brand-400">
            Estilos selecionados: {combinedStyle}
          </p>
        )}
      </div>

      {/* Descricao Musical / Arranjos */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-300">
          <FiSliders className="inline mr-1.5" />
          Descricao Musical e Arranjos (opcional)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={"Descreva os arranjos e instrumentos que voce quer na musica.\n\nExemplos:\n- Solo de guitarra antes do refrao\n- Intro suave com piano, depois entra bateria forte\n- Baixo marcante na estrofe 1\n- Solo de saxofone no bridge\n- Bateria intensa no final\n- Comeca acustico e vai crescendo"}
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-[#0f0a1a] border border-[#2d2250] text-white placeholder-gray-600 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all text-sm leading-relaxed resize-y"
        />
        <p className="text-xs text-gray-500">
          Dica: descreva instrumentos, solos, intensidade e estrutura da musica. A IA vai interpretar suas instrucoes.
        </p>
      </div>

      {/* Letra */}
      <LyricsEditor
        lyrics={lyrics}
        onLyricsChange={setLyrics}
        style={combinedStyle}
      />

      {/* Duracao */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-300">
          <FiClock className="inline mr-1.5" />
          Duracao: {duration} segundos
        </label>
        <input
          type="range"
          min={5}
          max={30}
          step={5}
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          className="w-full h-2 rounded-full bg-[#2d2250] appearance-none cursor-pointer accent-brand-500"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>5s</span>
          <span>10s</span>
          <span>15s</span>
          <span>20s</span>
          <span>25s</span>
          <span>30s</span>
        </div>
      </div>

      {/* Botao Gerar */}
      <button
        onClick={handleGenerate}
        disabled={generating}
        className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
          generating
            ? 'bg-brand-600/50 text-brand-200 cursor-not-allowed pulse-glow'
            : 'bg-gradient-to-r from-brand-600 to-purple-600 text-white hover:from-brand-500 hover:to-purple-500 shadow-xl shadow-brand-600/30 hover:shadow-brand-500/40'
        }`}
      >
        {generating ? (
          <>
            <div className="w-5 h-5 border-2 border-brand-200 border-t-transparent rounded-full animate-spin" />
            Gerando...
          </>
        ) : user ? (
          <>
            <FiZap /> Gerar Musica
          </>
        ) : (
          <>
            <FiZap /> Entrar e Gerar Musica
          </>
        )}
      </button>

      {/* Status */}
      {progress && (
        <div className="text-center py-6 space-y-3">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
          </div>
          <p className="text-brand-400 font-medium">{progress}</p>
          <p className="text-gray-500 text-sm">Nao feche a pagina</p>
        </div>
      )}

      {/* Erro */}
      {error && (
        <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Resultado */}
      {result && (
        <AudioPlayer
          audioBase64={result.audio}
          contentType={result.contentType}
          prompt={result.prompt}
        />
      )}

      {/* Footer */}
      <div className="text-center pt-8 pb-4 border-t border-[#2d2250]/50">
        <p className="text-gray-600 text-xs">
          Powered by Meta MusicGen | Feito com IA
        </p>
      </div>
    </div>
  );
}
