import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 120; // allow up to 2 min for music generation

export async function POST(request: NextRequest) {
  try {
    const { prompt, duration } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const maxDur = Math.min(duration || 10, 30);
    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Chave da API nao configurada.' },
        { status: 500 }
      );
    }

    // Call Hugging Face Inference API directly via fetch
    const hfResponse = await fetch(
      'https://api-inference.huggingface.co/models/facebook/musicgen-small',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: maxDur * 50,
          },
        }),
      }
    );

    if (!hfResponse.ok) {
      const errText = await hfResponse.text();
      console.error('HF API error:', hfResponse.status, errText);

      if (hfResponse.status === 503) {
        return NextResponse.json(
          { error: 'O modelo esta carregando. Tente novamente em 30 segundos.' },
          { status: 503 }
        );
      }
      if (hfResponse.status === 429) {
        return NextResponse.json(
          { error: 'Limite de uso atingido. Tente novamente em alguns minutos.' },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: 'Erro na API de geracao. Tente novamente.' },
        { status: 500 }
      );
    }

    const arrayBuffer = await hfResponse.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    // Detect content type from response
    const contentType = hfResponse.headers.get('content-type') || 'audio/flac';

    return NextResponse.json({
      audio: base64,
      contentType,
      prompt,
      duration: maxDur,
    });
  } catch (err) {
    console.error('Erro ao gerar musica:', err);
    return NextResponse.json(
      { error: 'Erro ao gerar musica. Tente novamente.' },
      { status: 500 }
    );
  }
}
