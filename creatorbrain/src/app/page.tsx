'use client';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import CreateVideoFlow from '@/components/flows/CreateVideoFlow';
import { ImageFlow, ScriptFlow } from '@/components/flows/ImageFlow';
import { Analytics, Library, SocialConnect, ViralIdeas, Settings, Onboarding } from '@/components/pages';

type ActiveFlow = null | 'home' | 'video' | 'image' | 'script' | 'chat'
  | 'viral' | 'library' | 'saved' | 'social' | 'analytics' | 'settings';

interface Message { id: string; role: 'user' | 'assistant'; content: string; }

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeFlow, setActiveFlow] = useState<ActiveFlow>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
    // Show onboarding for first-time users
    if (!localStorage.getItem('cb_preferences')) setShowOnboarding(true);
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 180) + 'px';
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText || input).trim();
    if (!text || loading) return;
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setActiveFlow('chat');
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })), mode: 'chat' }),
      });
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      const aiId = crypto.randomUUID();
      setMessages(prev => [...prev, { id: aiId, role: 'assistant', content: '' }]);
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          for (const line of chunk.split('\n')) {
            if (line.startsWith('0:')) {
              try { const t = JSON.parse(line.slice(2)); setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: m.content + t } : m)); } catch {}
            }
          }
        }
      }
    } catch { setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'assistant', content: 'Something went wrong. Please try again.' }]); }
    setLoading(false);
  };

  const handleKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const nav = (f: string) => setActiveFlow(f as ActiveFlow);
  const S = styles;

  const shell = (children: React.ReactNode) => (
    <div style={S.shell}>
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} onNavigate={nav} active={activeFlow || ''} />
      {children}
    </div>
  );

  if (activeFlow === 'video') return shell(<CreateVideoFlow onBack={() => setActiveFlow(null)} />);
  if (activeFlow === 'image') return shell(<ImageFlow onBack={() => setActiveFlow(null)} />);
  if (activeFlow === 'script') return shell(<ScriptFlow onBack={() => setActiveFlow(null)} />);
  if (activeFlow === 'analytics') return shell(<Analytics />);
  if (activeFlow === 'library' || activeFlow === 'saved') return shell(<Library onCreateNew={() => setActiveFlow('video')} />);
  if (activeFlow === 'social') return shell(<SocialConnect />);
  if (activeFlow === 'viral') return shell(<ViralIdeas />);
  if (activeFlow === 'settings') return shell(<Settings />);

  return (
    <div style={S.shell}>
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} onNavigate={nav} active={activeFlow || ''} />

      <main style={S.main}>
        {/* CHAT VIEW */}
        {activeFlow === 'chat' && messages.length > 0 ? (
          <div style={S.chatShell}>
            <div style={S.chatMessages}>
              {messages.map(msg => (
                <div key={msg.id} style={{ ...S.msgRow, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  {msg.role === 'assistant' && <div style={S.aiAvatar}>🧠</div>}
                  <div style={msg.role === 'user' ? S.userBubble : S.aiBubble}>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{msg.content}</div>
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ ...S.msgRow, justifyContent: 'flex-start' }}>
                  <div style={S.aiAvatar}>🧠</div>
                  <div style={S.aiBubble}>
                    <span style={S.dot} /><span style={{ ...S.dot, animationDelay: '.15s' }} /><span style={{ ...S.dot, animationDelay: '.3s' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div style={S.inputDock}>
              <div style={S.inputWrap}>
                <textarea ref={textareaRef} value={input} onChange={e => { setInput(e.target.value); autoResize(); }} onKeyDown={handleKey}
                  placeholder="Ask CreatorBrain anything..." rows={1} style={S.textarea} />
                <button style={{ ...S.sendBtn, opacity: (!input.trim() || loading) ? .4 : 1 }} disabled={!input.trim() || loading} onClick={() => sendMessage()}>↑</button>
              </div>
              <p style={S.hint}>Shift+Enter for new line</p>
            </div>
          </div>
        ) : (
          /* ── HOME SCREEN ── */
          <div style={S.homeShell}>
            <div style={S.homeCenter}>
              <div style={S.greetingRow}>
                <div style={S.brainIcon}>🧠</div>
                <h1 style={S.greeting}>{greeting}</h1>
              </div>
              <h2 style={S.headline}>What can I help you with?</h2>
              <p style={S.subheadline}>Create faceless content, generate scripts, build videos — all in one place.</p>

              <div style={S.actionGrid}>
                {[
                  { icon: '🎬', label: 'Create Video', desc: 'Full AI video pipeline', color: '#4c1d95', border: 'rgba(139,92,246,.4)', flow: 'video' },
                  { icon: '🖼️', label: 'Create Image', desc: 'AI scene generation', color: '#0c2a3d', border: 'rgba(34,211,238,.4)', flow: 'image' },
                  { icon: '📝', label: 'Generate Script', desc: 'Viral content scripts', color: '#0c2a1a', border: 'rgba(74,222,128,.4)', flow: 'script' },
                  { icon: '💬', label: 'Ask AI', desc: 'Chat with your brain', color: '#1c1a0c', border: 'rgba(251,191,36,.4)', flow: 'chat' },
                ].map(a => (
                  <button key={a.flow} style={{ ...S.actionCard, background: a.color, borderColor: a.border }} onClick={() => nav(a.flow)}>
                    <span style={S.actionIcon}>{a.icon}</span>
                    <span style={S.actionLabel}>{a.label}</span>
                    <span style={S.actionDesc}>{a.desc}</span>
                  </button>
                ))}
              </div>

              <div style={S.suggestRow}>
                {['🔥 What should I create today?', '💰 Best niches for faceless YouTube', '🤖 How to use AI for passive income', '📈 Viral video ideas for Nigeria'].map(p => (
                  <button key={p} style={S.suggestChip} onClick={() => sendMessage(p.slice(3).trim())}>{p}</button>
                ))}
              </div>

              <div style={S.homeInputWrap}>
                <textarea ref={textareaRef} value={input} onChange={e => { setInput(e.target.value); autoResize(); }}
                  onKeyDown={handleKey} placeholder="Ask CreatorBrain anything... or describe what you want to create" rows={2} style={S.homeTextarea} />
                <button style={{ ...S.homeSendBtn, opacity: (!input.trim() || loading) ? .4 : 1 }} disabled={!input.trim() || loading} onClick={() => sendMessage()}>↑</button>
              </div>
              <p style={{ ...S.hint, textAlign: 'center' }}>Press Enter to send · Shift+Enter for new line</p>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        textarea::-webkit-scrollbar{width:4px} textarea::-webkit-scrollbar-thumb{background:#2a2a3a;border-radius:2px}
        *{box-sizing:border-box}
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  shell: { display: 'flex', minHeight: '100vh', background: '#09090f', color: '#eeeef8', fontFamily: 'system-ui,-apple-system,sans-serif' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' },
  homeShell: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '100vh' },
  homeCenter: { width: '100%', maxWidth: 720, display: 'flex', flexDirection: 'column', alignItems: 'center' },
  greetingRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 },
  brainIcon: { fontSize: 36 },
  greeting: { fontSize: 15, color: '#8888aa', fontWeight: 400, margin: 0 },
  headline: { fontSize: 36, fontWeight: 800, letterSpacing: -1, margin: '0 0 10px', textAlign: 'center', color: '#eeeef8' },
  subheadline: { fontSize: 15, color: '#6666aa', margin: '0 0 36px', textAlign: 'center' },
  actionGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, width: '100%', marginBottom: 28 },
  actionCard: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, padding: '16px 16px 14px', borderRadius: 12, border: '1.5px solid', cursor: 'pointer', transition: 'all .15s', textAlign: 'left' },
  actionIcon: { fontSize: 24, marginBottom: 4 },
  actionLabel: { fontSize: 13, fontWeight: 700, color: '#eeeef8' },
  actionDesc: { fontSize: 11, color: '#8888aa' },
  suggestRow: { display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 28, width: '100%' },
  suggestChip: { background: '#0f0f1a', border: '1px solid #ffffff12', borderRadius: 20, padding: '7px 14px', fontSize: 12, color: '#8888aa', cursor: 'pointer', transition: 'all .15s' },
  homeInputWrap: { width: '100%', position: 'relative', background: '#0f0f1a', border: '1.5px solid #ffffff18', borderRadius: 14, padding: '14px 56px 14px 16px', display: 'flex', alignItems: 'flex-end' },
  homeTextarea: { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#eeeef8', fontSize: 15, resize: 'none', lineHeight: 1.6, maxHeight: 180, fontFamily: 'inherit' },
  homeSendBtn: { position: 'absolute', right: 12, bottom: 12, width: 36, height: 36, borderRadius: 9, background: '#7c3aed', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  chatShell: { flex: 1, display: 'flex', flexDirection: 'column', height: '100vh' },
  chatMessages: { flex: 1, overflowY: 'auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 800, margin: '0 auto', width: '100%' },
  msgRow: { display: 'flex', gap: 12, alignItems: 'flex-start', animation: 'fadeIn .2s ease' },
  aiAvatar: { width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 },
  userBubble: { background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.25)', borderRadius: '14px 14px 4px 14px', padding: '12px 16px', maxWidth: 560, fontSize: 14, color: '#eeeef8' },
  aiBubble: { background: '#14141f', border: '1px solid #ffffff10', borderRadius: '4px 14px 14px 14px', padding: '12px 16px', maxWidth: 600, fontSize: 14, color: '#d4d4e8', display: 'flex', gap: 5, alignItems: 'center' },
  dot: { width: 7, height: 7, borderRadius: '50%', background: '#7c3aed', display: 'inline-block', animation: 'bounce .8s infinite' },
  inputDock: { padding: '12px 24px 20px', borderTop: '1px solid #ffffff08', background: '#09090f' },
  inputWrap: { maxWidth: 800, margin: '0 auto', background: '#0f0f1a', border: '1.5px solid #ffffff15', borderRadius: 14, padding: '12px 52px 12px 16px', position: 'relative', display: 'flex', alignItems: 'flex-end' },
  textarea: { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#eeeef8', fontSize: 14, resize: 'none', lineHeight: 1.6, maxHeight: 180, fontFamily: 'inherit' },
  sendBtn: { position: 'absolute', right: 10, bottom: 10, width: 34, height: 34, borderRadius: 8, background: '#7c3aed', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 15, fontWeight: 700 },
  hint: { fontSize: 11, color: '#44445a', marginTop: 6, textAlign: 'center' as const },
};
