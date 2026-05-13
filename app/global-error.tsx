'use client'

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html>
      <body style={{ background: '#0a0a0a', color: '#fafafa', padding: '40px', fontFamily: 'monospace', fontSize: '14px' }}>
        <h2 style={{ color: '#ef4444' }}>Server Error</h2>
        <p><strong>Digest:</strong> {error.digest}</p>
        <p><strong>Message:</strong> {error.message || '(no message in production)'}</p>
        {error.stack && <pre style={{ whiteSpace: 'pre-wrap', color: '#aaa', fontSize: '12px' }}>{error.stack}</pre>}
      </body>
    </html>
  )
}
