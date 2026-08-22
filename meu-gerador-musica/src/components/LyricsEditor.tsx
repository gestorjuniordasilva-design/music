'use client';

import { useState } from 'react';
import { FiZap, FiEdit3 } from 'react-icons/fi';

interface LyricsEditorProps {
  lyrics: string;
  onLyricsChange: (lyrics: string) => void;
  style: string;
}

export default function LyricsEditor({ lyrics, onLyricsChange, style }: LyricsEditorProps) {
  const [theme, setTheme] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async (withTheme: boolean) => {
    setGenerating(true);
    try {
      const response = await fetch('/api/generate-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: withTheme ? theme : '',
          style: style,
        }),
      });

      const data = await response.json();
      if (data.lyrics) {
        onLyricsChange(data.lyrics);
      }
    } catch (error) {
      console.error('Erro ao gerar letra:', error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-300">
        <FiEdit3 className="inline mr-1.5" />
        Letra da Musica (opcional)
      </label>

      {/* Campo de tema para gerar letra */}
      <div className="flex gap-2">
        <input
          type="text"
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          placeholder="Tema da letra (ex: amor, saudade, festa...)"
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#0f0a1a] border border-[#2d2250] text-white placeholder-gray-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all text-sm"
        />
      </div>

      {/* Botoes para gerar letra */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => handleGenerate(false)}
          disabled={generating}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600/20 border border-brand-500/30 text-brand-400 hover:bg-brand-600/30 transition-all text-sm disabled:opacity-50"
        >
          <FiZap className={generating ? 'animate-spin' : ''} />
          {generating ? 'Gerando...' : 'Gerar Letra Aleatoria'}
        </button>
        <button
          onClick={() => handleGenerate(true)}
          disabled={generating || !theme.trim()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 hover:bg-purple-600/30 transition-all text-sm disabled:opacity-50"
        >
          <FiZap className={generating ? 'animate-spin' : ''} />
          {generating ? 'Gerando...' : 'Gerar Baseado no Tema'}
        </button>
      </div>

      {/* Area de texto da letra */}
      <textarea
        value={lyrics}
        onChange={(e) => onLyricsChange(e.target.value)}
        placeholder={"Escreva sua letra aqui ou use os botoes acima para gerar automaticamente...\n\n[Verse 1]\nSua letra aqui...\n\n[Chorus]\nRefrao aqui..."}
        rows={10}
        className="w-full px-4 py-3 rounded-xl bg-[#0f0a1a] border border-[#2d2250] text-white placeholder-gray-600 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all text-sm font-mono leading-relaxed resize-y"
      />

      <p className="text-xs text-gray-500">
        Dica: Escreva o tema no idioma desejado â a letra sera gerada no mesmo idioma. Voce pode incluir instrucoes de arranjo entre colchetes, como [Solo de Guitarra] ou [Intro com Piano].
      </p>
    </div>
  );
}
