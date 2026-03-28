'use client';
import { useState, useEffect } from 'react';
import { getCoins, spendCoins } from '@/lib/coins';
import { supabase } from '@/lib/supabase';

// ─── IMAGE FLOW ───────────────────────────────────────────────────────────────

const IMAGE_STYLES = [
  { id: 'photorealistic', label: 'Photorealistic', icon: '📷', desc: 'Ultra-real' },
  { id: 'cinematic', label: 'Cinematic', icon: '🎬', desc: 'Movie-grade' },
  { id: 'anime', label: 'Anime', icon: '⛩️', desc: 'Japanese art' },
  { id: 'cartoon', label: 'Cartoon', icon: '🎨', desc: 'Pixar-style' },
  { id: 'dark_fantasy', label: 'Dark Fantasy', icon: '🌑', desc: 'Dramatic' },
  { id: 'minimalist', label: 'Minimalist', icon: '⬜', desc: 'Clean & simple' },
];

const ASPECT_RATIOS = [
  { id: '9:16', label: '9:16', sub: 'TikTok/Reels', icon: '📱' },
  { id: '16:9', label: '16:9', sub: 'YouTube', icon: '🖥️' },
  { id: '1:1', label: '1:1', sub: 'Instagram', icon: '📸' },
  { id: '4:5', label: '4:5', sub: 'Feed post', icon: '🖼️' },
];

