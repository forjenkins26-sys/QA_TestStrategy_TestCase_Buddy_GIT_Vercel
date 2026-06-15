import React, { useState, useEffect } from 'react';
import PlanTab from './components/PlanTab';
import StrategyTab from './components/StrategyTab';
import Settings from './components/Settings';

const LS_KEY = 'qabuddy_config';
const TABS = [
  { id: 'plan',     label: '📋 Test Plan' },
  { id: 'strategy', label: '🎯 Test Strategy' },
  { id: 'settings', label: '⚙️ Settings' }
];

const THEMES = {
  light: {
    bg: '#f4f6fa', header: '#ffffff', card: '#ffffff', text: '#1a1a2e',
    muted: '#888', accent: '#6c47ff', border: '#e5e7eb',
    tabActiveBg: 'rgba(108,71,255,0.09)', sectionBg: '#f8f9ff',
    badge: '#ede9ff', badgeText: '#6c47ff', tag: '#eef2ff', tagText: '#4f46e5',
    tableHead: '#f0eeff', errorBg: '#fff0f0', errorText: '#c62828', errorBorder: '#ffcdd2'
  },
  dark: {
    bg: '#0f1117', header: '#1a1d27', card: '#1e2130', text: '#e8eaf6',
    muted: '#6b7280', accent: '#a78bfa', border: '#2d3148',
    tabActiveBg: 'rgba(167,139,250,0.12)', sectionBg: '#181b2a',
    badge: '#2d2460', badgeText: '#a78bfa', tag: '#1e2540', tagText: '#818cf8',
    tableHead: '#1e2130', errorBg: '#2d1515', errorText: '#ef9a9a', errorBorder: '#6b2a2a'
  }
};

export default function App() {
  const [tab, setTab] = useState('plan');
  const [dark, setDark] = useState(() => {
    const s = localStorage.getItem('qabuddy_theme');
    return s ? s === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [config, setConfig] = useState({ jiraUrl: '', jiraEmail: '', jiraToken: '', groqKey: '' });
  const [savedMsg, setSavedMsg] = useState(false);

  const t = dark ? THEMES.dark : THEMES.light;

  useEffect(() => { localStorage.setItem('qabuddy_theme', dark ? 'dark' : 'light'); }, [dark]);

  useEffect(() => {
    const stored = localStorage.getItem(LS_KEY);
    if (stored) { try { setConfig(JSON.parse(stored)); return; } catch {} }
    fetch('/api/config').then(r => r.json()).then(cfg => {
      setConfig(prev => ({
        jiraUrl:   prev.jiraUrl   || cfg.jiraUrl,
        jiraEmail: prev.jiraEmail || cfg.jiraEmail,
        jiraToken: prev.jiraToken || '',
        groqKey:   prev.groqKey   || ''
      }));
    }).catch(() => {});
  }, []);

  function saveConfig() {
    localStorage.setItem(LS_KEY, JSON.stringify(config));
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  }

  function clearConfig() {
    localStorage.removeItem(LS_KEY);
    setConfig({ jiraUrl: '', jiraEmail: '', jiraToken: '', groqKey: '' });
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: t.bg, color: t.text, minHeight: '100vh', transition: 'all 0.3s' }}>
      {/* Header */}
      <header style={{ background: t.header, borderBottom: `1px solid ${t.border}`, padding: '0 32px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>🧪</span>
          <span style={{ fontSize: 20, fontWeight: 800, color: t.accent, letterSpacing: -0.5 }}>QA Buddy</span>
          <span style={{ fontSize: 12, color: t.muted, marginLeft: 4, fontWeight: 500 }}>Test Plan + Strategy Generator</span>
        </div>
        <nav style={{ display: 'flex', gap: 4 }}>
          {TABS.map(tb => (
            <button key={tb.id} onClick={() => setTab(tb.id)} style={{
              background: tab === tb.id ? t.tabActiveBg : 'transparent',
              color: tab === tb.id ? t.accent : t.muted,
              border: 'none', padding: '8px 16px', borderRadius: 8,
              fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s'
            }}>{tb.label}</button>
          ))}
        </nav>
        <button onClick={() => setDark(d => !d)} style={{
          background: t.card, border: `1px solid ${t.border}`, color: t.text,
          padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer'
        }}>{dark ? '☀️ Light' : '🌙 Dark'}</button>
      </header>

      {/* Body */}
      <main style={{ maxWidth: 920, margin: '0 auto', padding: '32px 24px' }}>
        {tab === 'plan'     && <PlanTab config={config} theme={t} />}
        {tab === 'strategy' && <StrategyTab config={config} theme={t} />}
        {tab === 'settings' && <Settings config={config} onChange={setConfig} onSave={saveConfig} onClear={clearConfig} saved={savedMsg} theme={t} />}
      </main>
    </div>
  );
}
