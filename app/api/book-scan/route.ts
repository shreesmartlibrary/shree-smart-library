import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { frontBase64, backBase64, isbnHint } = await req.json();

    // 1. If Gemini API Key is set, use Gemini Vision on Front + Back cover
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (apiKey && (frontBase64 || backBase64)) {
      const parts: Array<Record<string, unknown>> = [
        {
          text: 'Extract book metadata from these front/back book cover photos. Return ONLY valid JSON with keys: title, author, subject, isbn. Keep values concise.'
        }
      ];
      for (const img of [frontBase64, backBase64]) {
        if (img && typeof img === 'string' && img.includes('base64,')) {
          const [meta, b64] = img.split('base64,');
          const mime = meta.replace('data:', '').replace(';', '') || 'image/jpeg';
          parts.push({ inline_data: { mime_type: mime, data: b64 } });
        }
      }
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (gRes.ok) {
        const gData = await gRes.json();
        const txt = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        const parsed = JSON.parse(txt);
        return NextResponse.json({ ok: true, source: 'gemini-vision', ...parsed });
      }
    }

    // 2. Fallback: Free Google Books ISBN lookup if barcode/ISBN detected
    if (isbnHint) {
      const bRes = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbnHint)}`);
      if (bRes.ok) {
        const bData = await bRes.json();
        const info = bData?.items?.[0]?.volumeInfo;
        if (info) {
          return NextResponse.json({
            ok: true,
            source: 'google-books-isbn',
            title: info.title || '',
            author: (info.authors || []).join(', '),
            subject: (info.categories || []).join(', '),
            isbn: isbnHint
          });
        }
      }
    }

    return NextResponse.json({
      ok: false,
      message: 'Add GEMINI_API_KEY in Vercel env for full cover AI scan, or scan a clear ISBN barcode.'
    });
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err) }, { status: 500 });
  }
}
