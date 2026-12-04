import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { frontBase64, backBase64, isbnHint } = await req.json();

    // 1. If Gemini API Key is set, use active Gemini Flash models on Front + Back cover
    const apiKey = process.env.GEMINI_API_KEY || '';
    let geminiErr = '';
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

      const models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
      for (const model of models) {
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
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
          let txt = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          txt = txt.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          const parsed = JSON.parse(txt);
          return NextResponse.json({ ok: true, source: model, ...parsed });
        } else {
          geminiErr = `${model} HTTP ${gRes.status}`;
        }
      }
    }

    // 2. Fallback A: Free Google Books ISBN lookup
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

      // 3. Fallback B: Free OpenLibrary ISBN lookup
      const oRes = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(isbnHint)}&format=json&jscmd=data`);
      if (oRes.ok) {
        const oData = await oRes.json();
        const oInfo = oData?.[`ISBN:${isbnHint}`];
        if (oInfo) {
          return NextResponse.json({
            ok: true,
            source: 'openlibrary-isbn',
            title: oInfo.title || '',
            author: (oInfo.authors || []).map((a: { name?: string }) => a.name).filter(Boolean).join(', '),
            subject: (oInfo.subjects || []).slice(0, 3).map((s: { name?: string }) => s.name).filter(Boolean).join(', '),
            isbn: isbnHint
          });
        }
      }
    }

    return NextResponse.json({
      ok: false,
      message: geminiErr
        ? `AI scan fallback failed (${geminiErr}) — enter details manually.`
        : 'Add GEMINI_API_KEY in Vercel env for full cover AI scan, or scan a clear ISBN barcode.'
    });
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err) }, { status: 500 });
  }
}
