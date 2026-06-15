const https = require('https');

function groqPost(body, groqKey) {
  return new Promise((resolve, reject) => {
    const bodyStr = JSON.stringify(body);
    const req = https.request({
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error(`GROQ ${res.statusCode}: ${data}`));
        try {
          const resp = JSON.parse(data);
          let content = resp.choices[0].message.content.trim();
          content = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
          resolve(JSON.parse(content));
        } catch (e) {
          reject(new Error('GROQ parse error: ' + e.message));
        }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

function generateTestPlan(issue, groqKey) {
  return groqPost({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `You are a senior QA engineer. Generate a formal QA Test Plan as JSON for this Jira issue.
Issue Key: ${issue.key}
Summary: ${issue.summary}
Type: ${issue.issueType} | Priority: ${issue.priority} | Status: ${issue.status}
Components: ${issue.components.join(', ') || 'N/A'}
Labels: ${issue.labels.join(', ') || 'N/A'}
Reporter: ${issue.reporter}
Description: ${issue.description}

Return ONLY valid JSON (no markdown fences):
{
  "testPlanId": "TP-${issue.key}",
  "sourceIssue": "${issue.key}",
  "title": "Test Plan — <summary>",
  "objective": "string",
  "scope": { "inScope": ["string"], "outOfScope": ["string"] },
  "inclusions": ["string"],
  "testEnvironments": ["string"],
  "defectReporting": "string",
  "testStrategy": ["string"],
  "schedule": [{ "phase": "string", "owner": "string", "dates": "string" }],
  "deliverables": ["string"],
  "entryCriteria": ["string"],
  "exitCriteria": ["string"],
  "tools": ["string"],
  "risks": [{ "risk": "string", "mitigation": "string" }],
  "approvals": [{ "role": "string", "name": "string" }]
}
Use "TBD" for unknown fields. Be formal and professional.`
    }]
  }, groqKey);
}

function generateTestStrategy(issue, groqKey) {
  return groqPost({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    max_tokens: 2048,
    messages: [
      { role: 'system', content: 'You are a senior QA architect. Generate a formal QA Test Strategy as strict JSON. Return ONLY valid JSON — no markdown fences, no explanation.' },
      { role: 'user', content: `Create a QA Test Strategy for this Jira feature:
Issue Key: ${issue.key}
Summary: ${issue.summary}
Type: ${issue.issueType} | Priority: ${issue.priority}
Labels: ${issue.labels.join(', ') || 'none'}
Description: ${issue.description}

Return JSON with EXACTLY these fields:
{
  "featureName": "string",
  "objective": "string",
  "scope": { "inScope": ["string"], "outOfScope": ["string"] },
  "focusAreas": ["string"],
  "approach": ["string"],
  "deliverables": ["string"],
  "teamAndSchedule": {
    "teamSize": "string",
    "duration": "string",
    "phases": [{ "phase": "string", "activity": "string" }]
  },
  "entryCriteria": ["string"],
  "exitCriteria": ["string"],
  "risks": [{ "risk": "string", "mitigation": "string" }],
  "tools": ["string"],
  "approvals": [
    { "role": "QA Lead", "name": "TBD", "date": "TBD" },
    { "role": "Product Owner", "name": "TBD", "date": "TBD" },
    { "role": "Dev Lead", "name": "TBD", "date": "TBD" }
  ]
}` }
    ]
  }, groqKey);
}

function generateTestCases(issue, groqKey) {
  return groqPost({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    max_tokens: 3000,
    messages: [
      { role: 'system', content: 'You are a senior QA engineer. Generate functional test cases as strict JSON. Return ONLY valid JSON — no markdown fences, no explanation.' },
      { role: 'user', content: `Generate comprehensive functional test cases for this Jira feature:
Issue Key: ${issue.key}
Summary: ${issue.summary}
Type: ${issue.issueType} | Priority: ${issue.priority}
Labels: ${issue.labels.join(', ') || 'none'}
Description: ${issue.description}

Return JSON with EXACTLY this structure:
{
  "featureName": "string",
  "totalCases": number,
  "testCases": [
    {
      "id": "TC-001",
      "title": "string",
      "type": "Positive|Negative|Edge Case|Security",
      "priority": "High|Medium|Low",
      "preconditions": "string",
      "steps": ["string"],
      "expectedResult": "string",
      "testData": "string"
    }
  ]
}
Generate at least 10 test cases covering: happy path, negative scenarios, edge cases, boundary values, and at least 1 security test (SQL injection or XSS).` }
    ]
  }, groqKey);
}

module.exports = { generateTestPlan, generateTestStrategy, generateTestCases };
