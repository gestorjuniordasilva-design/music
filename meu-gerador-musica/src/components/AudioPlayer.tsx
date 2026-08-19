'use client';

import { FiDownload, FiShare2 } from 'react-icons/fi';

interface AudioPlayerProps {
  audioBase64: string;
  contentType: string;
  prompt: string;
}

export default function AudioPlayer({ audioBase64, contentType, prompt }: AudioPlayerProps) {
  const audioSrc = `data:${contentType};base64,${audioBase64}`;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioSrc;
    link.download = `musicai-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        // Convert base64 to blob for sharing
        const byteCharacters = atob(audioBase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: contentType });
        const file = new File([blob], 'musicai.wav', { type: contentType });

        await navigator.share({
          title: 'Musica gerada com MusicAI',
          text: `Criei essa musica com IA! Prompt: "${prompt}"`,
          files: [file],
        });
      } catch {
        // Fallback - copy text only
        await navigator.clipboard.writeText(
          `Criei essa musica com IA no MusicAI! Prompt: "${prompt}"`
        );
        alert('Link copiado!');
      }
    }
  };

  return (
    <div className="bg-[#1a1230] border border-[#2d2250] rounded-2xl p-5 space-y-4 glow-purple">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-2xl">🎧</span> Sua Musica
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600/20 border border-green-500/30 text-green-400 hover:bg-green-600/30 transition-all text-sm"
          >
            <FiDownload /> Baixar
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 transition-all text-sm"
          >
            <FiShare2 /> Compartilhar
          </button>
        </div>
      </div>

      <audio controls src={audioSrc} className="w-full" />

      <p className="text-xs text-gray-500 truncate">
        Prompt: &quot;{prompt}&quot;
      </p>
    </div>
  );
}
