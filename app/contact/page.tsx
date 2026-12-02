import Link from 'next/link';

export default function ContactPage() {
  return (
    <main style={{ maxWidth: '760px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, sans-serif', color: '#1e293b', lineHeight: 1.6 }}>
      <div style={{ marginBottom: '24px' }}>
        <Link href="/" style={{ color: '#4f46e5', textDecoration: 'none', fontSize: '14px', fontWeight: 600 }}>&larr; Back to Portal</Link>
      </div>
      <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>Contact Us</h1>
      <p style={{ fontSize: '15px', color: '#334155', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        For admissions, seat enquiries, billing, or support, please reach out to the Library Owner / Branch Desk via official phone, WhatsApp, or email.
      </p>
      <p style={{ fontSize: '12px', color: '#64748b', marginTop: '20px' }}>
        Note: Each onboarded library customizes and confirms its official contact us inside the Library Owner Portal.
      </p>
    </main>
  );
}
