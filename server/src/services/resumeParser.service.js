import fs from 'fs/promises';
import { extractText } from 'unpdf';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/pagination.js';

// Heuristic parser (no external API). Everything it returns is a SUGGESTION the user must review.
// To use a paid parser instead (Affinda, Sovren, etc.) replace extractFields() with an API call.
const SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Kotlin', 'Swift', 'R', 'Scala', 'Dart',
  'HTML', 'CSS', 'Sass', 'Tailwind CSS', 'Bootstrap', 'React', 'Redux', 'Next.js', 'Vue', 'Angular', 'jQuery',
  'Node.js', 'Express', 'NestJS', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'Laravel', '.NET', 'GraphQL', 'REST API',
  'MongoDB', 'MySQL', 'PostgreSQL', 'SQL', 'SQLite', 'Redis', 'Firebase', 'Elasticsearch', 'Oracle',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'Jenkins', 'CI/CD', 'Git', 'GitHub', 'Linux', 'Nginx',
  'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'NLP', 'Data Analysis',
  'Power BI', 'Tableau', 'Excel', 'Looker', 'ETL', 'Airflow', 'Spark', 'Hadoop', 'Statistics',
  'Figma', 'UI/UX', 'Photoshop', 'Jira', 'Agile', 'Scrum', 'Postman', 'Selenium', 'Jest', 'Cypress', 'Android', 'Flutter', 'React Native',
  'Communication', 'Leadership', 'Project Management', 'SEO', 'Content Writing', 'Salesforce',
];

const hasSkill = (text, skill) =>
  new RegExp(`(?<![A-Za-z0-9+#.])${escapeRegex(skill)}(?![A-Za-z0-9+#])`, 'i').test(text);

const DEGREE = /\b(b\.?\s?tech|m\.?\s?tech|b\.?e\.?|m\.?e\.?|b\.?sc|m\.?sc|bca|mca|mba|bba|bachelor|master|ph\.?d|diploma|b\.?com|m\.?com)\b/i;
const SECTION_NOISE = /resume|curriculum|vitae|profile|summary|objective|contact|address/i;

function guessName(lines) {
  for (const line of lines.slice(0, 8)) {
    if (/@|\d|https?:|www\./i.test(line) || SECTION_NOISE.test(line)) continue;
    if (line.length <= 40 && /^[A-Za-z][A-Za-z.'-]+(\s+[A-Za-z][A-Za-z.'-]+){1,3}$/.test(line)) return line;
  }
  return '';
}

export function extractFields(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const email = (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || [''])[0];
  const phone = ((text.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)\d{3,5}[\s-]?\d{3,5}/) || [''])[0]).trim();
  const linkedin = (text.match(/https?:\/\/(?:[a-z]+\.)?linkedin\.com\/[^\s)]+/i) || [''])[0];
  const github = (text.match(/https?:\/\/(?:www\.)?github\.com\/[^\s)]+/i) || [''])[0];

  const years = [...text.matchAll(/(\d{1,2}(?:\.\d)?)\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:professional\s+|relevant\s+|total\s+)?experience/gi)].map((m) => Number(m[1]));

  return {
    name: guessName(lines),
    email,
    phone,
    skills: SKILLS.filter((s) => hasSkill(text, s)),
    experienceYears: years.length ? Math.max(...years) : null,
    links: { linkedin, github },
    educationHints: lines.filter((l) => DEGREE.test(l)).slice(0, 5).map((l) => l.slice(0, 140)),
  };
}

export async function parseResumeFile(filePath) {
  let text;
  try {
    const buffer = await fs.readFile(filePath);
    const result = await extractText(new Uint8Array(buffer), { mergePages: true });
    text = result.text || '';
  } catch (err) {
    if (err?.name === 'PasswordException') {
      throw new ApiError(400, 'This PDF is password protected. Please upload an unlocked PDF.');
    }
    throw new ApiError(400, 'Could not read this PDF. It may be corrupted or password protected.');
  }
  const warnings = [];
  if (text.trim().length < 80) warnings.push('Very little text was found. Scanned/image PDFs cannot be parsed without OCR.');
  const extracted = extractFields(text);
  if (!extracted.name) warnings.push('Could not detect your name.');
  if (extracted.experienceYears === null) warnings.push('Years of experience was not stated clearly, so it was left blank.');
  return { extracted, warnings };
}
