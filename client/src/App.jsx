import React, { useState, useEffect } from 'react';
import PlanTab from './components/PlanTab';
import StrategyTab from './components/StrategyTab';
import TestCasesTab from './components/TestCasesTab';
import Settings from './components/Settings';

const LS_KEY = 'qabuddy_config';

const THEMES = {
  dark: {
    bg: '#0d0f1a', header: '#13162a', card: '#1a1d2e', input: '#1a1d2e',
    text: '#e8eaf6', muted: '#7b80a0', accent: '#6c63ff', accentHover: '#5a52e0',
    border: '#252840', tabActive: '#6c63ff', tabActiveBg: '#6c63ff',
    sectionBg: '#13162a', badge: '#252840', badgeText: '#a0a8d0',
    tag: '#1e2240', tagText: '#8b8ff0', tableHead: '#13162a',
    success: '#00c896', successBg: '#0a2a1f', successBorder: '#00c89640',
    errorBg: '#2a0a0a', errorText: '#ff6b6b', errorBorder: '#ff3b3b40',
    btnText: '#ffffff', inputBorder: '#2d3058'
  },
  light: {
    bg: '#f0f2ff', header: '#ffffff', card: '#ffffff', input: '#f8f9ff',
    text: '#1a1a2e', muted: '#7b80a0', accent: '#6c63ff', accentHover: '#5a52e0',
    border: '#e0e4ff', tabActive: '#6c63ff', tabActiveBg: '#6c63ff',
    sectionBg: '#f8f9ff', badge: '#ede9ff', badgeText: '#6c63ff',
    tag: '#eef0ff', tagText: '#5a52e0', tableHead: '#f0f2ff',
    success: '#00a87a', successBg: '#e6fff8', successBorder: '#00c89640',
    errorBg: '#fff0f0', errorText: '#c62828', errorBorder: '#ffcdd2',
    btnText: '#ffffff', inputBorder: '#dde0ff'
  }
};

export default function App() {
  const [tab, setTab] = useState('plan');
  const [dark, setDark] = useState(() => {
    const s = localStorage.getItem('qabuddy_theme');
    return s ? s === 'dark' : true;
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
        jiraToken: '', groqKey: ''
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

  const TABS = [
    { id: 'plan',     icon: '📋', label: 'Test Plan Generator' },
    { id: 'strategy', icon: '🎯', label: 'Test Strategy Buddy' },
    { id: 'settings', icon: '⚙️', label: 'Settings' }
  ];

  const PLAN_TABS = [
    { id: 'plan',      icon: '📋', label: 'Test Plan Generator' },
    { id: 'strategy',  icon: '🎯', label: 'Test Strategy Buddy' },
    { id: 'testcases', icon: '✅', label: 'Test Case Generator' },
  ];

  const fields = [
    { key: 'jiraUrl',   label: 'Jira Base URL',  placeholder: 'https://yoursite.atlassian.net', type: 'text' },
    { key: 'jiraEmail', label: 'Jira Email',      placeholder: 'you@example.com', type: 'email' },
    { key: 'jiraToken', label: 'Jira API Token',  placeholder: 'ATATT…', type: 'password' },
    { key: 'groqKey',   label: 'GROQ API Key',    placeholder: 'gsk_…', type: 'password' },
  ];

  return (
    <div style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: t.bg, color: t.text, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ background: t.header, borderBottom: `1px solid ${t.border}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100, flexShrink: 0 }}>
        <span style={{ fontSize: 22, fontWeight: 800, background: 'linear-gradient(135deg, #6c63ff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          QA Buddy
        </span>
        {/* Center tabs */}
        <nav style={{ display: 'flex', gap: 4 }}>
          {PLAN_TABS.map(tb => (
            <button key={tb.id} onClick={() => setTab(tb.id)} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 20px', border: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: 13, borderRadius: 8,
              background: tab === tb.id ? t.tabActiveBg : 'transparent',
              color: tab === tb.id ? '#fff' : t.muted,
              boxShadow: tab === tb.id ? '0 4px 14px rgba(108,99,255,0.35)' : 'none'
            }}>
              <span>{tb.icon}</span>{tb.label}
            </button>
          ))}
        </nav>
        <button onClick={() => setDark(d => !d)} style={{
          background: dark ? '#252840' : '#ede9ff', border: `1px solid ${t.border}`,
          color: t.text, padding: '8px 18px', borderRadius: 20, fontSize: 13,
          fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
        }}>
          {dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </header>

      {/* Body: sidebar + content */}
      <div style={{ display: 'flex', flex: 1 }}>
        {/* Static sidebar */}
        <aside style={{ width: 280, flexShrink: 0, background: t.header, borderRight: `1px solid ${t.border}`, padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.8 }}>API Configuration</div>
          {fields.map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: t.muted, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={config[key]}
                onChange={e => setConfig(prev => ({ ...prev, [key]: e.target.value }))}
                style={{ width: '100%', borderRadius: 7, padding: '8px 12px', fontSize: 13, background: t.input, border: `1.5px solid ${t.inputBorder}`, color: t.text, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <button onClick={saveConfig} style={{ flex: 1, background: t.accent, color: '#fff', border: 'none', borderRadius: 7, padding: '9px 0', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
              {savedMsg ? '✅ Saved!' : '💾 Save'}
            </button>
            <button onClick={clearConfig} style={{ flex: 1, background: t.sectionBg, border: `1.5px solid ${t.border}`, color: t.text, borderRadius: 7, padding: '9px 0', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
              🗑 Clear
            </button>
          </div>
          <p style={{ fontSize: 11, color: t.muted, margin: 0 }}>⚠️ Stored in localStorage — never sent to server.</p>
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, padding: '32px 32px', overflowY: 'auto' }}>
          {tab === 'plan'      && <PlanTab config={config} theme={t} />}
          {tab === 'strategy'  && <StrategyTab config={config} theme={t} />}
          {tab === 'testcases' && <TestCasesTab config={config} theme={t} />}
        </main>
      </div>
    </div>
  );
}
