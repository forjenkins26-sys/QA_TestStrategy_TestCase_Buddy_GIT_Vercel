import React, { useState } from 'react';

export default function PlanTab({ config, theme: t }) {
  const [jiraId, setJiraId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function generate(e) {
    e.preventDefault();
    if (!jiraId.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch('/api/plan', {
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
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${result.issue.key}-test-plan.md` });
    a.click();
  }

  function copyMd() {
    navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const plan = result?.plan;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Input Card */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: t.text }}>Test Plan Generator</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: t.muted }}>Generate a detailed Test Plan (WHEN & HOW) for a Jira issue.</p>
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
        {loading && <p style={{ margin: '10px 0 0', fontSize: 12, color: t.muted, fontStyle: 'italic' }}>Fetching Jira issue → generating plan with GROQ…</p>}
      </div>

      {error && <ErrBox msg={error} theme={t} />}

      {plan && (
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px' }}>
          {/* Generation Complete banner */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>✅</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: t.success }}>Generation Complete</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={copyMd} style={actionBtn(t)}>{copied ? '✅ Copied!' : '📋 Copy Markdown'}</button>
              <button onClick={download} style={{ ...actionBtn(t), background: t.accent, color: '#fff', border: 'none', boxShadow: '0 4px 12px rgba(108,99,255,0.35)' }}>⬇️ Download .md</button>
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

          {/* Plan title */}
          <h1 style={{ fontSize: 22, fontWeight: 800, color: t.text, marginBottom: 4 }}>{plan.title}</h1>
          <p style={{ fontSize: 13, color: t.muted, marginBottom: 20 }}>
            <strong style={{ color: t.text }}>Plan ID:</strong> {plan.testPlanId}&nbsp;&nbsp;
            <strong style={{ color: t.text }}>Source Issue:</strong> {plan.sourceIssue}
          </p>

          {/* Sections */}
          <Sec num="1" title="Objective" theme={t}><Prose text={plan.objective} theme={t} /></Sec>
          <Sec num="2" title="Scope" theme={t}>
            <TwoCol left={{ title: '✅ In Scope', items: plan.scope?.inScope || [] }} right={{ title: '🚫 Out of Scope', items: plan.scope?.outOfScope || [] }} theme={t} />
          </Sec>
          <Sec num="3" title="Inclusions" theme={t}><Bullets items={plan.inclusions || []} theme={t} /></Sec>
          <Sec num="4" title="Test Environments" theme={t}><Tags items={plan.testEnvironments || []} theme={t} /></Sec>
          <Sec num="5" title="Defect Reporting" theme={t}><Prose text={plan.defectReporting} theme={t} /></Sec>
          <Sec num="6" title="Test Strategy" theme={t}><Bullets items={plan.testStrategy || []} theme={t} /></Sec>
          <Sec num="7" title="Schedule" theme={t}><Table headers={['Phase','Owner','Dates']} rows={(plan.schedule||[]).map(s=>[s.phase,s.owner,s.dates])} theme={t} /></Sec>
          <Sec num="8" title="Deliverables" theme={t}><Bullets items={plan.deliverables || []} theme={t} /></Sec>
          <Sec num="9" title="Entry Criteria" theme={t}><Bullets items={plan.entryCriteria || []} theme={t} /></Sec>
          <Sec num="10" title="Exit Criteria" theme={t}><Bullets items={plan.exitCriteria || []} theme={t} /></Sec>
          <Sec num="11" title="Tools" theme={t}><Tags items={plan.tools || []} theme={t} /></Sec>
          <Sec num="12" title="Risks & Mitigations" theme={t}><Table headers={['Risk','Mitigation']} rows={(plan.risks||[]).map(r=>[r.risk,r.mitigation])} theme={t} /></Sec>
          <Sec num="13" title="Approvals" theme={t}><Table headers={['Role','Name']} rows={(plan.approvals||[]).map(a=>[a.role,a.name])} theme={t} /></Sec>
        </div>
      )}
    </div>
  );
}

// ── Shared primitives ──────────────────────────────────────────────────────────

export function ErrBox({ msg, theme: t }) {
  return <div style={{ background: t.errorBg, border: `1px solid ${t.errorBorder}`, color: t.errorText, borderRadius: 10, padding: '12px 16px', fontSize: 14 }}>❌ {msg}</div>;
}

function actionBtn(t) {
  return { background: t.sectionBg, border: `1px solid ${t.border}`, color: t.text, borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 13, cursor: 'pointer' };
}

export function Sec({ num, title, children, theme: t }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ background: t.accent, color: '#fff', width: 24, height: 24, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 11, flexShrink: 0 }}>{num}</span>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: t.text }}>{title}</h3>
      </div>
      <div style={{ paddingLeft: 32 }}>{children}</div>
    </div>
  );
}

export function Prose({ text, theme: t }) {
  return <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: t.text }}>{text}</p>;
}

export function Bullets({ items, theme: t }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: t.text, lineHeight: 1.5 }}>
          <span style={{ color: t.accent, flexShrink: 0, marginTop: 2 }}>▸</span>{item}
        </li>
      ))}
    </ul>
  );
}

export function Tags({ items, theme: t }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>{items.map((item, i) => <span key={i} style={{ background: t.tag, color: t.tagText, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, border: `1px solid ${t.border}` }}>{item}</span>)}</div>;
}

export function TwoCol({ left, right, theme: t }) {
  return (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>{left.title}</div>
        <Bullets items={left.items} theme={t} />
      </div>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>{right.title}</div>
        <Bullets items={right.items} theme={t} />
      </div>
    </div>
  );
}

export function Table({ headers, rows, theme: t }) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: 8, border: `1px solid ${t.border}` }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: t.tableHead }}>
            {headers.map((h, i) => <th key={i} style={{ padding: '9px 14px', textAlign: 'left', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4, color: t.muted, borderBottom: `1px solid ${t.border}` }}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: i < rows.length - 1 ? `1px solid ${t.border}` : 'none', background: i % 2 === 1 ? t.sectionBg : 'transparent' }}>
              {row.map((cell, j) => <td key={j} style={{ padding: '9px 14px', color: t.text, lineHeight: 1.5 }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
