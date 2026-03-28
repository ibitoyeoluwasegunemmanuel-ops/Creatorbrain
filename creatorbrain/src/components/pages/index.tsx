'use client';
import { useState } from 'react';

// ─── TOKEN COLORS ──────────────────────────────────────────────────────────────
const BG = '#09090f', BG2 = '#0f0f1a', BG3 = '#12121e', BORDER = '#ffffff0d';
const PURPLE = '#7c3aed', TEXT = '#f0f0fa', MUTED = '#9090b8';
const cardStyle = (sel = false): React.CSSProperties => ({
  background: sel ? 'rgba(139,92,246,.12)' : BG3,
  border: `1.5px solid ${sel ? 'rgba(139,92,246,.4)' : BORDER}`,
  borderRadius: 10, padding: '10px 14px', cursor: 'pointer', transition: 'all .15s',
});
const btnPrimary: React.CSSProperties = { background: PURPLE, border: 'none', borderRadius: 9, padding: '9px 18px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnGhost: React.CSSProperties = { background: 'transparent', border: `1px solid ${BORDER}`, borderRadius: 9, padding: '9px 18px', color: MUTED, fontSize: 13, cursor: 'pointer' };

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
export function Analytics() {
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', background: BG, color: TEXT }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>📊 Analytics</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
          {[{ l: 'Total Views', v: '2.4M', c: '#22d3ee', ch: '+41%' }, { l: 'Subscribers', v: '18,420', c: '#10b981', ch: '+8.2%' }, { l: 'Videos Created', v: '147', c: '#8b5cf6', ch: '+23%' }, { l: 'Avg Retention', v: '94%', c: '#f59e0b', ch: '+3%' }].map(s => (
            <div key={s.l} style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18 }}>
              <div style={{ fontSize: 11, color: '#505078', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6 }}>{s.l}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.c, marginBottom: 3 }}>{s.v}</div>
              <div style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>↑ {s.ch} this month</div>
            </div>
          ))}
        </div>
        <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 22, marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Views — Last 7 Days</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 90 }}>
            {[40,65,50,85,72,92,100].map((h,i) => (<div key={i} style={{ flex: 1, height: h+'%', borderRadius: '4px 4px 0 0', background: i===6 ? '#22d3ee' : '#8b5cf6', opacity: i===6 ? 1 : .4 }} />))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            {['Mon','Tue','Wed','Thu','Fri','Sat','Today'].map((d,i) => (<div key={d} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: i===6 ? '#22d3ee' : '#505078' }}>{d}</div>))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Platform Breakdown</div>
            {[['📱 TikTok','1.2M views',78],['📸 Instagram','842K views',55],['▶️ YouTube','398K views',26]].map(([p,v,w]) => (
              <div key={p as string} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}><span>{p}</span><span style={{ color: '#10b981' }}>{v}</span></div>
                <div style={{ height: 4, background: '#1e1e30', borderRadius: 2 }}><div style={{ height: '100%', width: w+'%', background: 'linear-gradient(90deg,#7c3aed,#22d3ee)', borderRadius: 2 }} /></div>
              </div>
            ))}
          </div>
          <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Top Performing Content</div>
            {[['#1','How I made ₦1M with AI','42K'],['#2','5 AI Tools for Passive Income','128K'],['#3','Dark reality of 9-5 jobs','94K']].map(([rank,title,views]) => (
              <div key={rank as string} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10, fontSize: 13 }}>
                <span style={{ color: '#f59e0b', fontWeight: 700, width: 20 }}>{rank}</span>
                <span style={{ flex: 1, color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>{views}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── LIBRARY ──────────────────────────────────────────────────────────────────
export function Library({ onCreateNew }: { onCreateNew: () => void }) {
  const [filter, setFilter] = useState('All (24)');
  const filters = ['All (24)', 'Videos (14)', 'Scripts (6)', 'Images (4)', 'Published', 'Drafts'];
  const content = [
    { title: 'How to Make ₦500k/Month with AI', badge: 'Published', badgeColor: '#10b981', platform: 'YouTube · 7:02', bg: 'linear-gradient(135deg,#1a0533,#2d1b69)', icon: '🎬', stats: '42K · 3.8K likes' },
    { title: '5 AI Tools for Passive Income 2025', badge: 'Published', badgeColor: '#10b981', platform: 'TikTok · 0:58', bg: 'linear-gradient(135deg,#0f2027,#203a43)', icon: '🤖', stats: '128K · 12K likes' },
    { title: 'The Wealth Mindset Shift', badge: 'Scheduled', badgeColor: '#f59e0b', platform: 'All Platforms · 4:15', bg: 'linear-gradient(135deg,#4a0080,#8b5cf6)', icon: '💰', stats: 'Tomorrow 9AM' },
    { title: 'ChatGPT vs Claude 2025', badge: 'Draft', badgeColor: '#8b5cf6', platform: 'YouTube · 12:30', bg: 'linear-gradient(135deg,#0a1a0a,#1a3a1a)', icon: '🤖', stats: 'Script complete' },
    { title: 'Nigerian Entrepreneur Story', badge: 'Published', badgeColor: '#10b981', platform: 'YouTube · 18:44', bg: 'linear-gradient(135deg,#1a1a0a,#3a2a0a)', icon: '🚀', stats: '94K views' },
    { title: 'AI Morning Routine Vlog', badge: 'Draft', badgeColor: '#8b5cf6', platform: 'TikTok · 0:45', bg: 'linear-gradient(135deg,#0a0a2a,#1a1a4a)', icon: '⚡', stats: 'Scenes ready' },
  ];
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', background: BG, color: TEXT }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>📚 Content Library</h1>
          <button onClick={onCreateNew} style={btnPrimary}>+ New Content</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ background: filter===f ? 'rgba(139,92,246,.15)' : BG3, border: `1px solid ${filter===f ? 'rgba(139,92,246,.3)' : BORDER}`, borderRadius: 20, padding: '6px 14px', fontSize: 12, color: filter===f ? '#8b5cf6' : MUTED, cursor: 'pointer' }}>{f}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
          {content.map((c,i) => (
            <div key={i} style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, overflow: 'hidden', cursor: 'pointer', transition: 'all .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor='#ffffff18'; (e.currentTarget as HTMLElement).style.transform='translateY(-2px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor=BORDER; (e.currentTarget as HTMLElement).style.transform='translateY(0)'; }}>
              <div style={{ height: 130, background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>{c.icon}</div>
              <div style={{ padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 600, background: c.badgeColor+'22', color: c.badgeColor }}>{c.badge}</span>
                  <span style={{ fontSize: 11, color: '#505078' }}>{c.platform}</span>
                </div>
                <div style={{ fontSize: 11, color: '#505078' }}>{c.stats}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SOCIAL CONNECT ───────────────────────────────────────────────────────────
interface PlatformState { connected: boolean; handle: string; }

export function SocialConnect() {
  const [platforms, setPlatforms] = useState<Record<string, PlatformState>>({
    YouTube: { connected: false, handle: '' },
    TikTok: { connected: false, handle: '' },
    Instagram: { connected: true, handle: '@ibitoye_creates' },
    Facebook: { connected: false, handle: '' },
  });
  const [modal, setModal] = useState<{ name: string; icon: string; bg: string } | null>(null);
  const [formUser, setFormUser] = useState('');
  const [formToken, setFormToken] = useState('');

  const platDefs = [
    { name: 'YouTube', icon: '▶️', desc: 'Upload videos, schedule premieres, manage community', bg: 'rgba(239,68,68,.12)' },
    { name: 'TikTok', icon: '📱', desc: 'Post Reels, schedule content, track performance', bg: 'rgba(0,0,0,.3)' },
    { name: 'Instagram', icon: '📸', desc: 'Post Reels and Stories, auto-schedule best times', bg: 'rgba(236,72,153,.12)' },
    { name: 'Facebook', icon: '📘', desc: 'Pages and Reels publishing, audience insights', bg: 'rgba(59,130,246,.12)' },
  ];

  const openConnect = (p: typeof platDefs[0]) => { setModal(p); setFormUser(''); setFormToken(''); };
  const doConnect = () => {
    if (!modal) return;
    setPlatforms(prev => ({ ...prev, [modal.name]: { connected: true, handle: formUser || `@${modal.name.toLowerCase()}_user` } }));
    setModal(null);
  };
  const doDisconnect = (name: string) => setPlatforms(prev => ({ ...prev, [name]: { connected: false, handle: '' } }));

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', background: BG, color: TEXT }}>
      {/* Connect Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(4px)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#0d0d18', border: '1px solid #ffffff18', borderRadius: 16, padding: 32, width: 420, maxWidth: '90vw', color: TEXT, fontFamily: 'system-ui,sans-serif' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: modal.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{modal.icon}</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Connect {modal.name}</div>
                <div style={{ fontSize: 12, color: MUTED }}>Link your account to publish directly</div>
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: MUTED, marginBottom: 6 }}>Username / Handle</label>
              <input value={formUser} onChange={e => setFormUser(e.target.value)} placeholder={`@your${modal.name.toLowerCase()}name`}
                style={{ width: '100%', background: BG3, border: `1px solid #ffffff18`, borderRadius: 9, padding: '10px 14px', color: TEXT, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
            </div>
            <div style={{ marginBottom: 22 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: MUTED, marginBottom: 6 }}>Access Token <span style={{ color: '#505078', fontWeight: 400 }}>(optional — for scheduling)</span></label>
              <input type="password" value={formToken} onChange={e => setFormToken(e.target.value)} placeholder="Paste your API / access token..."
                style={{ width: '100%', background: BG3, border: `1px solid #ffffff18`, borderRadius: 9, padding: '10px 14px', color: TEXT, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
              <div style={{ fontSize: 11, color: '#505078', marginTop: 5 }}>🔒 Token is stored locally and never sent to our servers</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button style={btnGhost} onClick={() => setModal(null)}>Cancel</button>
              <button style={{ ...btnPrimary, flex: 1 }} onClick={doConnect}>✓ Connect {modal.name}</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>📲 Social Media</h1>
        <p style={{ color: MUTED, marginBottom: 24 }}>Connect your accounts to publish content directly from CreatorBrain.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
          {platDefs.map(p => {
            const state = platforms[p.name];
            return (
              <div key={p.name} style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: p.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{p.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: MUTED, marginBottom: 5 }}>{p.desc}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: state.connected ? '#10b981' : '#505078' }}>
                    {state.connected ? `● Connected: ${state.handle}` : '● Not connected'}
                  </div>
                </div>
                {state.connected
                  ? <button style={{ background: 'rgba(239,68,68,.12)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, padding: '7px 14px', color: '#ef4444', cursor: 'pointer', fontSize: 12, fontWeight: 600 }} onClick={() => doDisconnect(p.name)}>Disconnect</button>
                  : <button style={{ background: PURPLE, border: 'none', borderRadius: 8, padding: '7px 14px', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }} onClick={() => openConnect(p)}>Connect</button>
                }
              </div>
            );
          })}
        </div>
        <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>⏰ Best Posting Times (AI-Recommended for Nigeria)</div>
          {[['📱 TikTok','9:00 AM · 12:00 PM · 7:00 PM WAT'],['📸 Instagram','11:00 AM · 3:00 PM · 8:00 PM WAT'],['▶️ YouTube','Friday 5PM · Saturday 10AM WAT']].map(([p,t]) => (
            <div key={p as string} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: BG3, borderRadius: 8, marginBottom: 8, fontSize: 13 }}>
              <span>{p}</span><span style={{ color: '#10b981', fontWeight: 600 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── VIRAL IDEAS ──────────────────────────────────────────────────────────────
const NICHE_OPTIONS = [
  { id: 'ai_tech', label: 'AI / Tech', icon: '🤖' },
  { id: 'finance', label: 'Finance', icon: '💹' },
  { id: 'business', label: 'Business', icon: '💼' },
  { id: 'motivation', label: 'Motivation', icon: '🔥' },
  { id: 'relationships', label: 'Relationships', icon: '💑' },
  { id: 'religion', label: 'Religion', icon: '🙏' },
  { id: 'health', label: 'Health', icon: '❤️‍🩹' },
  { id: 'education', label: 'Education', icon: '📚' },
];

const MARKET_OPTIONS = ['Nigeria', 'USA', 'UK', 'Canada', 'Europe', 'Africa', 'Global'];

type IdeaScore = { score: number; label: string; title: string; meta: string };

const IDEAS_BY_NICHE: Record<string, IdeaScore[]> = {
  ai_tech: [
    { score: 98, label: '🔥', title: '"I Quit My Job to Let AI Work for Me — Here\'s My First Month Income"', meta: '482K searches · Low competition · Nigeria market' },
    { score: 94, label: '🔥', title: '"The AI Side Hustle Making Nigerians ₦500k Without Showing Their Face"', meta: '298K searches · Medium competition · Trending' },
    { score: 87, label: '⚡', title: '"5 AI Tools That Will Replace Your Office Job (And Pay More)"', meta: '156K searches · Low competition · Global' },
  ],
  finance: [
    { score: 92, label: '🔥', title: '"How I Grew ₦50k to ₦2M in 8 Months Using These Strategies"', meta: '341K searches · Low competition · Africa market' },
    { score: 85, label: '⚡', title: '"The 5 Financial Mistakes Killing Your Wealth in Nigeria"', meta: '218K searches · Medium competition · Trending' },
  ],
  motivation: [
    { score: 90, label: '🔥', title: '"The Dark Reality of Working for Someone Else Your Whole Life"', meta: '344K searches · Low competition · Emotional hook' },
    { score: 83, label: '⚡', title: '"Why 99% of People Will Die Without Achieving Their Dreams"', meta: '291K searches · Low competition' },
  ],
  relationships: [
    { score: 89, label: '🔥', title: '"She Left Him After 3 Years — What He Did Next Changed Everything"', meta: '512K searches · Low competition · High shares' },
  ],
  religion: [
    { score: 86, label: '⚡', title: '"What the Bible Says About Money That Your Pastor Won\'t Tell You"', meta: '378K searches · Low competition · Nigeria' },
  ],
  business: [
    { score: 91, label: '🔥', title: '"How I Built a ₦10M Business From My Phone Without Investment"', meta: '267K searches · Low competition' },
  ],
  health: [
    { score: 82, label: '⚡', title: '"The Nigerian Diet That Doctors Are Hiding From You"', meta: '189K searches · Medium competition' },
  ],
  education: [
    { score: 84, label: '⚡', title: '"10 Skills That Will Make You More Money Than Any University Degree"', meta: '423K searches · Low competition · Trending' },
  ],
};

function MultiChip({ options, selected, onToggle, onAddCustom }: {
  options: string[]; selected: string[]; onToggle: (v: string) => void; onAddCustom?: (v: string) => void;
}) {
  const [showInput, setShowInput] = useState(false);
  const [val, setVal] = useState('');
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {options.map(o => {
          const sel = selected.includes(o);
          return (
            <button key={o} onClick={() => onToggle(o)} style={{ background: sel ? 'rgba(139,92,246,.15)' : BG3, border: `1px solid ${sel ? 'rgba(139,92,246,.4)' : BORDER}`, borderRadius: 20, padding: '6px 14px', fontSize: 12, color: sel ? '#a78bfa' : MUTED, cursor: 'pointer', fontWeight: sel ? 600 : 400, transition: 'all .15s' }}>{o}</button>
          );
        })}
        {onAddCustom && (
          <button onClick={() => setShowInput(true)} style={{ background: 'transparent', border: `1px dashed ${BORDER}`, borderRadius: 20, padding: '6px 14px', fontSize: 12, color: '#505070', cursor: 'pointer' }}>+ Custom</button>
        )}
      </div>
      {showInput && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input autoFocus value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && val.trim()) { onAddCustom?.(val.trim()); onToggle(val.trim()); setVal(''); setShowInput(false); } if (e.key === 'Escape') setShowInput(false); }}
            placeholder="Type custom option..."
            style={{ flex: 1, background: BG3, border: `1px solid #ffffff18`, borderRadius: 20, padding: '6px 14px', color: TEXT, fontSize: 12, outline: 'none', fontFamily: 'inherit' }} />
          <button onClick={() => { if (val.trim()) { onAddCustom?.(val.trim()); onToggle(val.trim()); setVal(''); setShowInput(false); } }} style={btnPrimary}>Add</button>
          <button onClick={() => setShowInput(false)} style={btnGhost}>✕</button>
        </div>
      )}
    </div>
  );
}

export function ViralIdeas() {
  const [niches, setNiches] = useState<string[]>(['ai_tech']);
  const [markets, setMarkets] = useState<string[]>(['Nigeria']);
  const [customNiches, setCustomNiches] = useState<string[]>([]);
  const [customMarkets, setCustomMarkets] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleNiche = (id: string) => setNiches(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleMarket = (m: string) => setMarkets(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);

  // Collect ideas from selected niches
  const allIdeas = niches.flatMap(n => IDEAS_BY_NICHE[n] || []);
  const uniqueIdeas = Array.from(new Map(allIdeas.map(i => [i.title, i])).values())
    .sort((a, b) => b.score - a.score)
    .filter(i => !searchQuery || i.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const selectedNicheLabels = niches.map(n => NICHE_OPTIONS.find(o => o.id === n)?.label || n).join(' + ');

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', background: BG, color: TEXT }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800 }}>🔥 Viral Idea Generator</h1>
            <p style={{ color: MUTED, marginTop: 4 }}>AI-powered trending content for your niche</p>
          </div>
          <button style={{ ...btnPrimary, display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => {}}>🔄 Refresh Ideas</button>
        </div>

        {/* Niche selector */}
        <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 20, marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#505078', letterSpacing: .5, textTransform: 'uppercase', marginBottom: 12 }}>Select Niches — Multi-Select</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 10 }}>
            {NICHE_OPTIONS.map(n => {
              const sel = niches.includes(n.id);
              return (
                <div key={n.id} onClick={() => toggleNiche(n.id)} style={{ ...cardStyle(sel), display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{n.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: sel ? 600 : 400, color: sel ? '#a78bfa' : TEXT }}>{n.label}</span>
                  {sel && <span style={{ marginLeft: 'auto', fontSize: 10, color: '#7c3aed', fontWeight: 700 }}>✓</span>}
                </div>
              );
            })}
          </div>
          {/* Custom niche */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {customNiches.map(n => (
              <span key={n} style={{ background: niches.includes(n) ? 'rgba(139,92,246,.15)' : BG3, border: `1px solid ${niches.includes(n) ? 'rgba(139,92,246,.4)' : BORDER}`, borderRadius: 20, padding: '5px 12px', fontSize: 12, color: niches.includes(n) ? '#a78bfa' : MUTED, cursor: 'pointer' }}
                onClick={() => toggleNiche(n)}>{n} {niches.includes(n) && '✓'}</span>
            ))}
            <AddCustomBtn onAdd={label => { setCustomNiches(p => [...p, label]); setNiches(p => [...p, label]); }} />
          </div>
        </div>

        {/* Market selector */}
        <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 20, marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#505078', letterSpacing: .5, textTransform: 'uppercase', marginBottom: 12 }}>Target Markets — Multi-Select</div>
          <MultiChip
            options={[...MARKET_OPTIONS, ...customMarkets]}
            selected={markets}
            onToggle={toggleMarket}
            onAddCustom={v => setCustomMarkets(p => [...p, v])}
          />
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#505078' }}>🔍</span>
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search viral ideas..."
            style={{ width: '100%', background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 10, padding: '11px 14px 11px 38px', color: TEXT, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
        </div>

        {/* Ideas list */}
        <div style={{ background: 'linear-gradient(135deg,#0d0520,#050d20)', border: '1px solid #ffffff15', borderRadius: 13, padding: 22, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            {niches.length > 0 ? `${selectedNicheLabels} → ${markets.join(' + ')} Market` : 'Select a niche above'}
            <span style={{ fontSize: 10, background: 'rgba(16,185,129,.15)', color: '#10b981', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>Live Trends</span>
          </div>

          {uniqueIdeas.length === 0 && (
            <div style={{ textAlign: 'center', padding: '24px 0', color: MUTED, fontSize: 13 }}>
              No ideas found. Try selecting different niches or markets.
            </div>
          )}

          {uniqueIdeas.map((idea, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 14, background: 'rgba(255,255,255,.03)', border: '1px solid #ffffff0d', borderRadius: 10, marginBottom: 10, cursor: 'pointer', transition: 'all .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.06)'; (e.currentTarget as HTMLElement).style.borderColor = '#ffffff15'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.03)'; (e.currentTarget as HTMLElement).style.borderColor = '#ffffff0d'; }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 20, flexShrink: 0, background: idea.score >= 90 ? 'rgba(239,68,68,.15)' : 'rgba(245,158,11,.15)', color: idea.score >= 90 ? '#ef4444' : '#f59e0b', whiteSpace: 'nowrap' }}>
                  {idea.label} {idea.score}%
                </span>
                {/* Mini viral bar */}
                <div style={{ width: 36, height: 3, background: '#1e1e30', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${idea.score}%`, background: idea.score >= 90 ? '#ef4444' : '#f59e0b', borderRadius: 2 }} />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3, color: '#f0f0fa' }}>{idea.title}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{idea.meta}</div>
              </div>
              <button style={{ ...btnPrimary, padding: '6px 12px', fontSize: 11, flexShrink: 0 }}>Use Idea</button>
            </div>
          ))}
        </div>

        {/* Auto Content Mode */}
        <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 22 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>📅 Auto Content Mode — Generate 7 Videos at Once</div>
          <p style={{ fontSize: 13, color: MUTED, marginBottom: 16 }}>Let AI plan a full week of content based on your niche and top trends.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 4, width: '100%' }}>Selected niches: <span style={{ color: '#a78bfa' }}>{selectedNicheLabels || 'None'}</span> · Markets: <span style={{ color: '#22d3ee' }}>{markets.join(', ')}</span></div>
          </div>
          <button style={{ width: '100%', background: PURPLE, border: 'none', borderRadius: 10, padding: '14px', fontSize: 14, color: '#fff', cursor: 'pointer', fontWeight: 700 }}>
            ⚡ Generate 7-Day Content Plan (10 coins)
          </button>
        </div>
      </div>
    </div>
  );
}

function AddCustomBtn({ onAdd }: { onAdd: (v: string) => void }) {
  const [show, setShow] = useState(false);
  const [val, setVal] = useState('');
  if (show) return (
    <div style={{ display: 'flex', gap: 6 }}>
      <input autoFocus value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && val.trim()) { onAdd(val.trim()); setVal(''); setShow(false); } if (e.key === 'Escape') setShow(false); }}
        placeholder="Custom niche..."
        style={{ background: BG3, border: `1px solid #ffffff18`, borderRadius: 20, padding: '5px 12px', color: TEXT, fontSize: 12, outline: 'none', fontFamily: 'inherit', width: 140 }} />
      <button onClick={() => { if (val.trim()) { onAdd(val.trim()); setVal(''); setShow(false); } }} style={{ ...btnPrimary, padding: '5px 12px', fontSize: 11 }}>Add</button>
      <button onClick={() => setShow(false)} style={{ ...btnGhost, padding: '5px 10px', fontSize: 11 }}>✕</button>
    </div>
  );
  return (
    <button onClick={() => setShow(true)} style={{ background: 'transparent', border: `1px dashed ${BORDER}`, borderRadius: 20, padding: '5px 12px', fontSize: 12, color: '#505070', cursor: 'pointer' }}>+ Add Custom Niche</button>
  );
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#0d0d18', border: `1px solid ${BORDER}`, borderRadius: 13, padding: 22, marginBottom: 16 }}>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: desc ? 4 : 16 }}>{title}</div>
      {desc && <div style={{ fontSize: 13, color: MUTED, marginBottom: 20 }}>{desc}</div>}
      {children}
    </div>
  );
}

function Input({ label, value, type = 'text', placeholder }: { label: string; value?: string; type?: string; placeholder?: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: MUTED, marginBottom: 6 }}>{label}</label>
      <input type={type} defaultValue={value} placeholder={placeholder}
        style={{ width: '100%', background: BG3, border: '1px solid #ffffff18', borderRadius: 9, padding: '10px 14px', color: TEXT, fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
    </div>
  );
}

function NotifToggle({ label, desc, defaultOn }: { label: string; desc: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #ffffff08' }}>
      <div><div style={{ fontSize: 13, fontWeight: 500 }}>{label}</div><div style={{ fontSize: 12, color: MUTED }}>{desc}</div></div>
      <div onClick={() => setOn(!on)} style={{ width: 40, height: 22, background: on ? PURPLE : '#1e1e30', borderRadius: 11, cursor: 'pointer', position: 'relative', transition: 'background .2s', border: `1px solid ${BORDER}`, flexShrink: 0 }}>
        <div style={{ position: 'absolute', width: 16, height: 16, borderRadius: '50%', background: '#fff', top: 2, left: on ? 20 : 2, transition: 'left .2s' }} />
      </div>
    </div>
  );
}

export function Settings() {
  const [section, setSection] = useState('profile');
  const sections = [['👤','profile','Profile'],['🎨','preferences','Preferences'],['🔌','integrations','Integrations'],['🔔','notifications','Notifications'],['💰','billing','Billing & Plans']];
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', background: BG, color: TEXT }}>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#505078', letterSpacing: .8, textTransform: 'uppercase', marginBottom: 10, padding: '0 6px' }}>Settings</div>
          {sections.map(([icon, id, label]) => (
            <button key={id} onClick={() => setSection(id)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 14px', borderRadius: 9, border: 'none', background: section === id ? 'rgba(139,92,246,.12)' : 'transparent', color: section === id ? '#8b5cf6' : MUTED, cursor: 'pointer', fontSize: 13, fontWeight: section === id ? 600 : 400, transition: 'all .12s', marginBottom: 2 }}>
              {icon} {label}
            </button>
          ))}
        </div>
        <div>
          {section === 'profile' && <Card title="Profile" desc="Manage your personal information.">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input label="Full Name" placeholder="Your name" />
              <Input label="Email Address" placeholder="email@example.com" />
              <Input label="New Password" type="password" placeholder="Leave blank to keep current" />
              <Input label="Phone / WhatsApp" placeholder="+234 xxx xxxx xxx" />
            </div>
            <button style={btnPrimary}>Save Changes</button>
          </Card>}
          {section === 'preferences' && <Card title="Content Preferences" desc="Set defaults for all AI generation.">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Input label="Default Niche" value="AI Tools & Technology" />
              <Input label="Primary Market" value="Nigeria, United States" />
            </div>
            <button style={btnPrimary}>Save Preferences</button>
          </Card>}
          {section === 'integrations' && <Card title="API Integrations" desc="Connect AI and media services. Keys are stored securely.">
            {[
              { name: 'Anthropic Claude (AI Brain)', desc: 'Powers all script generation and AI chat', connected: true },
              { name: 'ElevenLabs (AI Voice)', desc: 'Natural voice narration for all videos', connected: false, ph: 'xi-api-...' },
              { name: 'OpenAI DALL-E (Images)', desc: 'Photorealistic scene generation', connected: false, ph: 'sk-...' },
              { name: 'Replicate (Stable Diffusion)', desc: 'Alternative image generation with SDXL', connected: false, ph: 'r8_...' },
            ].map(api => (
              <div key={api.name} style={{ background: BG3, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {api.name}
                    {api.connected && <span style={{ fontSize: 10, background: 'rgba(16,185,129,.15)', color: '#10b981', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>✓ Connected</span>}
                  </div>
                  <div style={{ fontSize: 11, color: MUTED }}>{api.desc}</div>
                </div>
                {!api.connected && <div style={{ display: 'flex', gap: 8 }}>
                  <input type="password" placeholder={(api as any).ph} style={{ width: 160, background: '#0d0d18', border: '1px solid #ffffff18', borderRadius: 8, padding: '8px 12px', color: TEXT, fontSize: 12, outline: 'none' }} />
                  <button style={{ ...btnPrimary, padding: '8px 14px', fontSize: 12 }}>Save</button>
                </div>}
                {api.connected && <button style={{ ...btnGhost, padding: '7px 14px', fontSize: 12 }}>Update</button>}
              </div>
            ))}
          </Card>}
          {section === 'notifications' && <Card title="Notifications" desc="Control what CreatorBrain notifies you about.">
            {[
              ['Video generation complete', 'Alert when your video is ready', true],
              ['Trending topic alerts', 'Notify when your niche is trending', true],
              ['Scheduled post published', 'Confirm when posts go live', true],
              ['Low coin warning', 'Alert when coins drop below 10', false],
              ['Weekly performance report', 'Summary of your content performance', true],
              ['Product updates & new features', 'Be first to know about new tools', false],
            ].map(([l, d, o]) => <NotifToggle key={l as string} label={l as string} desc={d as string} defaultOn={o as boolean} />)}
          </Card>}
          {section === 'billing' && <Card title="Billing & Plans" desc="Manage your subscription and coins.">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
              {[
                { id: 'free', name: 'Free', price: '$0', cycle: '/mo', color: TEXT, border: BORDER, features: ['50 coins', '5 templates', '720p export', 'Basic AI chat'], cta: 'Current plan', primary: false, disabled: true },
                { id: 'pro', name: 'Pro', price: '$29', cycle: '/mo', color: '#8b5cf6', border: '#8b5cf6', popular: true, features: ['500 coins', 'All templates', '1080p HD', 'Social scheduler', 'Analytics'], cta: 'Upgrade to Pro', primary: true, disabled: false },
                { id: 'premium', name: 'Premium', price: '$79', cycle: '/mo', color: '#22d3ee', border: BORDER, features: ['5,000 coins', '60-min videos', '4K export', 'API access', 'Priority support'], cta: 'Upgrade to Premium', primary: false, disabled: false },
              ].map(plan => (
                <div key={plan.id} style={{ background: BG3, border: `2px solid ${plan.border}`, borderRadius: 13, padding: 20, position: 'relative', display: 'flex', flexDirection: 'column' }}>
                  {(plan as any).popular && <div style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%)', background: PURPLE, color: '#fff', fontSize: 10, padding: '3px 14px', borderRadius: 20, fontWeight: 700, whiteSpace: 'nowrap' }}>Most Popular</div>}
                  <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>{plan.name}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: plan.color, lineHeight: 1.1, marginBottom: 12 }}>{plan.price}<span style={{ fontSize: 12, color: MUTED, fontWeight: 400 }}> {plan.cycle}</span></div>
                  <ul style={{ listStyle: 'none', margin: '0 0 14px', padding: 0, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    {plan.features.map(f => <li key={f} style={{ fontSize: 12, color: MUTED, display: 'flex', gap: 6 }}><span style={{ color: '#10b981', fontWeight: 700 }}>✓</span>{f}</li>)}
                  </ul>
                  
                  {!plan.disabled && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <button 
                        onClick={async () => {
                          const res = await fetch('/api/checkout/stripe', { method: 'POST', body: JSON.stringify({ plan: plan.id }) });
                          const { url } = await res.json();
                          if (url) window.location.href = url;
                        }}
                        style={{ width: '100%', background: plan.primary ? PURPLE : 'transparent', border: `1px solid ${plan.primary ? PURPLE : '#ffffff18'}`, borderRadius: 9, padding: '10px', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                        💳 Pay with Card (Global)
                      </button>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button 
                          onClick={async () => {
                            const res = await fetch('/api/checkout/paystack', { method: 'POST', body: JSON.stringify({ plan: plan.id }) });
                            const { url } = await res.json();
                            if (url) window.location.href = url;
                          }}
                          style={{ flex: 1, background: '#09a5db', border: 'none', borderRadius: 9, padding: '8px', color: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                          Paystack
                        </button>
                        <button 
                          onClick={async () => {
                            const res = await fetch('/api/checkout/flutterwave', { method: 'POST', body: JSON.stringify({ plan: plan.id }) });
                            const { url } = await res.json();
                            if (url) window.location.href = url;
                          }}
                          style={{ flex: 1, background: '#ff9b00', border: 'none', borderRadius: 9, padding: '8px', color: '#000', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                          Flutterwave
                        </button>
                      </div>
                    </div>
                  )}
                  {plan.disabled && (
                    <button style={{ width: '100%', background: 'transparent', border: `1px solid #ffffff10`, borderRadius: 9, padding: '10px', color: MUTED, cursor: 'default', fontSize: 13, fontWeight: 600 }}>{plan.cta}</button>
                  )}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, padding: 16, background: 'rgba(255,155,0,.05)', border: '1px solid rgba(255,155,0,.2)', borderRadius: 10 }}>
               <div style={{ fontSize: 12, fontWeight: 700, color: '#ff9b00', marginBottom: 4 }}>💳 Secure Local Payments Supported</div>
               <div style={{ fontSize: 11, color: MUTED }}>We now support <strong>Paystack</strong> and <strong>Flutterwave</strong> for Nigerian naira (₦) payments. Select your preferred local gateway above.</div>
            </div>
          </Card>}
        </div>
      </div>
    </div>
  );
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [selections, setSelections] = useState<Record<number,string>>({});
  const steps = [
    { title: 'What do you want to create?', sub: "We'll personalise your experience.", opts: [
      { icon: '🎬', label: 'Faceless Videos', desc: 'AI-generated content' },
      { icon: '📺', label: 'YouTube Automation', desc: 'Passive income channels' },
      { icon: '📱', label: 'TikTok Content', desc: 'Short viral videos' },
      { icon: '📝', label: 'Scripts Only', desc: 'Writing & copywriting' },
    ]},
    { title: 'Choose your content style', sub: "This sets the tone for all AI outputs.", opts: [
      { icon: '🔥', label: 'Motivational', desc: 'Inspire & push limits' },
      { icon: '💔', label: 'Emotional', desc: 'Deep feeling stories' },
      { icon: '💰', label: 'Wealth & Hustle', desc: 'Money mindset' },
      { icon: '🌑', label: 'Dark Reality', desc: 'Hard truths' },
    ]},
    { title: 'Choose your default voice', sub: "Your AI narrator will use this style.", opts: [
      { icon: '🎙️', label: 'African Male', desc: 'Deep, powerful' },
      { icon: '🎤', label: 'African Female', desc: 'Warm, emotional' },
      { icon: '💪', label: 'Deep Motivational', desc: 'Cinematic tone' },
      { icon: '🤖', label: 'AI Robotic', desc: 'Futuristic style' },
    ]},
  ];
  const current = steps[step - 1];
  const finish = () => { localStorage.setItem('cb_preferences', JSON.stringify(selections)); onComplete(); };
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#0d0d18', border: '1px solid #ffffff18', borderRadius: 18, padding: 36, width: 520, maxWidth: '90vw', color: TEXT, fontFamily: 'Inter,system-ui,sans-serif' }}>
        <div style={{ display: 'flex', gap: 5, marginBottom: 24 }}>
          {steps.map((_, i) => <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i < step ? PURPLE : '#ffffff15', transition: 'background .3s' }} />)}
        </div>
        <div style={{ fontSize: 11, color: PURPLE, fontWeight: 700, letterSpacing: .5, textTransform: 'uppercase', marginBottom: 6 }}>Step {step} of {steps.length}</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{current.title}</h2>
        <p style={{ fontSize: 14, color: MUTED, marginBottom: 24 }}>{current.sub}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}>
          {current.opts.map(opt => (
            <div key={opt.label} onClick={() => setSelections(p => ({ ...p, [step]: opt.label }))}
              style={{ background: selections[step] === opt.label ? 'rgba(139,92,246,.12)' : BG3, border: `1.5px solid ${selections[step] === opt.label ? 'rgba(139,92,246,.5)' : BORDER}`, borderRadius: 11, padding: '16px 14px', cursor: 'pointer', textAlign: 'center', transition: 'all .12s' }}>
              <div style={{ fontSize: 28, marginBottom: 7 }}>{opt.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{opt.label}</div>
              <div style={{ fontSize: 11, color: MUTED }}>{opt.desc}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button style={btnGhost} onClick={() => step > 1 ? setStep(s => s - 1) : onComplete()}>{step > 1 ? '← Back' : 'Skip'}</button>
          <button style={{ ...btnPrimary, padding: '12px 28px', fontSize: 14 }} onClick={() => step < steps.length ? setStep(s => s + 1) : finish()}>
            {step < steps.length ? 'Continue →' : '🚀 Start Creating'}
          </button>
        </div>
      </div>
    </div>
  );
}
