import React, { useState } from 'react';
import { InputCard, ErrorBox, IssueBar, Sec, Bullets, Tags, TwoCol, Table, Footer } from './PlanTab';

export default function StrategyTab({ config, theme: t }) {
  const [jiraId, setJiraId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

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

  const s = result?.strategy;

  return (
    <div>
      <InputCard title="Generate Test Strategy" sub="Enter Jira ID → fetch feature → generate 10-section QA Test Strategy" jiraId={jiraId} setJiraId={setJiraId} loading={loading} onSubmit={generate} btnLabel="🎯 Generate Strategy" theme={t} />
      {error && <ErrorBox msg={error} theme={t} />}
      {s && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
          <IssueBar issue={result.issue} onDownload={download} label="Download Strategy .md" theme={t} />
          <Sec num="1" title="Objective" theme={t}><p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: t.text }}>{s.objective}</p></Sec>
          <Sec num="2" title="Scope" theme={t}>
            <TwoCol left={{ title: '✅ In Scope', items: s.scope?.inScope || [] }} right={{ title: '🚫 Out of Scope', items: s.scope?.outOfScope || [] }} theme={t} />
          </Sec>
          <Sec num="3" title="Focus Areas" theme={t}><Tags items={s.focusAreas || []} theme={t} /></Sec>
          <Sec num="4" title="Approach & Testing Techniques" theme={t}><Bullets items={s.approach || []} theme={t} /></Sec>
          <Sec num="5" title="Deliverables" theme={t}><Bullets items={s.deliverables || []} theme={t} /></Sec>
          <Sec num="6" title="Team & Schedule" theme={t}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
              {[['Team Size', s.teamAndSchedule?.teamSize], ['Duration', s.teamAndSchedule?.duration]].map(([label, val]) => (
                <div key={label} style={{ flex: 1, minWidth: 100, background: t.sectionBg, border: `1px solid ${t.border}`, borderRadius: 8, padding: '10px 14px' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{val || 'TBD'}</div>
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
          <Footer theme={t} />
        </div>
      )}
    </div>
  );
}
