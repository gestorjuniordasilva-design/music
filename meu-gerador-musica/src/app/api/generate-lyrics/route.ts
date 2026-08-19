import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme, style } = body;

    let promptText = '';

    if (theme && theme.trim() !== '') {
      promptText = `Write song lyrics in the style of ${style || 'pop'}. The theme is: ${theme}. Write a complete song with verse, chorus, and bridge. Write the lyrics only, no explanations. Format with [Verse], [Chorus], [Bridge] labels.`;
    } else {
      promptText = `Write original song lyrics in the style of ${style || 'pop'}. Be creative and write about an interesting topic. Write a complete song with verse, chorus, and bridge. Write the lyrics only, no explanations. Format with [Verse], [Chorus], [Bridge] labels.`;
    }

    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      // Return fallback lyrics if no API key
      return NextResponse.json({ lyrics: generateFallbackLyrics(style || 'pop'), fallback: true });
    }

    // Call HF API directly via fetch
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
            max_new_tokens: 500,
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
        lyrics: generateFallbackLyrics(style || 'pop'),
        fallback: true,
      });
    }

    const data = await hfResponse.json();

    // HF returns an array with generated_text
    let lyrics = '';
    if (Array.isArray(data) && data.length > 0 && data[0].generated_text) {
      lyrics = data[0].generated_text.trim();
    } else if (data.generated_text) {
      lyrics = data.generated_text.trim();
    } else {
      lyrics = generateFallbackLyrics(style || 'pop');
    }

    return NextResponse.json({ lyrics });
  } catch (err) {
    console.error('Erro ao gerar letra:', err);
    return NextResponse.json({
      lyrics: generateFallbackLyrics('pop'),
      fallback: true,
    });
  }
}

function generateFallbackLyrics(style: string): string {
  const lyrics: Record<string, string> = {
    pop: `[Verse 1]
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
This is where I wanna stay`,
    rock: `[Verse 1]
Thunder rolling through the night
Electric sparks ignite the sky
Guitars screaming, drums so tight
We were born to rock and fly

[Chorus]
Rise up, feel the fire burn
Every bridge we cross, we learn
Rock and roll will never die
We will reach beyond the sky

[Verse 2]
Stages set and lights are blazing
Crowd is wild and never fading
Every note we play is raging
History in the making`,
  };

  return lyrics[style] || lyrics['pop'];
}
