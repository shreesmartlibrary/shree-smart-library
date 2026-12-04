import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      libraryName, libraryEmail, libraryAppPass, ownerEmail,
      studentName, fatherName, gender, mobile, parentMobile, email,
      exam, college, localAddress, permAddress, planName, duration,
      seatLabel, lockerLabel, bookBankOpted, totalPaid, payMode, utr
    } = body;

    const toEmail = libraryEmail || ownerEmail;
    if (!toEmail) {
      return NextResponse.json({ ok: false, message: 'No library or owner email configured.' });
    }

    const smtpUser = (libraryEmail && libraryAppPass) ? libraryEmail : (process.env.GMAIL_USER || 'kailashatech01@gmail.com');
    const smtpPass = (libraryEmail && libraryAppPass) ? libraryAppPass : (process.env.GMAIL_APP_PASSWORD || '');

    if (!smtpPass) {
      return NextResponse.json({ ok: false, message: 'SMTP App Password not configured yet — use Print Form.' });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: smtpUser, pass: smtpPass }
    });

    const ccList = ownerEmail && ownerEmail !== toEmail ? ownerEmail : undefined;
    await transporter.sendMail({
      from: `${libraryName || 'KailashaTech Library'} <${smtpUser}>`,
      to: toEmail,
      cc: ccList,
      subject: `New Student Registration: ${studentName} (${libraryName || 'Library'})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
          <h2 style="margin:0 0 8px;color:#312e81;">${libraryName || 'Library'} — Completed Registration Form</h2>
          <p style="font-size:12px;color:#64748b;margin:0 0 16px;">Print-ready copy of student admission details.</p>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Student Name</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${studentName || ''} (${gender || ''})</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Father's Name</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${fatherName || ''}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Verified Email</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${email || ''}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Mobile / Emergency</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${mobile || ''} / ${parentMobile || ''}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Exam / College</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${exam || ''} — ${college || ''}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Local Address</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${localAddress || ''}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Permanent (Aadhaar)</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${permAddress || ''}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Plan &amp; Seat</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">${planName || ''} (${duration || 1}M) • ${seatLabel || 'Auto'}</td></tr>
            <tr><td style="padding:6px;border-bottom:1px solid #f1f5f9;"><strong>Additional Facilities</strong></td><td style="padding:6px;border-bottom:1px solid #f1f5f9;">Locker: ${lockerLabel || 'No'} | Book Bank: ${bookBankOpted ? 'Yes' : 'No'}</td></tr>
            <tr><td style="padding:6px;"><strong>Total Paid / Mode</strong></td><td style="padding:6px;">₹${totalPaid || 0} (${payMode || ''} ${utr ? '• UTR: ' + utr : ''})</td></tr>
          </table>
        </div>
      `
    });

    return NextResponse.json({ ok: true, message: `Registration form emailed to ${toEmail}` });
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err) }, { status: 500 });
  }
}
