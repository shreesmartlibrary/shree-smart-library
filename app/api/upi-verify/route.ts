import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { imageBase64 } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) {
      return NextResponse.json({ ok: false, message: 'GEMINI_API_KEY missing in Vercel env — manual verification mode.' });
    }
    if (!imageBase64 || typeof imageBase64 !== 'string' || !imageBase64.includes('base64,')) {
      return NextResponse.json({ ok: false, message: 'Valid payment screenshot image is required.' });
    }

    const [meta, b64] = imageBase64.split('base64,');
    const mime = meta.replace('data:', '').replace(';', '') || 'image/jpeg';
    const parts: Array<Record<string, unknown>> = [
      {
        text: 'Inspect this image and determine if it is a genuine Indian UPI / Bank payment receipt or transaction screenshot (PhonePe, Google Pay, Paytm, BHIM, Amazon Pay, or bank app). Return ONLY valid JSON with keys: isPaymentScreenshot (boolean), appName (string, empty if not payment), utr (12-digit or alphanumeric UPI Ref/Transaction ID string, empty if not visible), amount (numeric INR amount or null), status (e.g. "Success", "Pending", "Failed", or "Not a Payment"), reason (brief 1-sentence explanation).'
      },
      { inline_data: { mime_type: mime, data: b64 } }
    ];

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

    return NextResponse.json({ ok: false, message: `UPI verify unavailable (${lastErr}) — manual check mode.` });
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err) }, { status: 500 });
  }
}
