'use client';
import { supabase } from '@/lib/supabase';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get('error') === 'auth') {
      setError('Authentication failed. Please try again.');
    }
  }, [searchParams]);

  const signInWithGoogle = async () => {
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) setError(error.message);
  };

  const signInWithEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#09090f',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background glow effects */}
      <div style={{
        position: 'absolute', top: '20%', left: '30%',
        width: 600, height: 600,
        background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', right: '25%',
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: 420,
        background: '#0f0f1a',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20,
        padding: '48px 40px',
        position: 'relative',
        boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64,
            background: 'linear-gradient(135deg, #7c3aed, #22d3ee)',
            borderRadius: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, margin: '0 auto 16px',
            boxShadow: '0 8px 32px rgba(124,58,237,0.35)',
          }}>🧠</div>
          <h1 style={{ color: '#f0f0f8', fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            CreatorBrain
          </h1>
          <p style={{ color: '#5a5a7a', fontSize: 13, margin: '8px 0 0', lineHeight: 1.5 }}>
            Your AI-powered content empire starts here
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: 10, padding: '12px 16px', marginBottom: 20,
            fontSize: 13, color: '#f87171',
          }}>
            ⚠️ {error}
          </div>
        )}

        {sent ? (
          /* Success state */
          <div>
            <div style={{
              textAlign: 'center', color: '#4ade80',
              background: 'rgba(74,222,128,.08)', border: '1px solid rgba(74,222,128,.2)',
              borderRadius: 14, padding: '28px 20px', marginBottom: 20,
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📬</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Check your inbox!</div>
              <div style={{ fontSize: 13, color: '#86efac', opacity: 0.8 }}>
                We sent a magic link to<br />
                <strong style={{ color: '#4ade80' }}>{email}</strong>
              </div>
            </div>
            <button
              onClick={() => { setSent(false); setEmail(''); }}
              style={{
                width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10, padding: '11px 20px', color: '#9898b8',
                fontSize: 13, cursor: 'pointer',
              }}
            >
              ← Use a different email
            </button>
          </div>
        ) : (
          <>
            {/* Google OAuth button */}
            <button
              onClick={signInWithGoogle}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 10, background: '#ffffff', color: '#111',
                border: 'none', borderRadius: 12, padding: '13px 20px',
                fontSize: 14, fontWeight: 600, cursor: 'pointer', marginBottom: 24,
                transition: 'all 0.15s', boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              }}
            >
              {/* Google SVG */}
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C33.7 6.5 29.1 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.1-2.7-.4-4z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C33.7 6.5 29.1 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.7 39.6 16.3 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.5-2.6 4.6-4.8 6l6.2 5.2C40.3 35.5 44 30.1 44 24c0-1.3-.1-2.7-.4-4z"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
              <span style={{ color: '#3a3a5a', fontSize: 12, fontWeight: 500 }}>or continue with email</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            </div>

            {/* Email Magic Link form */}
            <form onSubmit={signInWithEmail}>
              <div style={{ marginBottom: 12 }}>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  style={{
                    width: '100%', background: '#14141f',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 10, padding: '13px 16px',
                    color: '#f0f0f8', fontSize: 14, outline: 'none',
                    boxSizing: 'border-box', fontFamily: 'inherit',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(124,58,237,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
              <button
                type="submit"
                disabled={loading || !email}
                style={{
                  width: '100%', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                  border: 'none', borderRadius: 10, padding: '13px 20px',
                  color: '#fff', fontSize: 14, fontWeight: 600,
                  cursor: loading || !email ? 'not-allowed' : 'pointer',
                  opacity: loading || !email ? 0.6 : 1,
                  transition: 'all 0.15s', fontFamily: 'inherit',
                  boxShadow: '0 4px 20px rgba(124,58,237,0.3)',
                }}
              >
                {loading ? 'Sending...' : 'Send Magic Link →'}
              </button>
            </form>

            <p style={{ textAlign: 'center', color: '#3a3a5a', fontSize: 11, marginTop: 20, lineHeight: 1.6 }}>
              No password needed. We'll email you a secure link.<br />
              By continuing, you agree to our Terms and Privacy Policy.
            </p>
          </>
        )}

        {/* Feature pills */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' }}>
          {['🎬 AI Video', '📝 Script Gen', '📅 Scheduler', '🧠 3 AI Modes'].map(f => (
            <span key={f} style={{
              background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)',
              borderRadius: 20, padding: '4px 10px', fontSize: 11, color: '#6d5aad',
            }}>{f}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
