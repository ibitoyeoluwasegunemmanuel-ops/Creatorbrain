'use client';
import { useState, useEffect } from 'react';
import { CONTENT_TYPES, CHARACTER_STYLES, VIDEO_STYLES, VOICE_STYLES } from '@/lib/templates';
import { getCoins, spendCoins } from '@/lib/coins';
import { supabase } from '@/lib/supabase';

interface Props { onBack: () => void; }

const VIDEO_LENGTHS = [
  { id: 'short', label: 'Short', sub: '30–60 sec', icon: '⚡', coins: 2 },
  { id: 'medium', label: 'Medium', sub: '2–10 mins', icon: '🎯', coins: 5 },
  { id: 'long', label: 'Long', sub: '10–30 mins', icon: '🎬', coins: 10 },
  { id: 'extended', label: 'Extended', sub: '30–60 mins', icon: '🎥', coins: 20 },
];

const MULTI_CHAR_PRESETS = [
  { id: 'single', label: 'Single Voice', desc: 'One narrator', icon: '🎙️' },
  { id: 'duo_mf', label: 'Male + Female', desc: 'Two characters', icon: '👫' },
  { id: 'duo_mm', label: 'Two Males', desc: 'Debate / dialogue', icon: '👬' },
  { id: 'duo_ff', label: 'Two Females', desc: 'Story / drama', icon: '👭' },
  { id: 'ensemble', label: 'Ensemble', desc: '3+ characters', icon: '👥' },
];

// Smart mix suggestions based on content type combinations
const STYLE_MIX_MAP: Record<string, { style: string; viral: number; desc: string }> = {
  'motivational+emotional_story': { style: 'Emotional Storytelling', viral: 94, desc: 'Personal journey with motivational arc — highest shareability' },
  'motivational+wealth_hustle': { style: 'Hustle Motivation', viral: 91, desc: 'Money mindset meets action — drives clicks and saves' },
  'dark_reality+emotional_story': { style: 'Raw Truth Narrative', viral: 88, desc: 'Hard truths told with emotional depth — high retention' },
  'wealth_hustle+ai_tech': { style: 'Future Wealth Tech', viral: 86, desc: 'AI + Money content — trending combo for Nigeria market' },
  'spiritual+motivational': { style: 'Faith & Purpose', viral: 83, desc: 'Combine belief with action — deeply resonates' },
  'relationship+emotional_story': { style: 'Deep Drama', viral: 89, desc: 'Love + pain stories — viral on TikTok and Instagram' },
};

function getStyleMix(types: string[]) {
  if (types.length < 2) return null;
  const sorted = [...types].sort().join('+');
  for (const key of Object.keys(STYLE_MIX_MAP)) {
    const keyParts = key.split('+').sort().join('+');
    if (sorted.includes(keyParts) || keyParts.includes(sorted)) return STYLE_MIX_MAP[key];
  }
  return { style: 'Custom Blend', viral: 80, desc: 'Unique combination — AI will merge styles intelligently' };
}

type Step = 'setup' | 'topic' | 'generating' | 'result';

