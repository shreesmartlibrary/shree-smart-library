import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { frontBase64, backBase64 } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) {
      return NextResponse.json({ ok: false, message: 'GEMINI_API_KEY missing in Vercel env — enter details manually.' });
    }
    if (!frontBase64 && !backBase64) {
      return NextResponse.json({ ok: false, message: 'Upload Aadhaar Front or Back image first.' });
    }

    const parts: Array<Record<string, unknown>> = [
      {
        text: 'Extract Indian Aadhaar card fields from these Front/Back images. Return ONLY valid JSON with keys: aadhaarNumber (12 digits, no spaces), name, gender (Male/Female/Other), permAddress (street/house/village from back side), permCity, permState, permPin (6 digits). Use empty string if unclear.'
      }
    ];
    for (const img of [frontBase64, backBase64]) {
      if (img && typeof img === 'string' && img.includes('base64,')) {
        const [meta, b64] = img.split('base64,');
        const mime = meta.replace('data:', '').replace(';', '') || 'image/jpeg';
        parts.push({ inline_data: { mime_type: mime, data: b64 } });
      }
    }

    const attempts = [
      { model: 'gemini-3.5-flash-lite', timeoutMs: 6000, thinkingZero: false },
      { model: 'gemini-3.8-flash', timeoutMs: 4500, thinkingZero: true }
    ];

    let lastErr = '';
    for (const att of attempts) {
      try {
        const genCfg: Record<string, unknown> = { responseMimeType: 'application/json' };
        if (att.thinkingZero) genCfg.thinkingConfig = { thinkingBudget: 0 };
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${att.model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(att.timeoutMs),
            body: JSON.stringify({ contents: [{ parts }], generationConfig: genCfg })
          }
        );
        if (gRes.ok) {
          const gData = await gRes.json();
          let txt = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          txt = txt.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          const parsed = JSON.parse(txt);
          return NextResponse.json({ ok: true, source: att.model, ...parsed });
        }
        lastErr = `${att.model} HTTP ${gRes.status}`;
      } catch {
        lastErr = `${att.model} timeout`;
      }
    }

    return NextResponse.json({ ok: false, message: `Aadhaar OCR unavailable (${lastErr}) — enter manually.` });
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err) }, { status: 500 });
  }
}
