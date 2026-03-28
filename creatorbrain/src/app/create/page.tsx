'use client';
import { useState, useEffect } from 'react';
import { CONTENT_TYPES, CHARACTER_STYLES, VIDEO_STYLES, VOICE_STYLES, VIDEO_LENGTHS, COIN_COSTS } from '@/lib/templates';
import { getCoins, spendCoins } from '@/lib/coins';

type Step = 'template' | 'topic' | 'generating' | 'result';

export default function CreatePage() {
  const [step, setStep] = useState<Step>('template');
  const [coins, setCoins] = useState(0);
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [editingScript, setEditingScript] = useState(false);
  const [editedScript, setEditedScript] = useState('');
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'script'|'scenes'|'voice'|'export'>('script');

  const [template, setTemplate] = useState({
    contentType: 'motivational',
    characterStyle: 'african_man',
    videoStyle: 'cinematic',
    voiceStyle: 'deep_motivational',
    length: 'medium',
  });

  const [voiceMode, setVoiceMode] = useState<'ai'|'upload'|'record'>('ai');
  const [uploadedVoice, setUploadedVoice] = useState<File | null>(null);

  useEffect(() => {
    async function fetch() { setCoins(await getCoins()); }
    fetch();
  }, []);

  const totalCost = COIN_COSTS.script + COIN_COSTS.images + COIN_COSTS.voice;

  async function generate() {
    if (!topic.trim()) return;
    if (coins < totalCost) { setError('Not enough coins. Upgrade your plan.'); return; }

    setStep('generating');
    setError('');
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(p => p >= 90 ? 90 : p + Math.random() * 15);
    }, 600);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: topic, template }),
      });
      const json = await res.json();
      clearInterval(interval);
      setProgress(100);

      if (json.success) {
        await spendCoins(totalCost);
        setCoins(await getCoins());
        setResult(json.data);
        setEditedScript(json.data.script);
        setTimeout(() => setStep('result'), 500);
      } else {
        setError(json.error || 'Generation failed');
        setStep('topic');
      }
    } catch (e: any) {
      clearInterval(interval);
      setError(e.message);
      setStep('topic');
    }
  }

  // ── STYLES ──
  const bg = '#09090f';
  const bg2 = '#0f0f1a';
  const bg3 = '#14141f';
  const border = '#ffffff12';
  const purple = '#7c3aed';
  const text = '#eeeef8';
  const muted = '#8888aa';

  const card = (selected = false): React.CSSProperties => ({
    background: selected ? 'rgba(124,58,237,.15)' : bg3,
    border: `1.5px solid ${selected ? 'rgba(124,58,237,.5)' : border}`,
    borderRadius: 10,
    padding: '12px 14px',
    cursor: 'pointer',
    transition: 'all .15s',
  });

  const btn = (variant: 'primary'|'ghost'|'danger' = 'primary'): React.CSSProperties => ({
    background: variant === 'primary' ? purple : variant === 'danger' ? '#7f1d1d' : 'transparent',
    border: variant === 'ghost' ? `1px solid ${border}` : 'none',
    borderRadius: 9,
    padding: '10px 20px',
    color: text,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text, fontFamily: 'system-ui,sans-serif', padding: '28px 32px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>🎬 Create Content</h1>
          <p style={{ color: muted, fontSize: 13, margin: '4px 0 0' }}>
            {step === 'template' && 'Step 1 of 3 — Choose your template'}
            {step === 'topic' && 'Step 2 of 3 — Enter your topic'}
            {step === 'generating' && 'Generating your content...'}
            {step === 'result' && 'Your content is ready!'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <a href="/" style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 8, padding: '6px 14px', fontSize: 12, color: muted, textDecoration: 'none' }}>
            ← Dashboard
          </a>
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 20, padding: '6px 14px', fontSize: 13, color: muted }}>
            🪙 <span style={{ color: '#fbbf24', fontWeight: 700 }}>{coins}</span> coins
          </div>
          <div style={{ background: 'rgba(124,58,237,.1)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 20, padding: '6px 14px', fontSize: 12, color: '#c4b5fd' }}>
            Cost: {totalCost} coins
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: bg2, borderRadius: 2, marginBottom: 28 }}>
        <div style={{ height: '100%', background: `linear-gradient(90deg,${purple},#22d3ee)`, borderRadius: 2, width: step === 'template' ? '33%' : step === 'topic' ? '66%' : '100%', transition: 'width .4s' }}/>
      </div>

      {error && (
        <div style={{ background: '#3f1515', border: '1px solid #7f2020', borderRadius: 8, padding: '10px 16px', fontSize: 13, color: '#fca5a5', marginBottom: 20 }}>
          ⚠️ {error}
        </div>
      )}

      {/* ── STEP 1: TEMPLATE ── */}
      {step === 'template' && (
        <div style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 28 }}>

          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: muted, marginBottom: 12, textTransform: 'uppercase', letterSpacing: .5 }}>Content Type</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
              {CONTENT_TYPES.map(t => (
                <div key={t.id} style={card(template.contentType === t.id)} onClick={() => setTemplate(p => ({ ...p, contentType: t.id }))}>
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{t.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: muted }}>{t.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: muted, marginBottom: 12, textTransform: 'uppercase', letterSpacing: .5 }}>Character Style</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {CHARACTER_STYLES.map(t => (
                <div key={t.id} style={{ ...card(template.characterStyle === t.id), display: 'flex', alignItems: 'center', gap: 8, minWidth: 140 }} onClick={() => setTemplate(p => ({ ...p, characterStyle: t.id }))}>
                  <span style={{ fontSize: 20 }}>{t.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: muted, marginBottom: 12, textTransform: 'uppercase', letterSpacing: .5 }}>Video Style</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
              {VIDEO_STYLES.map(t => (
                <div key={t.id} style={card(template.videoStyle === t.id)} onClick={() => setTemplate(p => ({ ...p, videoStyle: t.id }))}>
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{t.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: muted }}>{t.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: muted, marginBottom: 12, textTransform: 'uppercase', letterSpacing: .5 }}>Voice Style</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {VOICE_STYLES.map(t => (
                <div key={t.id} style={{ ...card(template.voiceStyle === t.id), display: 'flex', alignItems: 'center', gap: 8, minWidth: 160 }} onClick={() => setTemplate(p => ({ ...p, voiceStyle: t.id }))}>
                  <span style={{ fontSize: 18 }}>{t.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: muted, marginBottom: 12, textTransform: 'uppercase', letterSpacing: .5 }}>Video Length</p>
            <div style={{ display: 'flex', gap: 10 }}>
              {VIDEO_LENGTHS.map(t => (
                <div key={t.id} style={{ ...card(template.length === t.id), flex: 1, textAlign: 'center' }} onClick={() => setTemplate(p => ({ ...p, length: t.id }))}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{t.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: '#fbbf24', marginTop: 2 }}>{t.coins} coins</div>
                </div>
              ))}
            </div>
          </div>

          <button style={{ ...btn('primary'), alignSelf: 'flex-end', padding: '12px 32px', fontSize: 14 }} onClick={() => setStep('topic')}>
            Continue → Enter Topic
          </button>
        </div>
      )}

      {/* ── STEP 2: TOPIC ── */}
      {step === 'topic' && (
        <div style={{ maxWidth: 640 }}>
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>What is your video about?</h2>
            <p style={{ color: muted, fontSize: 13, marginBottom: 20 }}>Be specific. The more detail you give, the better the output.</p>

            <textarea
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. How a broke Nigerian student used AI to make ₦500k in 30 days..."
              rows={5}
              style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 10, padding: '14px 16px', color: text, fontSize: 14, resize: 'vertical', outline: 'none', boxSizing: 'border-box', lineHeight: 1.6 }}
            />

            <p style={{ fontSize: 12, color: muted, margin: '12px 0 8px' }}>Quick ideas:</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {[
                'How I made ₦1M with AI in 90 days',
                'The dark truth about working 9-5',
                'Why most people stay broke forever',
                'A love story that changed everything',
              ].map(s => (
                <button key={s} onClick={() => setTopic(s)}
                  style={{ background: bg3, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 12px', fontSize: 11, color: muted, cursor: 'pointer' }}>
                  {s}
                </button>
              ))}
            </div>

            <div style={{ background: bg3, borderRadius: 10, padding: 14, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 12, color: muted }}>📝 Script <span style={{ color: '#fbbf24', fontWeight: 700 }}>1 coin</span></div>
              <div style={{ fontSize: 12, color: muted }}>🖼️ Images <span style={{ color: '#fbbf24', fontWeight: 700 }}>3 coins</span></div>
              <div style={{ fontSize: 12, color: muted }}>🎙️ Voice <span style={{ color: '#fbbf24', fontWeight: 700 }}>2 coins</span></div>
              <div style={{ fontSize: 12, color: muted }}>Total <span style={{ color: '#4ade80', fontWeight: 700 }}>{totalCost} coins</span></div>
              <div style={{ fontSize: 12, color: muted }}>Your balance <span style={{ color: coins >= totalCost ? '#4ade80' : '#f87171', fontWeight: 700 }}>{coins} coins</span></div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button style={btn('ghost')} onClick={() => setStep('template')}>← Back</button>
              <button style={{ ...btn('primary'), flex: 1, padding: '12px 20px' }} onClick={generate} disabled={!topic.trim() || coins < totalCost}>
                🚀 Generate Content ({totalCost} coins)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 3: GENERATING ── */}
      {step === 'generating' && (
        <div style={{ maxWidth: 520, margin: '60px auto', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>🧠</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Creating your content...</h2>
          <p style={{ color: muted, fontSize: 13, marginBottom: 28 }}>Script → Scenes → Image prompts → Voice prep</p>
          <div style={{ height: 6, background: bg2, borderRadius: 3, marginBottom: 8, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: `linear-gradient(90deg,${purple},#22d3ee)`, borderRadius: 3, width: `${progress}%`, transition: 'width .5s' }}/>
          </div>
          <p style={{ color: muted, fontSize: 12 }}>{Math.floor(progress)}% complete</p>
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start', maxWidth: 280, margin: '24px auto 0' }}>
            {[
              { label: '📝 Generating script', done: progress > 20 },
              { label: '🎭 Breaking into scenes', done: progress > 50 },
              { label: '🎨 Creating image prompts', done: progress > 70 },
              { label: '🎙️ Preparing voice config', done: progress > 85 },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: s.done ? '#4ade80' : muted }}>
                <span>{s.done ? '✅' : '⏳'}</span> {s.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 4: RESULT ── */}
      {step === 'result' && result && (
        <div style={{ maxWidth: 900 }}>
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 20, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{result.title}</h2>
              <p style={{ color: muted, fontSize: 13, margin: '4px 0 0' }}>🎣 Hook: "{result.hook}"</p>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ textAlign: 'center', background: bg3, borderRadius: 8, padding: '8px 16px' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#4ade80' }}>{result.hookScore}%</div>
                <div style={{ fontSize: 10, color: muted }}>Hook Score</div>
              </div>
              <div style={{ textAlign: 'center', background: bg3, borderRadius: 8, padding: '8px 16px' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#a78bfa' }}>{result.viralScore}%</div>
                <div style={{ fontSize: 10, color: muted }}>Viral Score</div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, background: bg2, border: `1px solid ${border}`, borderRadius: 10, padding: 4, marginBottom: 20 }}>
            {(['script','scenes','voice','export'] as const).map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                style={{ flex: 1, padding: '8px', borderRadius: 7, border: 'none', background: activeTab === t ? bg3 : 'transparent', color: activeTab === t ? text : muted, fontWeight: 600, fontSize: 12, cursor: 'pointer', textTransform: 'capitalize' }}>
                {t === 'script' ? '📝 Script' : t === 'scenes' ? '🎭 Scenes' : t === 'voice' ? '🎙️ Voice' : '📤 Export'}
              </button>
            ))}
          </div>

          {/* Script Tab */}
          {activeTab === 'script' && (
            <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Full Script</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={btn('ghost')} onClick={() => setEditingScript(!editingScript)}>{editingScript ? '💾 Save' : '✏️ Edit'}</button>
                  <button style={btn('ghost')} onClick={() => navigator.clipboard.writeText(editedScript)}>📋 Copy</button>
                </div>
              </div>
              {editingScript ? (
                <textarea value={editedScript} onChange={e => setEditedScript(e.target.value)} rows={14}
                  style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 8, padding: 16, color: text, fontSize: 13, lineHeight: 1.8, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}/>
              ) : (
                <div style={{ background: bg3, borderRadius: 8, padding: 16, fontSize: 13, lineHeight: 1.9, whiteSpace: 'pre-wrap', color: '#d4d4e8' }}>{editedScript}</div>
              )}
            </div>
          )}

          {/* Scenes Tab */}
          {activeTab === 'scenes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {result.scenes?.map((scene: any, i: number) => (
                <div key={i} style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 12, overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: 100, background: `linear-gradient(135deg,#1a0533,#0d1b2a)`, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    <div style={{ fontSize: 24 }}>🖼️</div>
                    <div style={{ fontSize: 10, color: muted }}>Scene {scene.id}</div>
                    <div style={{ fontSize: 9, color: '#44445a' }}>{scene.duration}</div>
                  </div>
                  <div style={{ padding: 16, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{scene.title}</span>
                      <span style={{ fontSize: 10, color: '#a78bfa', background: 'rgba(124,58,237,.15)', padding: '2px 8px', borderRadius: 20 }}>{scene.mood}</span>
                    </div>
                    <p style={{ fontSize: 12, color: '#d4d4e8', marginBottom: 8, lineHeight: 1.6 }}>🎤 {scene.narration}</p>
                    <p style={{ fontSize: 11, color: muted, lineHeight: 1.5 }}>🎨 {scene.visual}</p>
                  </div>
                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>
                    <button style={{ ...btn('ghost'), fontSize: 11, padding: '6px 10px' }}>🔄 Redo</button>
                    <button style={{ ...btn('ghost'), fontSize: 11, padding: '6px 10px' }}>🖼️ Image</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Voice Tab */}
          {activeTab === 'voice' && (
            <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
              <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>🎙️ Voiceover Setup</h3>
              <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
                {[
                  { id: 'ai', label: '🤖 AI Voice', desc: 'ElevenLabs' },
                  { id: 'upload', label: '📁 Upload Voice', desc: 'Your audio' },
                  { id: 'record', label: '🎤 Record', desc: 'Microphone' },
                ].map(m => (
                  <div key={m.id} style={{ ...card(voiceMode === m.id), flex: 1, textAlign: 'center' }} onClick={() => setVoiceMode(m.id as any)}>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>{m.label}</div>
                    <div style={{ fontSize: 11, color: muted }}>{m.desc}</div>
                  </div>
                ))}
              </div>

              {voiceMode === 'ai' && (
                <div>
                  <p style={{ color: muted, fontSize: 13, marginBottom: 16 }}>Selected voice: <strong style={{ color: text }}>{template.voiceStyle.replace(/_/g, ' ')}</strong></p>
                  <div style={{ background: bg3, borderRadius: 10, padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button style={{ ...btn('primary'), padding: '8px 16px', fontSize: 13 }}>▶ Preview (2 coins)</button>
                    <span style={{ fontSize: 12, color: muted }}>First 30 seconds of your script</span>
                  </div>
                  <div style={{ background: '#0c1a10', border: '1px solid #16532d', borderRadius: 8, padding: 12, marginTop: 12, fontSize: 12, color: '#86efac' }}>
                    💡 Connect ElevenLabs API key in Settings to activate AI voices.
                  </div>
                </div>
              )}

              {voiceMode === 'upload' && (
                <div>
                  <div style={{ border: `2px dashed ${border}`, borderRadius: 10, padding: 32, textAlign: 'center' }}>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>📁</div>
                    <p style={{ color: muted, fontSize: 13, marginBottom: 12 }}>Upload MP3, WAV, or M4A</p>
                    <input type="file" accept="audio/*" onChange={e => setUploadedVoice(e.target.files?.[0] || null)} style={{ display: 'none' }} id="voice-upload"/>
                    <label htmlFor="voice-upload" style={{ ...btn('ghost'), display: 'inline-block', cursor: 'pointer' }}>Choose File</label>
                    {uploadedVoice && <p style={{ marginTop: 10, color: '#4ade80', fontSize: 12 }}>✅ {uploadedVoice.name}</p>}
                  </div>
                </div>
              )}

              {voiceMode === 'record' && (
                <div style={{ textAlign: 'center', padding: 32 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🎤</div>
                  <p style={{ color: muted, fontSize: 13, marginBottom: 20 }}>Record directly in your browser</p>
                  <button style={{ ...btn('primary'), padding: '12px 28px' }}>⏺ Start Recording</button>
                  <p style={{ fontSize: 11, color: '#44445a', marginTop: 12 }}>Microphone recording coming soon</p>
                </div>
              )}
            </div>
          )}

          {/* Export Tab */}
          {activeTab === 'export' && (
            <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
              <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>📤 Export & Publish</h3>

              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: muted, marginBottom: 8 }}>CAPTION</p>
                <div style={{ background: bg3, borderRadius: 8, padding: 14, fontSize: 13, color: '#d4d4e8', lineHeight: 1.6 }}>
                  {result.caption}
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: muted, marginBottom: 8 }}>HASHTAGS</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {result.hashtags?.map((h: string) => (
                    <span key={h} style={{ background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.3)', color: '#c4b5fd', padding: '4px 10px', borderRadius: 20, fontSize: 12 }}>{h}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                <button style={{ ...btn('primary'), padding: 16, textAlign: 'center' }} onClick={() => {
                  const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a'); a.href = url; a.download = 'creatorbrain-project.json'; a.click();
                }}>⬇️ Download Project</button>
                <button style={{ ...btn('ghost'), padding: 16, textAlign: 'center' }} onClick={() => navigator.clipboard.writeText(editedScript)}>📋 Copy Script</button>
              </div>

              <p style={{ fontSize: 12, fontWeight: 700, color: muted, marginBottom: 10 }}>PUBLISH TO</p>
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { name: 'YouTube', icon: '▶️' },
                  { name: 'TikTok', icon: '📱' },
                  { name: 'Instagram', icon: '📸' },
                ].map(p => (
                  <div key={p.name} style={{ ...card(), flex: 1, textAlign: 'center', opacity: .6 }}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{p.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 10, color: muted, marginTop: 2 }}>Connect in Settings</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button style={btn('ghost')} onClick={() => { setStep('template'); setResult(null); setTopic(''); }}>← New Content</button>
            <button style={{ ...btn('ghost'), marginLeft: 'auto' }} onClick={() => setStep('topic')}>🔄 Regenerate</button>
          </div>
        </div>
      )}
    </div>
  );
}
