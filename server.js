require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const path = require('path');
const { fetchJiraIssue } = require('./tools/jiraClient');
const { generateTestPlan, generateTestStrategy, generateTestCases } = require('./tools/groqClient');
const { planToMarkdown, strategyToMarkdown, testCasesToMarkdown } = require('./tools/renderers');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client', 'dist')));

function getCfg(config) {
  return {
    jiraUrl:   config?.jiraUrl   || process.env.JIRA_URL,
    jiraEmail: config?.jiraEmail || process.env.JIRA_EMAIL,
    jiraToken: config?.jiraToken || process.env.JIRA_TOKEN,
    groqKey:   config?.groqKey   || process.env.GROQ_KEY
  };
}

// POST /api/plan — generate test plan
app.post('/api/plan', async (req, res) => {
  const { jiraId, config } = req.body;
  if (!jiraId) return res.status(400).json({ error: 'jiraId required' });
  const cfg = getCfg(config);
  if (!cfg.jiraUrl || !cfg.jiraEmail || !cfg.jiraToken || !cfg.groqKey)
    return res.status(400).json({ error: 'Missing credentials. Use Settings tab.' });
  try {
    const issue    = await fetchJiraIssue(jiraId, cfg);
    const plan     = await generateTestPlan(issue, cfg.groqKey);
    const markdown = planToMarkdown(plan);
    res.json({ issue, plan, markdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/strategy — generate test strategy
app.post('/api/strategy', async (req, res) => {
  const { jiraId, config } = req.body;
  if (!jiraId) return res.status(400).json({ error: 'jiraId required' });
  const cfg = getCfg(config);
  if (!cfg.jiraUrl || !cfg.jiraEmail || !cfg.jiraToken || !cfg.groqKey)
    return res.status(400).json({ error: 'Missing credentials. Use Settings tab.' });
  try {
    const issue    = await fetchJiraIssue(jiraId, cfg);
    const strategy = await generateTestStrategy(issue, cfg.groqKey);
    const markdown = strategyToMarkdown(issue, strategy);
    res.json({ issue, strategy, markdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/testcases — generate test cases
app.post('/api/testcases', async (req, res) => {
  const { jiraId, config } = req.body;
  if (!jiraId) return res.status(400).json({ error: 'jiraId required' });
  const cfg = getCfg(config);
  if (!cfg.jiraUrl || !cfg.jiraEmail || !cfg.jiraToken || !cfg.groqKey)
    return res.status(400).json({ error: 'Missing credentials. Fill in API Configuration.' });
  try {
    const issue    = await fetchJiraIssue(jiraId, cfg);
    const result   = await generateTestCases(issue, cfg.groqKey);
    const markdown = testCasesToMarkdown(issue, result);
    res.json({ issue, result, markdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/config
app.get('/api/config', (req, res) => {
  res.json({
    jiraUrl:   process.env.JIRA_URL   || '',
    jiraEmail: process.env.JIRA_EMAIL || '',
    jiraToken: process.env.JIRA_TOKEN ? '••••••••' : '',
    groqKey:   process.env.GROQ_KEY   ? '••••••••' : ''
  });
});

// GET /api/handshake
app.get('/api/handshake', async (req, res) => {
  const cfg = getCfg({});
  try {
    const issue = await fetchJiraIssue('SCRUM-187', cfg);
    res.json({ status: 'ok', jira: `✅ ${issue.key}: ${issue.summary}`, groq: '✅ key present' });
  } catch (err) {
    res.status(500).json({ status: 'fail', error: err.message });
  }
});

// Catch-all → React (Express v4)
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`QA Buddy running on http://localhost:${PORT}`));
