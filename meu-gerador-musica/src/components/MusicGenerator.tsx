'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { User } from '@supabase/supabase-js';
import LyricsEditor from './LyricsEditor';
import AudioPlayer from './AudioPlayer';
import { FiMusic, FiClock, FiZap } from 'react-icons/fi';

const STYLES = [
  { id: 'pop', label: '🎸 Pop', prompt: 'catchy pop song with acoustic guitar and upbeat rhythm' },
  { id: 'rock', label: '🎸 Rock', prompt: 'rock song with electric guitar riffs and powerful drums' },
  { id: 'lofi', label: '🎹 Lo-Fi', prompt: 'lo-fi chill beats, smooth and relaxing, for studying' },
  { id: 'electronic', label: '🎶 Eletronica', prompt: 'electronic dance music with synth and energetic beat' },
  { id: 'hiphop', label: '🎤 Hip-Hop', prompt: 'hip-hop beat with heavy bass and trap drums' },
  { id: 'jazz', label: '🎷 Jazz', prompt: 'smooth jazz with saxophone, piano and double bass' },
  { id: 'classical', label: '🎻 Classica', prompt: 'classical orchestral piece with strings and piano' },
  { id: 'bossanova', label: '🇧🇷 Bossa Nova', prompt: 'Brazilian bossa nova with smooth jazz guitar' },
  { id: 'sertanejo', label: '🤠 Sertanejo', prompt: 'Brazilian sertanejo with acoustic guitar and romantic feel' },
  { id: 'funk', label: '🎺 Funk BR', prompt: 'Brazilian funk beat with heavy bass and percussion' },
  { id: 'forro', label: '🪗 Forro', prompt: 'Brazilian forro with accordion, triangle and zabumba' },
  { id: 'reggae', label: '🏝️ Reggae', prompt: 'reggae rhythm with guitar skank and bass groove' },
  { id: 'rnb', label: '💜 R&B', prompt: 'smooth R&B with soulful vocals and modern production' },
  { id: 'ambient', label: '🌙 Ambient', prompt: 'ambient atmospheric soundscape, ethereal and dreamy' },
  { id: 'cinematic', label: '🎬 Cinematico', prompt: 'epic cinematic score with orchestra and dramatic tension' },
];

export default function MusicGenerator() {
  const [user, setUser] = useState<User | null>(null);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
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

  const handleGenerate = async () => {
    if (!user) {
      // Forcar login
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
      // Montar prompt final
      let finalPrompt = selectedStyle.prompt;
      if (lyrics.trim()) {
        finalPrompt += `. Song lyrics context: ${lyrics.substring(0, 200)}`;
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

      // Salvar no banco
      await supabase.from('generations').insert({
        user_id: user.id,
        prompt: finalPrompt,
        style: selectedStyle.id,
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

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Crie Musica com IA
        </h1>
        <p className="text-gray-400 text-lg">
          Escolha um estilo, escreva a letra e gere sua musica em segundos
        </p>
      </div>

      {/* Estilo */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-300">
          <FiMusic className="inline mr-1.5" />
          Estilo Musical
        </label>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedStyle.id === style.id
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'bg-[#1a1230] border border-[#2d2250] text-gray-300 hover:border-brand-500/50 hover:text-white'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {/* Letra */}
      <LyricsEditor
        lyrics={lyrics}
        onLyricsChange={setLyrics}
        style={selectedStyle.label}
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
        <p className="text-xs text-gray-500">
          Dica: comece com 10 segundos. Duracoes maiores demoram mais para gerar.
        </p>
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
