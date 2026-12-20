import { NextRequest, NextResponse } from 'next/server';
import { getUidFromSession, consumeQuota, DAILY_LIMITS } from '@/lib/apiGuard';

// Creates a short-lived session token for OpenAI's Realtime API.
// The browser then connects to OpenAI directly with that token.
export async function GET(request: NextRequest) {
  const uid = await getUidFromSession();
  if (!uid) {
    return NextResponse.json({ error: 'Please sign in to use voice interviews' }, { status: 401 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'Voice interview is not configured' }, { status: 500 });
  }

  if (!(await consumeQuota(uid, 'voice', DAILY_LIMITS.voice))) {
    return NextResponse.json(
      { error: `Daily voice interview limit reached (${DAILY_LIMITS.voice}). Try again tomorrow.` },
      { status: 429 }
    );
  }

  try {
    const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-realtime-preview-2024-12-17',
        voice: 'alloy', // Options: alloy, echo, shimmer
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Realtime API error:', error);
      return NextResponse.json({ error: 'Failed to create session' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Session creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create session' },
      { status: 500 }
    );
  }
}