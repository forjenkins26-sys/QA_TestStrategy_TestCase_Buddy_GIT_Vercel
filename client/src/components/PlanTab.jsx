import React, { useState } from 'react';

export default function PlanTab({ config, theme: t }) {
  const [jiraId, setJiraId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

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

  const plan = result?.plan;

  return (
    <div>
      <InputCard title="Generate Test Plan" sub="Enter Jira ID → fetch feature → generate 13-section QA Test Plan" jiraId={jiraId} setJiraId={setJiraId} loading={loading} onSubmit={generate} btnLabel="📋 Generate Plan" theme={t} />
      {error && <ErrorBox msg={error} theme={t} />}
      {plan && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
          <IssueBar issue={result.issue} onDownload={download} label="Download Plan .md" theme={t} />
          <Sec num="1" title="Objective" theme={t}><p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: t.text }}>{plan.objective}</p></Sec>
          <Sec num="2" title="Scope" theme={t}>
            <TwoCol left={{ title: '✅ In Scope', items: plan.scope?.inScope || [] }} right={{ title: '🚫 Out of Scope', items: plan.scope?.outOfScope || [] }} theme={t} />
          </Sec>
          <Sec num="3" title="Inclusions" theme={t}><Bullets items={plan.inclusions || []} theme={t} /></Sec>
          <Sec num="4" title="Test Environments" theme={t}><Tags items={plan.testEnvironments || []} theme={t} /></Sec>
          <Sec num="5" title="Defect Reporting" theme={t}><p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: t.text }}>{plan.defectReporting}</p></Sec>
          <Sec num="6" title="Test Strategy" theme={t}><Bullets items={plan.testStrategy || []} theme={t} /></Sec>
          <Sec num="7" title="Schedule" theme={t}><Table headers={['Phase','Owner','Dates']} rows={(plan.schedule||[]).map(s=>[s.phase,s.owner,s.dates])} theme={t} /></Sec>
          <Sec num="8" title="Deliverables" theme={t}><Bullets items={plan.deliverables || []} theme={t} /></Sec>
          <Sec num="9" title="Entry Criteria" theme={t}><Bullets items={plan.entryCriteria || []} theme={t} /></Sec>
          <Sec num="10" title="Exit Criteria" theme={t}><Bullets items={plan.exitCriteria || []} theme={t} /></Sec>
          <Sec num="11" title="Tools" theme={t}><Tags items={plan.tools || []} theme={t} /></Sec>
          <Sec num="12" title="Risks & Mitigations" theme={t}><Table headers={['Risk','Mitigation']} rows={(plan.risks||[]).map(r=>[r.risk,r.mitigation])} theme={t} /></Sec>
          <Sec num="13" title="Approvals" theme={t}><Table headers={['Role','Name']} rows={(plan.approvals||[]).map(a=>[a.role,a.name])} theme={t} /></Sec>
          <Footer theme={t} />
        </div>
      )}
    </div>
  );
}

// Shared sub-components
export function InputCard({ title, sub, jiraId, setJiraId, loading, onSubmit, btnLabel, theme: t }) {
  return (
    <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px', marginBottom: 8 }}>
      <h2 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: t.text }}>{title}</h2>
      <p style={{ margin: '0 0 18px', fontSize: 13, color: t.muted }}>{sub}</p>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input value={jiraId} onChange={e => setJiraId(e.target.value)} disabled={loading}
          placeholder="e.g. SCRUM-187" autoFocus
          style={{ flex: 1, minWidth: 180, borderRadius: 8, padding: '10px 14px', fontSize: 15, fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1, background: t.sectionBg, border: `1.5px solid ${t.border}`, color: t.text, outline: 'none' }} />
        <button type="submit" disabled={loading || !jiraId.trim()} style={{
          background: loading || !jiraId.trim() ? t.muted : t.accent, color: '#fff',
          border: 'none', borderRadius: 8, padding: '10px 22px', fontWeight: 700, fontSize: 13,
          cursor: loading || !jiraId.trim() ? 'not-allowed' : 'pointer', opacity: loading || !jiraId.trim() ? 0.6 : 1
        }}>{loading ? '⏳ Generating…' : btnLabel}</button>
      </form>
    </div>
  );
}

export function ErrorBox({ msg, theme: t }) {
  return <div style={{ background: t.errorBg, border: `1px solid ${t.errorBorder}`, color: t.errorText, borderRadius: 8, padding: '12px 16px', fontSize: 14, marginTop: 8 }}>❌ {msg}</div>;
}

export function IssueBar({ issue, onDownload, label, theme: t }) {
  return (
    <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 15, color: t.accent }}>{issue.key}</span>
        <span style={{ fontSize: 14, fontWeight: 500, color: t.text }}>{issue.summary}</span>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ background: t.badge, color: t.badgeText, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{issue.priority}</span>
        <span style={{ background: t.tag, color: t.tagText, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{issue.issueType}</span>
        <button onClick={onDownload} style={{ background: t.accent, color: '#fff', border: 'none', borderRadius: 8, padding: '7px 16px', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>⬇ {label}</button>
      </div>
    </div>
  );
}

export function Sec({ num, title, children, theme: t }) {
  return (
    <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px 8px' }}>
        <span style={{ background: t.badge, color: t.badgeText, width: 26, height: 26, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 }}>{num}</span>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: t.text }}>{title}</h3>
      </div>
      <div style={{ padding: '0 18px 16px' }}>{children}</div>
    </div>
  );
}

export function Bullets({ items, theme: t }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
      {items.map((item, i) => <li key={i} style={{ borderLeft: `3px solid ${t.accent}`, paddingLeft: 10, fontSize: 13, color: t.text, lineHeight: 1.5 }}>{item}</li>)}
    </ul>
  );
}

export function Tags({ items, theme: t }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>{items.map((item, i) => <span key={i} style={{ background: t.tag, color: t.tagText, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{item}</span>)}</div>;
}

export function TwoCol({ left, right, theme: t }) {
  return (
    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
      <div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>{left.title}</div><Bullets items={left.items} theme={t} /></div>
      <div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>{right.title}</div><Bullets items={right.items} theme={t} /></div>
    </div>
  );
}

export function Table({ headers, rows, theme: t }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead><tr style={{ background: t.tableHead }}>{headers.map((h, i) => <th key={i} style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4, border: `1px solid ${t.border}`, color: t.muted }}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : t.sectionBg }}>{row.map((cell, j) => <td key={j} style={{ padding: '8px 12px', border: `1px solid ${t.border}`, color: t.text, lineHeight: 1.5 }}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Footer({ theme: t }) {
  return <div style={{ textAlign: 'center', fontSize: 12, color: t.muted, paddingBottom: 24 }}>Generated by QA Buddy · powered by GROQ + Jira</div>;
}
