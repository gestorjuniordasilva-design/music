import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme, style } = body;

    // Detect language from theme input
    const isPortuguese = theme && /[Ã Ã¡Ã¢Ã£Ã©ÃªÃ­Ã³Ã´ÃµÃºÃ§ÃÃÃÃÃÃÃÃÃÃÃÃ]/.test(theme);
    const hasLatinChars = theme && /^[a-zA-ZÃ Ã¡Ã¢Ã£Ã©ÃªÃ­Ã³Ã´ÃµÃºÃ§ÃÃÃÃÃÃÃÃÃÃÃÃ\s.,!?'-]+$/.test(theme.trim());

    // If theme contains Portuguese diacritics or common Portuguese words, generate in Portuguese
    const ptWords = ['amor', 'saudade', 'jesus', 'cristo', 'deus', 'vida', 'coraÃ§Ã£o', 'mundo', 'noite', 'dia', 'festa', 'alegria', 'paz', 'esperanÃ§a', 'fÃ©', 'famÃ­lia', 'casa', 'terra', 'mar', 'sol', 'lua', 'estrela', 'tempo', 'sonho', 'paixÃ£o', 'alma', 'forÃ§a', 'liberdade', 'felicidade', 'amigo', 'mÃ£e', 'pai'];
    const themeWords = (theme || '').toLowerCase().split(/\s+/);
    const hasPtWord = themeWords.some((w: string) => ptWords.includes(w));

    const generateInPortuguese = isPortuguese || hasPtWord;

    let promptText = '';
    const langInstruction = generateInPortuguese
      ? 'Write the lyrics entirely in Brazilian Portuguese. DO NOT write in English.'
      : 'Write the lyrics in English.';

    if (theme && theme.trim() !== '') {
      promptText = `Write song lyrics in the style of ${style || 'pop'}. The theme is: ${theme}. ${langInstruction} Write a complete song with verse, chorus, and bridge. Write the lyrics only, no explanations. Format with [Verse], [Chorus], [Bridge] labels. Include arrangement notes in brackets where relevant (e.g. [Guitar Solo], [Bass Drop], [Drum Fill]).`;
    } else {
      promptText = `Write original song lyrics in the style of ${style || 'pop'}. Be creative and write about an interesting topic. ${langInstruction} Write a complete song with verse, chorus, and bridge. Write the lyrics only, no explanations. Format with [Verse], [Chorus], [Bridge] labels.`;
    }

    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ lyrics: generateFallbackLyrics(generateInPortuguese), fallback: true });
    }

    const hfResponse = await fetch(
      'https://api-inference.huggingface.co/models/mistralai/Mixtral-8x7B-Instruct-v0.1',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: promptText,
          parameters: {
            max_new_tokens: 600,
            temperature: 0.8,
            top_p: 0.9,
            return_full_text: false,
          },
        }),
      }
    );

    if (!hfResponse.ok) {
      console.error('HF lyrics API error:', hfResponse.status);
      return NextResponse.json({
        lyrics: generateFallbackLyrics(generateInPortuguese),
        fallback: true,
      });
    }

    const data = await hfResponse.json();

    let lyrics = '';
    if (Array.isArray(data) && data.length > 0 && data[0].generated_text) {
      lyrics = data[0].generated_text.trim();
    } else if (data.generated_text) {
      lyrics = data.generated_text.trim();
    } else {
      lyrics = generateFallbackLyrics(generateInPortuguese);
    }

    return NextResponse.json({ lyrics });
  } catch (err) {
    console.error('Erro ao gerar letra:', err);
    return NextResponse.json({
      lyrics: generateFallbackLyrics(false),
      fallback: true,
    });
  }
}

function generateFallbackLyrics(portuguese: boolean): string {
  if (portuguese) {
    return `[Verse 1]
Caminhando pelas ruas dessa cidade
Luzes brilham como estrelas no ceu
Cada passo que eu dou traz felicidade
A musica toca e o mundo e meu

[Chorus]
Aumenta o som, deixa a musica tocar
Dancando sem parar, sem se preocupar
Nada vai me impedir de sonhar
Esse e o lugar onde eu quero ficar

[Verse 2]
Sinto o ritmo pulsar na minha alma
A melodia me faz viver
Cada nota me traz a calma
A musica e tudo pra mim, meu ser

[Chorus]
Aumenta o som, deixa a musica tocar
Dancando sem parar, sem se preocupar
Nada vai me impedir de sonhar
Esse e o lugar onde eu quero ficar`;
  }

  return `[Verse 1]
Walking down the street tonight
City lights are shining bright
Every step I take feels right
Music playing, feeling alive

[Chorus]
Turn it up, let the music play
Dancing through another day
Nothing gonna stand in my way
This is where I wanna stay

[Verse 2]
Hear the rhythm in my soul
Let the melody take control
Every beat makes me feel whole
Music is my heart and soul

[Chorus]
Turn it up, let the music play
Dancing through another day
Nothing gonna stand in my way
This is where I wanna stay`;
}
