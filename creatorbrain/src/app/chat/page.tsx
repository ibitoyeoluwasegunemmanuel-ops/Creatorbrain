"use client";
import { useChat } from 'ai/react';
import { useState } from 'react';

const MODES = [
  { id: 'chat', icon: '💬', label: 'Chat', desc: 'General AI assistant' },
  { id: 'creator', icon: '🎬', label: 'Creator', desc: 'Scripts & viral content' },
  { id: 'builder', icon: '🚀', label: 'Builder', desc: 'Startup & tech advice' },
];

export default function ChatPage() {
  const [mode, setMode] = useState('chat');
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
    body: { mode },
  });

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#09090f', color: '#eeeef8', fontFamily: 'system-ui, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: '#0f0f1a', borderRight: '1px solid #ffffff15', display: 'flex', flexDirection: 'column', padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🧠</div>
          <span style={{ fontWeight: 700, fontSize: 14 }}>CreatorBrain</span>
        </div>
        <p style={{ fontSize: 10, color: '#44445a', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>AI Mode</p>
        {MODES.map(m => (
          <button key={m.id} onClick={() => setMode(m.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, border: mode === m.id ? '1px solid rgba(139,92,246,.4)' : '1px solid transparent', background: mode === m.id ? 'rgba(139,92,246,.15)' : 'transparent', color: mode === m.id ? '#c4b5fd' : '#8888aa', cursor: 'pointer', marginBottom: 4, textAlign: 'left', width: '100%' }}>
            <span style={{ fontSize: 16 }}>{m.icon}</span>
            <div><div style={{ fontSize: 12, fontWeight: 600 }}>{m.label}</div><div style={{ fontSize: 10, opacity: .6 }}>{m.desc}</div></div>
          </button>
        ))}
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {messages.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', gap: 12 }}>
              <div style={{ fontSize: 56 }}>🧠</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>CreatorBrain is ready</h2>
              <p style={{ color: '#8888aa', fontSize: 14, maxWidth: 400 }}>Switch modes on the left. Ask anything — scripts, ideas, tech advice, business strategy.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
                {['What should I create today?', 'Write a viral YouTube script', 'Help me build a SaaS idea'].map(p => (
                  <button key={p} onClick={() => { const e = { preventDefault: () => {} } as any; handleInputChange({ target: { value: p } } as any); setTimeout(() => handleSubmit(e, { body: { mode } }), 100); }}
                    style={{ background: '#14141f', border: '1px solid #ffffff15', borderRadius: 20, padding: '8px 16px', fontSize: 12, color: '#8888aa', cursor: 'pointer' }}>{p}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map(msg => (
            <div key={msg.id} style={{ display: 'flex', gap: 12, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, background: msg.role === 'user' ? '#1a1a2e' : 'linear-gradient(135deg,#7c3aed,#22d3ee)' }}>
                {msg.role === 'user' ? '👤' : '🧠'}
              </div>
              <div style={{ maxWidth: 600, background: msg.role === 'user' ? 'rgba(124,58,237,.15)' : '#14141f', border: `1px solid ${msg.role === 'user' ? 'rgba(124,58,237,.3)' : '#ffffff10'}`, borderRadius: 14, padding: '12px 16px', fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🧠</div>
              <div style={{ background: '#14141f', border: '1px solid #ffffff10', borderRadius: 14, padding: '12px 16px', display: 'flex', gap: 6, alignItems: 'center' }}>
                {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#7c3aed', display: 'block', animation: 'bounce 0.8s infinite', animationDelay: `${i*0.15}s` }}/>)}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} style={{ padding: '16px 24px', borderTop: '1px solid #ffffff10', background: '#0f0f1a', display: 'flex', gap: 10 }}>
          <input value={input} onChange={handleInputChange} placeholder={`Ask your ${mode} brain anything...`}
            style={{ flex: 1, background: '#14141f', border: '1px solid #ffffff15', borderRadius: 12, padding: '12px 16px', color: '#eeeef8', fontSize: 14, outline: 'none' }}/>
          <button type="submit" disabled={isLoading || !input.trim()}
            style={{ background: '#7c3aed', border: 'none', borderRadius: 12, padding: '12px 20px', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600, opacity: isLoading ? .5 : 1 }}>Send ↑</button>
        </form>
      </div>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)} }`}</style>
    </div>
  );
}
