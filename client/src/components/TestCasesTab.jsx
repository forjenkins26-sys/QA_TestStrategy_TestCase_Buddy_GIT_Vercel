import React, { useState } from 'react';
import { ErrBox, Sec, Bullets, Tags, Table } from './PlanTab';

const TYPE_COLOR = {
  'Positive':    { bg: '#0a2a1f', text: '#00c896', border: '#00c89640' },
  'Negative':    { bg: '#2a0a0a', text: '#ff6b6b', border: '#ff3b3b40' },
  'Edge Case':   { bg: '#1a1400', text: '#f5c842', border: '#f5c84240' },
  'Security':    { bg: '#1a0a2a', text: '#a78bfa', border: '#a78bfa40' },
};

export default function TestCasesTab({ config, theme: t }) {
  const [jiraId, setJiraId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState({});

  async function generate(e) {
    e.preventDefault();
    if (!jiraId.trim()) return;
    setLoading(true); setError(''); setResult(null); setExpanded({});
    try {
      const res = await fetch('/api/testcases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jiraId: jiraId.trim().toUpperCase(), config })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setResult(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  function download() {
    const blob = new Blob([result.markdown], { type: 'text/markdown' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `${result.issue.key}-test-cases.md`
    });
    a.click();
  }

  function copyMd() {
    navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function toggleExpand(id) {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  }

  const tc = result?.result;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Input Card */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: t.text }}>Test Case Generator</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: t.muted }}>Generate functional test cases (positive, negative, edge case, security) from a Jira issue.</p>
        <form onSubmit={generate} style={{ display: 'flex', gap: 10 }}>
          <input value={jiraId} onChange={e => setJiraId(e.target.value)} disabled={loading}
            placeholder="Enter Jira Issue ID (e.g. SCRUM-187)" autoFocus
            style={{ flex: 1, borderRadius: 8, padding: '11px 16px', fontSize: 14, background: t.input, border: `1.5px solid ${t.inputBorder}`, color: t.text, outline: 'none', fontFamily: 'monospace', fontWeight: 600, letterSpacing: 0.5 }} />
          <button type="submit" disabled={loading || !jiraId.trim()} style={{
            background: loading || !jiraId.trim() ? '#4a4a6a' : t.accent,
            color: '#fff', border: 'none', borderRadius: 8, padding: '11px 24px',
            fontWeight: 700, fontSize: 14, cursor: loading || !jiraId.trim() ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap', boxShadow: loading || !jiraId.trim() ? 'none' : '0 4px 14px rgba(108,99,255,0.4)'
          }}>{loading ? '⏳ Generating…' : 'Generate 🚀'}</button>
        </form>
        {loading && <p style={{ margin: '10px 0 0', fontSize: 12, color: t.muted, fontStyle: 'italic' }}>Fetching Jira issue → generating test cases with GROQ…</p>}
      </div>

      {error && <ErrBox msg={error} theme={t} />}

      {tc && (
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px' }}>
          {/* Banner */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>✅</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: t.success }}>Generation Complete</span>
              <span style={{ background: t.accent, color: '#fff', fontSize: 11, fontWeight: 700, borderRadius: 12, padding: '2px 10px' }}>{tc.totalCases} Test Cases</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={copyMd} style={{ background: t.sectionBg, border: `1px solid ${t.border}`, color: t.text, borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                {copied ? '✅ Copied!' : '📋 Copy Markdown'}
              </button>
              <button onClick={download} style={{ background: t.accent, border: 'none', color: '#fff', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 12px rgba(108,99,255,0.35)' }}>
                ⬇️ Download .md
              </button>
            </div>
          </div>

          {/* Issue context */}
          <div style={{ background: t.sectionBg, border: `1px solid ${t.border}`, borderRadius: 10, padding: '12px 16px', marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 }}>Jira Issue Context</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: t.text }}>
              <span style={{ color: t.accent }}>{result.issue.key}:</span> {result.issue.summary}
            </div>
            <div style={{ fontSize: 12, color: t.muted, marginTop: 4 }}>
              {result.issue.issueType} | {result.issue.status} | Assignee: {result.issue.assignee}
            </div>
          </div>

          <h1 style={{ fontSize: 20, fontWeight: 800, color: t.text, marginBottom: 16 }}>
            Test Cases — {tc.featureName || result.issue.summary}
          </h1>

          {/* Type summary badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {['Positive', 'Negative', 'Edge Case', 'Security'].map(type => {
              const count = (tc.testCases || []).filter(c => c.type === type).length;
              if (!count) return null;
              const c = TYPE_COLOR[type] || { bg: t.sectionBg, text: t.text, border: t.border };
              return (
                <span key={type} style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`, borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 700 }}>
                  {type}: {count}
                </span>
              );
            })}
          </div>

          {/* Test cases — expandable rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(tc.testCases || []).map(tc => {
              const col = TYPE_COLOR[tc.type] || { bg: t.sectionBg, text: t.text, border: t.border };
              const open = expanded[tc.id];
              return (
                <div key={tc.id} style={{ border: `1px solid ${t.border}`, borderRadius: 10, overflow: 'hidden' }}>
                  {/* Header row */}
                  <div
                    onClick={() => toggleExpand(tc.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', cursor: 'pointer', background: open ? t.sectionBg : 'transparent' }}
                  >
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: t.accent, minWidth: 60 }}>{tc.id}</span>
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: t.text }}>{tc.title}</span>
                    <span style={{ background: col.bg, color: col.text, border: `1px solid ${col.border}`, borderRadius: 12, padding: '2px 10px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{tc.type}</span>
                    <span style={{ background: t.sectionBg, color: t.muted, border: `1px solid ${t.border}`, borderRadius: 12, padding: '2px 10px', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>{tc.priority}</span>
                    <span style={{ color: t.muted, fontSize: 14 }}>{open ? '▲' : '▼'}</span>
                  </div>
                  {/* Expanded detail */}
                  {open && (
                    <div style={{ padding: '0 16px 16px', borderTop: `1px solid ${t.border}` }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12, marginBottom: 12 }}>
                        <div style={{ background: t.sectionBg, borderRadius: 8, padding: '10px 14px' }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Preconditions</div>
                          <div style={{ fontSize: 13, color: t.text }}>{tc.preconditions}</div>
                        </div>
                        <div style={{ background: t.sectionBg, borderRadius: 8, padding: '10px 14px' }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Test Data</div>
                          <div style={{ fontSize: 13, color: t.text }}>{tc.testData}</div>
                        </div>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Test Steps</div>
                        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {(tc.steps || []).map((s, i) => (
                            <li key={i} style={{ fontSize: 13, color: t.text, lineHeight: 1.5 }}>{s}</li>
                          ))}
                        </ol>
                      </div>
                      <div style={{ background: col.bg, border: `1px solid ${col.border}`, borderRadius: 8, padding: '10px 14px' }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: col.text, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Expected Result</div>
                        <div style={{ fontSize: 13, color: t.text }}>{tc.expectedResult}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
