'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState } from 'react';

declare global {
  interface Window {
    SwaggerUIBundle?: (config: Record<string, unknown>) => void;
  }
}

export default function ApiDocsPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready && window.SwaggerUIBundle) {
      window.SwaggerUIBundle({
        url: '/api/openapi',
        dom_id: '#swagger-ui',
        deepLinking: true,
      });
    }
  }, [ready]);

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#0f172a' }}>
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
      />
      <Script
        src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onLoad={() => setReady(true)}
      />
      <div
        style={{
          background: '#070b14',
          color: '#f1f5f9',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #1e293b',
        }}
      >
        <Link href="/" style={{ fontWeight: 700, color: '#38bdf8' }}>
          ← Back to MatchRank
        </Link>
        <a href="/api/openapi" target="_blank" rel="noreferrer" style={{ fontSize: 13, color: '#94a3b8' }}>
          Download openapi.json
        </a>
      </div>
      <div id="swagger-ui" />
    </div>
  );
}
