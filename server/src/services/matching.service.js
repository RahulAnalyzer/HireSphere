// Transparent skill match: % of the job's required skills found in the candidate's skills list.
// It is a conversation starter for recruiters, NOT a hiring decision.
const ALIASES = {
  nodejs: 'node.js', node: 'node.js', 'node js': 'node.js', reactjs: 'react', 'react.js': 'react', 'react js': 'react',
  js: 'javascript', ts: 'typescript', mongo: 'mongodb', postgres: 'postgresql', k8s: 'kubernetes', 'express.js': 'express',
  expressjs: 'express', vuejs: 'vue', 'vue.js': 'vue', nextjs: 'next.js', 'rest apis': 'rest api', restapi: 'rest api', 'rest': 'rest api',
  ml: 'machine learning', 'ci cd': 'ci/cd', cicd: 'ci/cd', powerbi: 'power bi', 'amazon web services': 'aws', 'google cloud': 'gcp',
};
const norm = (s) => {
  const t = String(s).toLowerCase().trim().replace(/\s+/g, ' ');
  return ALIASES[t] || t;
};

export const MATCH_NOTE =
  'Share of the job\'s required skills that appear in the candidate\'s profile. It ignores experience, projects and potential, so it is not a hiring decision.';

export function computeMatch(candidateSkills = [], requiredSkills = []) {
  const have = new Set(candidateSkills.map(norm));
  const seen = new Set();
  const required = requiredSkills.filter((s) => { const k = norm(s); if (seen.has(k)) return false; seen.add(k); return true; });
  const matched = required.filter((s) => have.has(norm(s)));
  const missing = required.filter((s) => !have.has(norm(s)));
  return {
    percent: required.length ? Math.round((matched.length / required.length) * 100) : null,
    matched, missing,
    totalRequired: required.length,
    note: MATCH_NOTE,
  };
}
