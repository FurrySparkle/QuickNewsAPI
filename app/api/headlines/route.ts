import { NextResponse } from 'next/server';

// --- CONFIGURATION ---
// PLACE YOUR NEWSAPI.ORG API KEY HERE
const NEWS_API_KEY = "e8b42559b3a84dbc9e68c2ac7248f685";
// ---------------------

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') || '1';
  const category = searchParams.get('category') || '';

  if (!NEWS_API_KEY || NEWS_API_KEY === "YOUR_API_KEY_HERE") {
    return NextResponse.json(
      { error: "API Key not configured. Please add your NewsAPI key in app/api/headlines/route.ts" },
      { status: 500 }
    );
  }

  try {
    const url = new URL('https://newsapi.org/v2/top-headlines');
    url.searchParams.set('country', 'us');
    url.searchParams.set('page', page);
    url.searchParams.set('apiKey', NEWS_API_KEY);
    if (category) url.searchParams.set('category', category);

    const response = await fetch(url.toString());
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

