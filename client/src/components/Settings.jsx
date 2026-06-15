import React from 'react';

export default function Settings({ config, onChange, onSave, onClear, saved, theme: t }) {
  const fields = [
    { key: 'jiraUrl',   label: 'Jira URL',    placeholder: 'https://yoursite.atlassian.net', type: 'text' },
    { key: 'jiraEmail', label: 'Jira Email',   placeholder: 'you@example.com', type: 'email' },
    { key: 'jiraToken', label: 'Jira Token',   placeholder: 'ATATT…', type: 'password' },
    { key: 'groqKey',   label: 'GROQ API Key', placeholder: 'gsk_…', type: 'password' }
  ];

  return (
    <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '28px 32px' }}>
      <h2 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: t.text }}>Settings</h2>
      <p style={{ margin: '0 0 24px', fontSize: 13, color: t.muted }}>
        Override .env defaults. Saved to browser localStorage — never sent to server. Used by both Test Plan and Test Strategy.
      </p>
      {fields.map(({ key, label, placeholder, type }) => (
        <div key={key} style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: t.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</label>
          <input type={type} placeholder={placeholder} value={config[key]}
            onChange={e => onChange(prev => ({ ...prev, [key]: e.target.value }))}
            style={{ width: '100%', borderRadius: 8, padding: '10px 14px', fontSize: 14, background: t.sectionBg, border: `1.5px solid ${t.border}`, color: t.text, outline: 'none', boxSizing: 'border-box' }} />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button onClick={onSave} style={{ background: t.accent, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
          {saved ? '✅ Saved!' : '💾 Save Settings'}
        </button>
        <button onClick={onClear} style={{ background: t.sectionBg, border: `1.5px solid ${t.border}`, color: t.text, borderRadius: 8, padding: '10px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
          🗑 Clear Saved
        </button>
      </div>
      <p style={{ fontSize: 12, color: t.muted, marginTop: 14 }}>⚠️ Credentials stored in localStorage (this browser only).</p>
    </div>
  );
}