// Reusable multi-select with custom add
function MultiSelect({ items, selected, onToggle, onAddCustom, columns = 4 }: {
  items: { id: string; label: string; icon: string; desc?: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  onAddCustom: (label: string) => void;
  columns?: number;
}) {
  const [showInput, setShowInput] = useState(false);
  const [customVal, setCustomVal] = useState('');
  const bg3 = '#14141f', border = '#ffffff12', purple = '#7c3aed', muted = '#8888aa';

  const addCustom = () => {
    if (!customVal.trim()) return;
    onAddCustom(customVal.trim());
    setCustomVal('');
    setShowInput(false);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns},1fr)`, gap: 8 }}>
        {items.map(t => {
          const sel = selected.includes(t.id);
          return (
            <div key={t.id} onClick={() => onToggle(t.id)} style={{
              background: sel ? 'rgba(124,58,237,.15)' : bg3,
              border: `1.5px solid ${sel ? 'rgba(124,58,237,.5)' : border}`,
              borderRadius: 10, padding: '12px 14px', cursor: 'pointer',
              transition: 'all .15s', position: 'relative',
            }}>
              {sel && <div style={{ position: 'absolute', top: 6, right: 6, width: 16, height: 16, borderRadius: '50%', background: purple, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: '#fff', fontWeight: 700 }}>✓</div>}
              <div style={{ fontSize: 20, marginBottom: 4 }}>{t.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: sel ? '#c4b5fd' : '#eeeef8' }}>{t.label}</div>
              {t.desc && <div style={{ fontSize: 10, color: muted, marginTop: 2 }}>{t.desc}</div>}
            </div>
          );
        })}

        {/* Add custom button */}
        <div onClick={() => setShowInput(true)} style={{
          background: 'transparent', border: `1.5px dashed ${border}`, borderRadius: 10,
          padding: '12px 14px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 4, opacity: .7, transition: 'opacity .15s',
        }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '.7')}>
          <div style={{ fontSize: 20 }}>＋</div>
          <div style={{ fontSize: 11, color: muted, fontWeight: 600 }}>Add Custom</div>
        </div>
      </div>

      {showInput && (
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input autoFocus value={customVal} onChange={e => setCustomVal(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addCustom(); if (e.key === 'Escape') setShowInput(false); }}
            placeholder="Type custom option and press Enter..."
            style={{ flex: 1, background: bg3, border: `1px solid ${border}`, borderRadius: 8, padding: '9px 14px', color: '#eeeef8', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
          <button onClick={addCustom} style={{ background: purple, border: 'none', borderRadius: 8, padding: '9px 16px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Add</button>
          <button onClick={() => setShowInput(false)} style={{ background: 'transparent', border: `1px solid ${border}`, borderRadius: 8, padding: '9px 12px', color: muted, fontSize: 13, cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {selected.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          {selected.map(id => {
            const item = items.find(i => i.id === id);
            return (
              <span key={id} style={{ background: 'rgba(124,58,237,.12)', border: '1px solid rgba(124,58,237,.3)', color: '#c4b5fd', padding: '3px 10px', borderRadius: 20, fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}
                onClick={() => onToggle(id)}>
                {item?.icon || '✦'} {item?.label || id} <span style={{ opacity: .6 }}>✕</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CreateVideoFlow({ onBack }: Props) {
  const [step, setStep] = useState<Step>('setup');
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState<any>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'script'|'scenes'|'voice'|'export'>('script');
  const [editingScript, setEditingScript] = useState(false);
  const [editedScript, setEditedScript] = useState('');
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    async function fetchCoins() {
      const c = await getCoins();
      setCoins(c);
    }
    fetchCoins();
  }, []);

  // Multi-select state
  const [contentTypes, setContentTypes] = useState<string[]>(['motivational']);
  const [charStyles, setCharStyles] = useState<string[]>(['african_man']);
  const [multiChars, setMultiChars] = useState<string[]>(['single']);
  const [videoStyles, setVideoStyles] = useState<string[]>(['cinematic']);
  const [voiceStyles, setVoiceStyles] = useState<string[]>(['deep_motivational']);
  const [length, setLength] = useState('medium');

  // Dynamic custom options
  const [customContentTypes, setCustomContentTypes] = useState<{ id: string; label: string; icon: string; desc: string }[]>([]);
  const [customCharStyles, setCustomCharStyles] = useState<{ id: string; label: string; icon: string }[]>([]);
  const [customVideoStyles, setCustomVideoStyles] = useState<{ id: string; label: string; icon: string; desc: string }[]>([]);
  const [customVoiceStyles, setCustomVoiceStyles] = useState<{ id: string; label: string; icon: string }[]>([]);

  const toggle = (arr: string[], setArr: (a: string[]) => void) => (id: string) =>
    setArr(arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id]);

  const addToList = (setList: (fn: (prev: any[]) => any[]) => void, icon = '✦') => (label: string) => {
    const id = label.toLowerCase().replace(/\s+/g, '_');
    setList(prev => [...prev, { id, label, icon, desc: 'Custom' }]);
  };

  const selectedLength = VIDEO_LENGTHS.find(l => l.id === length)!;
  const totalCost = selectedLength.coins;
  const styleMix = getStyleMix(contentTypes);

  const template = {
    contentType: contentTypes.join(','),
    characterStyle: charStyles.join(','),
    videoStyle: videoStyles.join(','),
    voiceStyle: voiceStyles.join(','),
    length,
    multiChar: multiChars[0] || 'single',
  };

  async function generate() {
    if (!topic.trim() || coins < totalCost) return;
    setStep('generating');
    setProgress(0);
    setError('');
    const iv = setInterval(() => setProgress(p => Math.min(p + Math.random() * 12, 90)), 500);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ prompt: topic, template }),
      });
      const json = await res.json();
      clearInterval(iv);
      setProgress(100);
      if (json.success) {
        await spendCoins(totalCost);
        const newBalance = await getCoins();
        setCoins(newBalance);
        setResult(json.data);
        setEditedScript(json.data.script);
        setTimeout(() => setStep('result'), 400);
      } else { setError(json.error || 'Generation failed'); setStep('topic'); }
    } catch (e: any) { clearInterval(iv); setError(e.message); setStep('topic'); }
  }

  const bg = '#09090f', bg2 = '#0f0f1a', bg3 = '#14141f', border = '#ffffff12';
  const purple = '#7c3aed', text = '#eeeef8', muted = '#8888aa';
  const btn = (v: 'primary'|'ghost' = 'primary'): React.CSSProperties => ({ background: v === 'primary' ? purple : 'transparent', border: v === 'ghost' ? `1px solid ${border}` : 'none', borderRadius: 9, padding: '10px 20px', color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' });

  return (
    <div style={{ flex: 1, padding: '28px 32px', background: bg, color: text, fontFamily: 'system-ui,sans-serif', overflowY: 'auto', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button style={{ ...btn('ghost'), padding: '8px 14px' }} onClick={onBack}>← Back</button>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>🎬 Create Video</h1>
          <p style={{ color: muted, fontSize: 12, margin: '2px 0 0' }}>
            {step === 'setup' ? 'Configure your template — multi-select any combination' : step === 'topic' ? 'Enter your topic' : step === 'generating' ? 'AI is working...' : 'Your content is ready'}
          </p>
        </div>
        <div style={{ marginLeft: 'auto', background: bg2, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 14px', fontSize: 12, color: muted }}>
          🪙 <span style={{ color: '#fbbf24', fontWeight: 700 }}>{coins}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: bg2, borderRadius: 2, marginBottom: 28 }}>
        <div style={{ height: '100%', background: `linear-gradient(90deg,${purple},#22d3ee)`, borderRadius: 2, width: step === 'setup' ? '33%' : step === 'topic' ? '66%' : '100%', transition: 'width .4s' }} />
      </div>

      {error && <div style={{ background: '#3f1515', border: '1px solid #7f2020', borderRadius: 8, padding: '10px 16px', fontSize: 13, color: '#fca5a5', marginBottom: 20 }}>⚠️ {error}</div>}

      {/* ─── STEP 1: SETUP ─── */}
      {step === 'setup' && (
        <div style={{ maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 26 }}>

          <Section label="Content Type" hint="Select multiple to merge styles">
            <MultiSelect
              items={[...CONTENT_TYPES, ...customContentTypes]}
              selected={contentTypes}
              onToggle={toggle(contentTypes, setContentTypes)}
              onAddCustom={label => { addToList(setCustomContentTypes as any, '🎯')(label); setContentTypes(p => [...p, label.toLowerCase().replace(/\s+/g,'_')]); }}
              columns={4}
            />
          </Section>

          {/* Smart Style Mix Panel */}
          {contentTypes.length >= 2 && styleMix && (
            <div style={{ background: 'linear-gradient(135deg,rgba(124,58,237,.1),rgba(34,211,238,.05))', border: '1px solid rgba(124,58,237,.3)', borderRadius: 12, padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 14 }}>🧠</span>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#c4b5fd' }}>Suggested Style Mix: {styleMix.style}</div>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ height: 6, width: 60, background: '#1e1e30', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${styleMix.viral}%`, background: 'linear-gradient(90deg,#7c3aed,#22d3ee)', borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#22d3ee' }}>{styleMix.viral}% viral</span>
                </div>
              </div>
              <p style={{ fontSize: 12, color: '#9090b8', margin: 0 }}>{styleMix.desc}</p>
            </div>
          )}

          <Section label="Character Style" hint="Select multiple characters">
            <MultiSelect
              items={[...CHARACTER_STYLES.map(c => ({ ...c, desc: '' })), ...customCharStyles]}
              selected={charStyles}
              onToggle={toggle(charStyles, setCharStyles)}
              onAddCustom={label => { addToList(setCustomCharStyles as any, '🧑')(label); setCharStyles(p => [...p, label.toLowerCase().replace(/\s+/g,'_')]); }}
              columns={4}
            />
          </Section>

          <Section label="Multi-Character Setup" hint="How characters interact">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {MULTI_CHAR_PRESETS.map(t => {
                const sel = multiChars.includes(t.id);
                return (
                  <div key={t.id} onClick={() => setMultiChars(sel ? multiChars.filter(x => x !== t.id) : [...multiChars, t.id])}
                    style={{ background: sel ? 'rgba(124,58,237,.15)' : bg3, border: `1.5px solid ${sel ? 'rgba(124,58,237,.5)' : border}`, borderRadius: 10, padding: '12px 16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 3, minWidth: 120, position: 'relative' }}>
                    {sel && <div style={{ position: 'absolute', top: 6, right: 6, width: 14, height: 14, borderRadius: '50%', background: purple, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, color: '#fff', fontWeight: 700 }}>✓</div>}
                    <span style={{ fontSize: 20 }}>{t.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: sel ? '#c4b5fd' : text }}>{t.label}</span>
                    <span style={{ fontSize: 10, color: muted }}>{t.desc}</span>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section label="Video Style" hint="Select multiple for merged visual style">
            <MultiSelect
              items={[...VIDEO_STYLES, ...customVideoStyles]}
              selected={videoStyles}
              onToggle={toggle(videoStyles, setVideoStyles)}
              onAddCustom={label => { addToList(setCustomVideoStyles as any, '🎬')(label); setVideoStyles(p => [...p, label.toLowerCase().replace(/\s+/g,'_')]); }}
              columns={4}
            />
          </Section>

          <Section label="Voice Style" hint="Select multiple to blend narration styles">
            <MultiSelect
              items={[...VOICE_STYLES.map(v => ({ ...v, desc: '' })), ...customVoiceStyles]}
              selected={voiceStyles}
              onToggle={toggle(voiceStyles, setVoiceStyles)}
              onAddCustom={label => { addToList(setCustomVoiceStyles as any, '🎤')(label); setVoiceStyles(p => [...p, label.toLowerCase().replace(/\s+/g,'_')]); }}
              columns={3}
            />
          </Section>

          <Section label="Video Length">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
              {VIDEO_LENGTHS.map(t => (
                <div key={t.id} style={{ background: length === t.id ? 'rgba(124,58,237,.15)' : bg3, border: `1.5px solid ${length === t.id ? 'rgba(124,58,237,.5)' : border}`, borderRadius: 10, padding: '12px 14px', cursor: 'pointer', textAlign: 'center', transition: 'all .15s' }} onClick={() => setLength(t.id)}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{t.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{t.label}</div>
                  <div style={{ fontSize: 10, color: muted, marginBottom: 4 }}>{t.sub}</div>
                  <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>{t.coins} coins</div>
                </div>
              ))}
            </div>
          </Section>

          <button style={{ ...btn('primary'), alignSelf: 'flex-end', padding: '12px 32px', fontSize: 14 }} onClick={() => setStep('topic')}>
            Continue → Enter Topic
          </button>
        </div>
      )}

      {/* ─── STEP 2: TOPIC ─── */}
      {step === 'topic' && (
        <div style={{ maxWidth: 620 }}>
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 28 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: '0 0 6px' }}>What is your video about?</h2>
            <p style={{ color: muted, fontSize: 13, margin: '0 0 20px' }}>Be specific for better AI output.</p>
            <textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. How a broke Nigerian used AI to make ₦1M in 60 days..." rows={5}
              style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 10, padding: '14px 16px', color: text, fontSize: 14, resize: 'vertical', outline: 'none', boxSizing: 'border-box', lineHeight: 1.6, fontFamily: 'inherit' }} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0 20px' }}>
              {['How I made ₦1M with AI in 90 days', 'The dark truth about working 9-5', 'Why most people stay broke', 'A love story that changed everything'].map(s => (
                <button key={s} onClick={() => setTopic(s)} style={{ background: bg3, border: `1px solid ${border}`, borderRadius: 20, padding: '5px 12px', fontSize: 11, color: muted, cursor: 'pointer' }}>{s}</button>
              ))}
            </div>

            {/* Selection summary */}
            <div style={{ background: bg3, borderRadius: 10, padding: 14, marginBottom: 20, fontSize: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {contentTypes.map(c => <span key={c} style={{ background: 'rgba(124,58,237,.12)', color: '#c4b5fd', padding: '2px 8px', borderRadius: 20 }}>{c.replace(/_/g,' ')}</span>)}
              </div>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8 }}>
                <span style={{ color: muted }}>👁️ {videoStyles.join(', ')}</span>
                <span style={{ color: muted }}>🎙️ {voiceStyles.join(', ')}</span>
                <span style={{ color: '#fbbf24', fontWeight: 700 }}>🪙 {totalCost} coins</span>
              </div>
              {styleMix && contentTypes.length >= 2 && (
                <div style={{ marginTop: 8, color: '#22d3ee', fontSize: 11 }}>🧠 AI Mix: {styleMix.style} · {styleMix.viral}% viral potential</div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button style={btn('ghost')} onClick={() => setStep('setup')}>← Back</button>
              <button style={{ ...btn('primary'), flex: 1 }} onClick={generate} disabled={!topic.trim() || coins < totalCost}>
                🚀 Generate ({totalCost} coins)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── STEP 3: GENERATING ─── */}
      {step === 'generating' && (
        <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🧠</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Creating your video...</h2>
          <p style={{ color: muted, fontSize: 13, marginBottom: 28 }}>Script → Scenes → Image prompts → Voice config</p>
          <div style={{ height: 6, background: bg2, borderRadius: 3, marginBottom: 8, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: `linear-gradient(90deg,${purple},#22d3ee)`, borderRadius: 3, width: `${progress}%`, transition: 'width .5s' }} />
          </div>
          <p style={{ color: muted, fontSize: 12 }}>{Math.floor(progress)}%</p>
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['📝 Writing script', 20], ['🎭 Breaking into scenes', 50], ['🎨 Generating image prompts', 70], ['🎙️ Preparing voice config', 85]].map(([l, p]) => (
              <div key={l as string} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: progress > (p as number) ? '#4ade80' : muted }}>
                <span>{progress > (p as number) ? '✅' : '⏳'}</span> {l}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── STEP 4: RESULT ─── */}
      {step === 'result' && result && (
        <div style={{ maxWidth: 860 }}>
          <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 20, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>{result.title}</h2>
              <p style={{ color: muted, fontSize: 12, margin: '4px 0 0' }}>🎣 "{result.hook}"</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Score label="Hook" value={result.hookScore} color="#4ade80" />
              <Score label="Viral" value={result.viralScore} color="#a78bfa" />
            </div>
          </div>
          <Tabs active={activeTab} onChange={setActiveTab} />
          {activeTab === 'script' && <ScriptTab script={editedScript} editing={editingScript} setEditing={setEditingScript} setScript={setEditedScript} bg2={bg2} bg3={bg3} border={border} text={text} muted={muted} btn={btn} />}
          {activeTab === 'scenes' && <ScenesTab scenes={result.scenes} bg2={bg2} border={border} muted={muted} btn={btn} />}
          {activeTab === 'voice' && <VoiceTab bg2={bg2} bg3={bg3} border={border} muted={muted} btn={btn} template={template} />}
          {activeTab === 'export' && <ExportTab result={result} bg2={bg2} bg3={bg3} border={border} muted={muted} btn={btn} script={editedScript} />}
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button style={btn('ghost')} onClick={() => { setStep('setup'); setResult(null); setTopic(''); }}>← New Video</button>
            <button style={{ ...btn('ghost'), marginLeft: 'auto' }} onClick={() => setStep('topic')}>🔄 Regenerate</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#44445a', letterSpacing: 1, textTransform: 'uppercase', margin: 0 }}>{label}</p>
        {hint && <span style={{ fontSize: 10, color: '#505070', background: '#ffffff08', padding: '2px 8px', borderRadius: 20 }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Score({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ textAlign: 'center', background: '#14141f', borderRadius: 8, padding: '8px 16px' }}>
      <div style={{ fontSize: 18, fontWeight: 800, color }}>{value}%</div>
      <div style={{ fontSize: 10, color: '#8888aa' }}>{label} Score</div>
    </div>
  );
}

function Tabs({ active, onChange }: { active: string; onChange: (t: any) => void }) {
  const tabs = [['script','📝 Script'],['scenes','🎭 Scenes'],['voice','🎙️ Voice'],['export','📤 Export']];
  return (
    <div style={{ display: 'flex', gap: 4, background: '#0f0f1a', border: '1px solid #ffffff12', borderRadius: 10, padding: 4, marginBottom: 16 }}>
      {tabs.map(([id, label]) => (
        <button key={id} onClick={() => onChange(id)} style={{ flex: 1, padding: 8, borderRadius: 7, border: 'none', background: active === id ? '#14141f' : 'transparent', color: active === id ? '#eeeef8' : '#8888aa', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>{label}</button>
      ))}
    </div>
  );
}

function ScriptTab({ script, editing, setEditing, setScript, bg2, bg3, border, text, muted, btn }: any) {
  return (
    <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Full Script</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={btn('ghost')} onClick={() => setEditing(!editing)}>{editing ? '💾 Save' : '✏️ Edit'}</button>
          <button style={btn('ghost')} onClick={() => navigator.clipboard.writeText(script)}>📋 Copy</button>
        </div>
      </div>
      {editing
        ? <textarea value={script} onChange={e => setScript(e.target.value)} rows={14} style={{ width: '100%', background: bg3, border: `1px solid ${border}`, borderRadius: 8, padding: 16, color: text, fontSize: 13, lineHeight: 1.8, resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
        : <div style={{ background: bg3, borderRadius: 8, padding: 16, fontSize: 13, lineHeight: 1.9, whiteSpace: 'pre-wrap', color: '#d4d4e8' }}>{script}</div>
      }
    </div>
  );
}

function ScenesTab({ scenes, bg2, border, muted, btn }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {scenes?.map((s: any, i: number) => (
        <div key={i} style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 12, overflow: 'hidden', display: 'flex' }}>
          <div style={{ width: 90, background: 'linear-gradient(135deg,#1a0533,#0d1b2a)', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <div style={{ fontSize: 22 }}>🖼️</div>
            <div style={{ fontSize: 10, color: muted }}>Scene {s.id}</div>
            <div style={{ fontSize: 9, color: '#44445a' }}>{s.duration}</div>
          </div>
          <div style={{ padding: 14, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{s.title}</span>
              <span style={{ fontSize: 10, color: '#a78bfa', background: 'rgba(124,58,237,.15)', padding: '2px 8px', borderRadius: 20 }}>{s.mood}</span>
            </div>
            <p style={{ fontSize: 12, color: '#d4d4e8', marginBottom: 6, lineHeight: 1.5 }}>🎤 {s.narration}</p>
            <p style={{ fontSize: 11, color: muted, lineHeight: 1.4 }}>🎨 {s.visual}</p>
          </div>
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>
            <button style={{ ...btn('ghost'), fontSize: 11, padding: '5px 10px' }}>🔄 Redo</button>
            <button style={{ ...btn('ghost'), fontSize: 11, padding: '5px 10px' }}>🖼️ Image</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function VoiceTab({ bg2, bg3, border, muted, btn, template }: any) {
  const [mode, setMode] = useState<'ai'|'upload'|'record'>('ai');
  const [file, setFile] = useState<File | null>(null);
  return (
    <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
      <h3 style={{ margin: '0 0 18px', fontSize: 14, fontWeight: 700 }}>🎙️ Voiceover Setup</h3>
      <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
        {[['ai','🤖 AI Voice','ElevenLabs'],['upload','📁 Upload','Your audio'],['record','🎤 Record','Microphone']].map(([id,l,d]) => (
          <div key={id} style={{ flex: 1, background: mode === id ? 'rgba(124,58,237,.15)' : bg3, border: `1.5px solid ${mode === id ? 'rgba(124,58,237,.5)' : border}`, borderRadius: 10, padding: '12px 14px', cursor: 'pointer', textAlign: 'center' }} onClick={() => setMode(id as any)}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{l}</div>
            <div style={{ fontSize: 10, color: muted }}>{d}</div>
          </div>
        ))}
      </div>
      {mode === 'ai' && <div style={{ background: '#0c1a10', border: '1px solid #16532d', borderRadius: 8, padding: 12, fontSize: 12, color: '#86efac' }}>💡 Connect ElevenLabs API key in Settings to activate. Selected: <strong>{template.voiceStyle.replace(/_/g,' ')}</strong></div>}
      {mode === 'upload' && (
        <div style={{ border: `2px dashed ${border}`, borderRadius: 10, padding: 28, textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📁</div>
          <p style={{ color: muted, fontSize: 13, marginBottom: 12 }}>Upload MP3, WAV, or M4A</p>
          <input type="file" accept="audio/*" id="vup" style={{ display: 'none' }} onChange={e => setFile(e.target.files?.[0] || null)} />
          <label htmlFor="vup" style={{ ...btn('ghost'), display: 'inline-block', cursor: 'pointer' }}>Choose File</label>
          {file && <p style={{ marginTop: 8, color: '#4ade80', fontSize: 12 }}>✅ {file.name}</p>}
        </div>
      )}
      {mode === 'record' && (
        <div style={{ textAlign: 'center', padding: 28 }}>
          <div style={{ fontSize: 44, marginBottom: 10 }}>🎤</div>
          <p style={{ color: muted, fontSize: 13, marginBottom: 18 }}>Record directly in browser</p>
          <button style={{ ...btn('primary'), padding: '10px 24px' }}>⏺ Start Recording</button>
          <p style={{ fontSize: 11, color: '#44445a', marginTop: 10 }}>Coming soon</p>
        </div>
      )}
    </div>
  );
}

function ExportTab({ result, bg2, bg3, border, muted, btn, script }: any) {
  return (
    <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 14, padding: 24 }}>
      <h3 style={{ margin: '0 0 18px', fontSize: 14, fontWeight: 700 }}>📤 Export & Publish</h3>
      <p style={{ fontSize: 11, fontWeight: 700, color: muted, marginBottom: 6 }}>CAPTION</p>
      <div style={{ background: bg3, borderRadius: 8, padding: 12, fontSize: 13, color: '#d4d4e8', lineHeight: 1.6, marginBottom: 16 }}>{result.caption}</div>
      <p style={{ fontSize: 11, fontWeight: 700, color: muted, marginBottom: 8 }}>HASHTAGS</p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {result.hashtags?.map((h: string) => <span key={h} style={{ background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.3)', color: '#c4b5fd', padding: '4px 10px', borderRadius: 20, fontSize: 12 }}>{h}</span>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
        <button style={{ ...btn('primary'), padding: 14 }} onClick={() => { const b = new Blob([JSON.stringify(result,null,2)],{type:'application/json'}); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href=u; a.download='creatorbrain-project.json'; a.click(); }}>⬇️ Download Project</button>
        <button style={{ ...btn('ghost'), padding: 14 }} onClick={() => navigator.clipboard.writeText(script)}>📋 Copy Script</button>
      </div>
      <p style={{ fontSize: 11, fontWeight: 700, color: muted, marginBottom: 10 }}>PUBLISH TO</p>
      <div style={{ display: 'flex', gap: 10 }}>
        {[['▶️','YouTube'],['📱','TikTok'],['📸','Instagram']].map(([ic,name]) => (
          <div key={name} style={{ flex: 1, background: bg3, border: `1px solid ${border}`, borderRadius: 10, padding: 14, textAlign: 'center', opacity: .6 }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{ic}</div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{name}</div>
            <div style={{ fontSize: 10, color: muted, marginTop: 2 }}>Connect in Settings</div>
          </div>
        ))}
      </div>
    </div>
  );
}
