'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getCoins } from '@/lib/coins';

interface Props { open: boolean; onToggle: () => void; active: string; onNavigate: (f: string) => void; }

const RECENT = [
  { icon: '🎬', title: 'How I made ₦1M with AI', time: '2h ago' },
  { icon: '📝', title: 'Dark reality of 9-5 jobs', time: '5h ago' },
  { icon: '🎬', title: 'AI tools side hustle', time: '1d ago' },
  { icon: '🖼️', title: 'Lagos skyline cinematic', time: '2d ago' },
  { icon: '📝', title: 'Why most people fail', time: '3d ago' },
];

export default function Sidebar({ open, onToggle, active, onNavigate }: Props) {
  const [user, setUser] = useState<any>(null);
  const [coins, setCoins] = useState(50);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    getCoins().then(val => setCoins(val));
  }, []);

  const signOut = async () => { await supabase.auth.signOut(); router.push('/login'); };

  const s = open ? 260 : 56;

  const navItem = (icon: string, label: string, id: string, badge?: { text: string; color?: string }) => (
    <button key={id} onClick={() => onNavigate(id)} style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: open ? '9px 12px' : '9px 0', justifyContent: open ? 'flex-start' : 'center',
      borderRadius: 9, border: 'none', background: active === id ? 'rgba(139,92,246,.15)' : 'transparent',
      color: active === id ? '#8b5cf6' : '#9090b8', cursor: 'pointer', width: '100%', textAlign: 'left',
      fontSize: 13, fontWeight: active === id ? 600 : 400, transition: 'all .12s', position: 'relative', marginBottom: 2,
    }}>
      {active === id && <div style={{ position: 'absolute', left: 0, top: '20%', height: '60%', width: 3, background: '#8b5cf6', borderRadius: '0 3px 3px 0' }} />}
      <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 }}>{icon}</span>
      {open && <span style={{ flex: 1 }}>{label}</span>}
      {open && badge && <span style={{ background: badge.color || '#7c3aed', color: '#fff', fontSize: 9, padding: '2px 7px', borderRadius: 20, fontWeight: 700 }}>{badge.text}</span>}
    </button>
  );

  return (
    <aside style={{
      width: s, minWidth: s, maxWidth: s, background: '#0a0a12', borderRight: '1px solid #ffffff0d',
      display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden',
      transition: 'width .25s, min-width .25s, max-width .25s', flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '16px 12px', borderBottom: '1px solid #ffffff0d', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#8b5cf6,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🧠</div>
        {open && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#f0f0fa' }}>CreatorBrain</div>
            <div style={{ fontSize: 10, color: '#505078' }}>AI Content OS</div>
          </div>
        )}
        <button onClick={onToggle} style={{ background: 'none', border: 'none', color: '#505078', cursor: 'pointer', fontSize: 16, padding: 4, borderRadius: 6, flexShrink: 0 }}>☰</button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* New */}
        <button onClick={() => onNavigate('home')} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: open ? '9px 12px' : '9px 0', justifyContent: open ? 'flex-start' : 'center', background: '#1e1e30', border: '1px solid #ffffff12', borderRadius: 10, color: '#f0f0fa', cursor: 'pointer', fontSize: 13, fontWeight: 600, marginBottom: 8, transition: 'all .15s' }}>
          <span style={{ fontSize: 16 }}>✏️</span>
          {open && 'New Project'}
        </button>

        {open && <div style={{ fontSize: 10, fontWeight: 700, color: '#505078', letterSpacing: .8, textTransform: 'uppercase', padding: '6px 12px 3px' }}>Create</div>}
        {navItem('🎬', 'Create Video', 'video', { text: 'HOT' })}
        {navItem('🖼️', 'Create Image', 'image')}
        {navItem('📝', 'Generate Script', 'script')}
        {navItem('💬', 'Ask AI', 'chat')}
        {navItem('🔥', 'Viral Ideas', 'viral', { text: 'NEW', color: '#ef4444' })}

        {open && <div style={{ fontSize: 10, fontWeight: 700, color: '#505078', letterSpacing: .8, textTransform: 'uppercase', padding: '10px 12px 3px' }}>Workspace</div>}
        {navItem('📚', 'Content Library', 'library')}
        {navItem('💾', 'Saved Drafts', 'saved')}
        {navItem('📲', 'Social Connect', 'social')}
        {navItem('📊', 'Analytics', 'analytics')}

        {open && (
          <>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#505078', letterSpacing: .8, textTransform: 'uppercase', padding: '10px 12px 3px' }}>Recent</div>
            {RECENT.map((r, i) => (
              <div key={i} onClick={() => onNavigate('library')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 8, cursor: 'pointer', marginBottom: 1 }}
                onMouseEnter={e => (e.currentTarget.style.background = '#ffffff08')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <span style={{ fontSize: 13 }}>{r.icon}</span>
                <span style={{ flex: 1, fontSize: 12, color: '#9090b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</span>
                <span style={{ fontSize: 10, color: '#505078' }}>{r.time}</span>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '8px', borderTop: '1px solid #ffffff0d', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {open && (
          <div style={{ background: '#0d0d18', border: '1px solid #ffffff12', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11 }}>
              <span style={{ color: '#9090b8', fontWeight: 600 }}>🪙 COINS</span>
              <span style={{ color: '#f59e0b', fontWeight: 700 }}>{coins} / 50</span>
            </div>
            <div style={{ height: 4, background: '#1e1e30', borderRadius: 2, overflow: 'hidden', marginBottom: 7 }}>
              <div style={{ height: '100%', width: `${(coins / 50) * 100}%`, background: 'linear-gradient(90deg,#7c3aed,#22d3ee)', borderRadius: 2, transition: 'width .5s' }} />
            </div>
            <button onClick={() => onNavigate('settings')} style={{ width: '100%', background: 'linear-gradient(90deg,#7c3aed,#6d28d9)', border: 'none', borderRadius: 7, padding: 7, fontSize: 11, color: '#fff', cursor: 'pointer', fontWeight: 700 }}>
              ✦ Get More Coins
            </button>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: open ? 9 : 0, padding: '8px 10px', borderRadius: 9, background: '#0d0d18', border: '1px solid #ffffff0a', cursor: 'pointer', justifyContent: open ? 'flex-start' : 'center' }}
          onClick={() => onNavigate('settings')}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          {open && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#f0f0fa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Creator'}
                </div>
                <div style={{ fontSize: 10, color: '#7c3aed', fontWeight: 600 }}>✦ Premium</div>
              </div>
              <button onClick={(e) => { e.stopPropagation(); signOut(); }}
                style={{ background: 'none', border: 'none', color: '#505078', cursor: 'pointer', fontSize: 14, padding: 3, borderRadius: 4 }}>
                ⏏
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
