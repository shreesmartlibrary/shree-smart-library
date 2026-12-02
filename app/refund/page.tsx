import Link from 'next/link';

export default function RefundPage() {
  return (
    <main style={{ maxWidth: '760px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, sans-serif', color: '#1e293b', lineHeight: 1.6 }}>
      <div style={{ marginBottom: '24px' }}>
        <Link href="/" style={{ color: '#4f46e5', textDecoration: 'none', fontSize: '14px', fontWeight: 600 }}>&larr; Back to Portal</Link>
      </div>
      <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>Refund & Cancellation Policy</h1>
      <p style={{ fontSize: '15px', color: '#334155', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        Registration fees are non-refundable. Monthly plan cancellations or shift pauses follow the library branch rules; verified duplicate payments are refunded within 5-7 working days.
      </p>
      <p style={{ fontSize: '12px', color: '#64748b', marginTop: '20px' }}>
        Note: Each onboarded library customizes and confirms its official refund & cancellation policy inside the Library Owner Portal.
      </p>
    </main>
  );
}