export function ImageFlow({ onBack }: { onBack: () => void }) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('photorealistic');
  const [ratio, setRatio] = useState('9:16');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    async function fetch() { setCoins(await getCoins()); }
    fetch();
  }, []);

  const bg = '#09090f', bg2 = '#0f0f1a', bg3 = '#14141f', border = '#ffffff12';
  const purple = '#7c3aed', text = '#eeeef8', muted = '#8888aa';
  const card = (sel = false): React.CSSProperties => ({ background: sel ? 'rgba(124,58,237,.15)' : bg3, border: `1.5px solid ${sel ? 'rgba(124,58,237,.5)' : border}`, borderRadius: 10, padding: '12px 14px', cursor: 'pointer' });
  const btn = (v: 'primary'|'ghost' = 'primary'): React.CSSProperties => ({ background: v === 'primary' ? purple : 'transparent', border: v === 'ghost' ? `1px solid ${border}` : 'none', borderRadius: 9, padding: '10px 20px', color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' });

  async function generate() {
    if (!prompt.trim() || coins < 3) return;
    setLoading(true);
    setResult(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ prompt, style, ratio }),
      });
      const json = await res.json();
      if (json.success) {
        setResult(json.url);
        await spendCoins(3);
        const newBalance = await getCoins();
        setCoins(newBalance);
      } else {
        alert('Image generation failed: ' + json.error);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
    setLoading(false);
  }

  return (
    <div style={{ flex: 1, padding: '28px 32px', background: bg, color: text, fontFamily: 'system-ui,sans-serif', overflowY: 'auto', minHeight: '100vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button style={{ ...btn('ghost'), padding: '8px 14px' }} onClick={onBack}>← Back</button>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>🖼️ Create Image</h1>
          <p style={{ color: muted, fontSize: 12, margin: '2px 0 0' }}>AI scene and character generation</p>
        </div>
        <div style={{ marginLeft: 'auto', background: bg2, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 14px', fontSize: 12, color: muted }}>
          🪙 <span style={{ color: '#fbbf24', fontWeight: 700 }}>{coins}</span>
        </div>
      </div>

      <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 22 }}>

        {/* Prompt */}
        <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: muted, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>Image Description</label>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={4} placeholder="Describe your image... e.g. A determined African man in a modern Lagos office, cinematic lighting, 4K"
            style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 10, padding: '14px 16px', color: text, fontSize: 14, resize: 'vertical', outline: 'none', boxSizing: 'border-box', lineHeight: 1.6, fontFamily: 'inherit' }} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {['Wealthy Nigerian entrepreneur in luxury penthouse', 'African woman coding at night, glowing screens', 'Cinematic Lagos skyline at golden hour', 'Young man counting money, dramatic lighting'].map(p => (
              <button key={p} onClick={() => setPrompt(p)} style={{ background: bg3, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 12px', fontSize: 11, color: muted, cursor: 'pointer' }}>{p.slice(0,30)}...</button>
            ))}
          </div>
        </div>

        {/* Style */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: muted, letterSpacing: 1, textTransform: 'uppercase', margin: '0 0 10px' }}>Visual Style</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {IMAGE_STYLES.map(s => (
              <div key={s.id} style={card(style === s.id)} onClick={() => setStyle(s.id)}>
                <div style={{ fontSize: 20, marginBottom: 5 }}>{s.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{s.label}</div>
                <div style={{ fontSize: 10, color: muted }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Aspect ratio */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: muted, letterSpacing: 1, textTransform: 'uppercase', margin: '0 0 10px' }}>Aspect Ratio</p>
          <div style={{ display: 'flex', gap: 10 }}>
            {ASPECT_RATIOS.map(r => (
              <div key={r.id} style={{ ...card(ratio === r.id), flex: 1, textAlign: 'center' }} onClick={() => setRatio(r.id)}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{r.label}</div>
                <div style={{ fontSize: 10, color: muted }}>{r.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Generate */}
        {!result ? (
          <button style={{ ...btn('primary'), padding: '14px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}
            onClick={generate} disabled={!prompt.trim() || loading || coins < 3}>
            {loading ? '⏳ Generating...' : '🖼️ Generate Image (3 coins)'}
          </button>
        ) : (
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24, textAlign: 'center' }}>
            <div style={{ background: 'linear-gradient(135deg,#1a0533,#0d1b2a)', height: 280, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 48 }}>🖼️</div>
              <div style={{ fontSize: 13, color: muted }}>Image ready — Connect DALL-E or Stable Diffusion API</div>
              <div style={{ fontSize: 11, color: '#44445a' }}>Add OPENAI_API_KEY or REPLICATE_API_TOKEN to .env.local</div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button style={btn('primary')}>⬇️ Download</button>
              <button style={btn('ghost')} onClick={() => { setResult(null); setPrompt(''); }}>🔄 Generate Another</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SCRIPT FLOW ──────────────────────────────────────────────────────────────

const SCRIPT_FORMATS = [
  { id: 'viral_hook', label: 'Viral Hook', icon: '🔥', desc: 'First 3 seconds focus' },
  { id: 'story', label: 'Story Arc', icon: '📖', desc: 'Beginning → Middle → End' },
  { id: 'listicle', label: 'Listicle', icon: '📋', desc: '5–10 point breakdown' },
  { id: 'rant', label: 'Opinion / Rant', icon: '💥', desc: 'Strong POV content' },
  { id: 'tutorial', label: 'Tutorial', icon: '🎓', desc: 'How-to guide' },
  { id: 'dialogue', label: 'Dialogue', icon: '💬', desc: 'Two characters talking' },
];

export function ScriptFlow({ onBack }: { onBack: () => void }) {
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState('viral_hook');
  const [platform, setPlatform] = useState('tiktok');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [script, setScript] = useState('');
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    async function init() { setCoins(await getCoins()); }
    init();
  }, []);

  const bg = '#09090f', bg2 = '#0f0f1a', bg3 = '#14141f', border = '#ffffff12';
  const purple = '#7c3aed', text = '#eeeef8', muted = '#8888aa';
  const card = (sel = false): React.CSSProperties => ({ background: sel ? 'rgba(124,58,237,.15)' : bg3, border: `1.5px solid ${sel ? 'rgba(124,58,237,.5)' : border}`, borderRadius: 10, padding: '12px 14px', cursor: 'pointer' });
  const btn = (v: 'primary'|'ghost' = 'primary'): React.CSSProperties => ({ background: v === 'primary' ? purple : 'transparent', border: v === 'ghost' ? `1px solid ${border}` : 'none', borderRadius: 9, padding: '10px 20px', color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' });

  async function generate() {
    if (!topic.trim() || coins < 1) return;
    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: topic, template: { contentType: format, videoStyle: 'tiktok', characterStyle: 'african_man', voiceStyle: 'deep_motivational', length: 'short', platform } }),
      });
      const json = await res.json();
      if (json.success) {
        setResult(json.data);
        setScript(json.data.script);
        await spendCoins(1);
        const newBalance = await getCoins();
        setCoins(newBalance);
      }
    } catch {}
    setLoading(false);
  }

  return (
    <div style={{ flex: 1, padding: '28px 32px', background: bg, color: text, fontFamily: 'system-ui,sans-serif', overflowY: 'auto', minHeight: '100vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button style={{ ...btn('ghost'), padding: '8px 14px' }} onClick={onBack}>← Back</button>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>📝 Generate Script</h1>
          <p style={{ color: muted, fontSize: 12, margin: '2px 0 0' }}>Viral-optimised scripts in seconds</p>
        </div>
        <div style={{ marginLeft: 'auto', background: bg2, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 14px', fontSize: 12, color: muted }}>
          🪙 <span style={{ color: '#fbbf24', fontWeight: 700 }}>{coins}</span>
        </div>
      </div>

      <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {!result ? (
          <>
            {/* Topic */}
            <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: muted, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>Your Topic</label>
              <textarea value={topic} onChange={e => setTopic(e.target.value)} rows={3} placeholder="e.g. Why most Nigerians will never build wealth — and how to be different"
                style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 10, padding: '14px 16px', color: text, fontSize: 14, resize: 'vertical', outline: 'none', boxSizing: 'border-box', lineHeight: 1.6, fontFamily: 'inherit' }} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {['The AI side hustle nobody is talking about', '5 money secrets the rich hide from the poor', 'I quit my 9-5 and this happened', 'Why your prayers arent working'].map(s => (
                  <button key={s} onClick={() => setTopic(s)} style={{ background: bg3, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 12px', fontSize: 11, color: muted, cursor: 'pointer' }}>{s}</button>
                ))}
              </div>
            </div>

            {/* Format */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: muted, letterSpacing: 1, textTransform: 'uppercase', margin: '0 0 10px' }}>Script Format</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                {SCRIPT_FORMATS.map(f => (
                  <div key={f.id} style={card(format === f.id)} onClick={() => setFormat(f.id)}>
                    <div style={{ fontSize: 20, marginBottom: 5 }}>{f.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{f.label}</div>
                    <div style={{ fontSize: 10, color: muted }}>{f.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: muted, letterSpacing: 1, textTransform: 'uppercase', margin: '0 0 10px' }}>Target Platform</p>
              <div style={{ display: 'flex', gap: 10 }}>
                {[['tiktok','📱','TikTok'],['youtube','▶️','YouTube'],['instagram','📸','Instagram'],['all','🌐','All']].map(([id,icon,name]) => (
                  <div key={id} style={{ ...card(platform === id), flex: 1, textAlign: 'center' }} onClick={() => setPlatform(id as string)}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{name}</div>
                  </div>
                ))}
              </div>
            </div>

            <button style={{ ...btn('primary'), padding: '14px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}
              onClick={generate} disabled={!topic.trim() || loading || coins < 1}>
              {loading ? '⏳ Writing your script...' : '📝 Generate Script (1 coin)'}
            </button>
          </>
        ) : (
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
            {/* Scores */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <div style={{ textAlign: 'center', background: bg3, borderRadius: 8, padding: '8px 16px' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#4ade80' }}>{result.hookScore}%</div>
                <div style={{ fontSize: 10, color: muted }}>Hook Score</div>
              </div>
              <div style={{ textAlign: 'center', background: bg3, borderRadius: 8, padding: '8px 16px' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#a78bfa' }}>{result.viralScore}%</div>
                <div style={{ fontSize: 10, color: muted }}>Viral Score</div>
              </div>
              <div style={{ flex: 1, background: bg3, borderRadius: 8, padding: '8px 14px', display: 'flex', alignItems: 'center' }}>
                <div style={{ fontSize: 12, color: '#d4d4e8' }}>🎣 <strong>Hook:</strong> "{result.hook}"</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{result.title}</h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={btn('ghost')} onClick={() => setEditing(!editing)}>{editing ? '💾' : '✏️'}</button>
                <button style={btn('ghost')} onClick={() => navigator.clipboard.writeText(script)}>📋 Copy</button>
              </div>
            </div>

            {editing
              ? <textarea value={script} onChange={e => setScript(e.target.value)} rows={14} style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 8, padding: 16, color: text, fontSize: 13, lineHeight: 1.8, resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
              : <div style={{ background: bg3, borderRadius: 8, padding: 16, fontSize: 13, lineHeight: 1.9, whiteSpace: 'pre-wrap', color: '#d4d4e8', maxHeight: 400, overflowY: 'auto' }}>{script}</div>
            }

            {/* Hashtags */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
              {result.hashtags?.map((h: string) => <span key={h} style={{ background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.3)', color: '#c4b5fd', padding: '3px 9px', borderRadius: 20, fontSize: 11 }}>{h}</span>)}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button style={btn('ghost')} onClick={() => { setResult(null); setTopic(''); }}>← New Script</button>
              <button style={{ ...btn('primary'), marginLeft: 'auto' }} onClick={generate}>🔄 Regenerate</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageFlow;
