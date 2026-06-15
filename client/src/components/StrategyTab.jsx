import React, { useState } from 'react';
import { ErrBox, Sec, Prose, Bullets, Tags, TwoCol, Table } from './PlanTab';

export default function StrategyTab({ config, theme: t }) {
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
      const res = await fetch('/api/strategy', {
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
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${result.issue.key}-test-strategy.md` });
    a.click();
  }

  function copyMd() {
    navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const s = result?.strategy;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Input Card */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: t.text }}>Test Strategy Buddy</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: t.muted }}>Generate a formal 10-section QA Test Strategy from a Jira feature story.</p>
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
        {loading && <p style={{ margin: '10px 0 0', fontSize: 12, color: t.muted, fontStyle: 'italic' }}>Fetching Jira issue → generating strategy with GROQ…</p>}
      </div>

      {error && <ErrBox msg={error} theme={t} />}

      {s && (
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: '24px 28px' }}>
          {/* Banner */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>✅</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: t.success }}>Generation Complete</span>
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

          <h1 style={{ fontSize: 22, fontWeight: 800, color: t.text, marginBottom: 20 }}>
            QA Test Strategy — {s.featureName || result.issue.summary}
          </h1>

          <Sec num="1" title="Objective" theme={t}><Prose text={s.objective} theme={t} /></Sec>
          <Sec num="2" title="Scope" theme={t}>
            <TwoCol left={{ title: '✅ In Scope', items: s.scope?.inScope || [] }} right={{ title: '🚫 Out of Scope', items: s.scope?.outOfScope || [] }} theme={t} />
          </Sec>
          <Sec num="3" title="Focus Areas" theme={t}><Tags items={s.focusAreas || []} theme={t} /></Sec>
          <Sec num="4" title="Approach & Testing Techniques" theme={t}><Bullets items={s.approach || []} theme={t} /></Sec>
          <Sec num="5" title="Deliverables" theme={t}><Bullets items={s.deliverables || []} theme={t} /></Sec>
          <Sec num="6" title="Team & Schedule" theme={t}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
              {[['Team Size', s.teamAndSchedule?.teamSize], ['Duration', s.teamAndSchedule?.duration]].map(([lbl, val]) => (
                <div key={lbl} style={{ flex: 1, minWidth: 110, background: t.sectionBg, border: `1px solid ${t.border}`, borderRadius: 8, padding: '10px 14px' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{lbl}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: t.text }}>{val || 'TBD'}</div>
                </div>
              ))}
            </div>
            <Table headers={['Phase','Activity']} rows={(s.teamAndSchedule?.phases||[]).map(p=>[p.phase,p.activity])} theme={t} />
          </Sec>
          <Sec num="7" title="Entry & Exit Criteria" theme={t}>
            <TwoCol left={{ title: '🟢 Entry Criteria', items: s.entryCriteria || [] }} right={{ title: '🔴 Exit Criteria', items: s.exitCriteria || [] }} theme={t} />
          </Sec>
          <Sec num="8" title="Risks & Mitigations" theme={t}><Table headers={['Risk','Mitigation']} rows={(s.risks||[]).map(r=>[r.risk,r.mitigation])} theme={t} /></Sec>
          <Sec num="9" title="Tools & Environment" theme={t}><Tags items={s.tools || []} theme={t} /></Sec>
          <Sec num="10" title="Sign-off & Approvals" theme={t}><Table headers={['Role','Name','Date']} rows={(s.approvals||[]).map(a=>[a.role,a.name,a.date])} theme={t} /></Sec>
        </div>
      )}
    </div>
  );
}
