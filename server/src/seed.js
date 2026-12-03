// npm run seed  -> wipes the DB (development only) and inserts demo data
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Company } from './models/Company.js';
import { Job } from './models/Job.js';
import { CandidateProfile } from './models/CandidateProfile.js';
import { computeCompletion } from './services/profileCompletion.service.js';

if (env.nodeEnv === 'production') { console.error('Refusing to seed in production'); process.exit(1); }
await connectDB();
await mongoose.connection.dropDatabase();

const hash = (p) => bcrypt.hash(p, 10);
const admin = await User.create({ name: 'Admin', email: 'admin@hiresphere.dev', passwordHash: await hash('Admin@1234'), role: 'admin' });
const recruiter = await User.create({ name: 'Priya Sharma', email: 'recruiter@hiresphere.dev', passwordHash: await hash('Pass@1234'), role: 'recruiter' });
const recruiter2 = await User.create({ name: 'Rohan Mehta', email: 'recruiter2@hiresphere.dev', passwordHash: await hash('Pass@1234'), role: 'recruiter' });
const candidate = await User.create({ name: 'Aman Singh', email: 'candidate@hiresphere.dev', passwordHash: await hash('Pass@1234'), role: 'candidate' });

const company = await Company.create({
  name: 'TechNova Solutions', description: 'Product engineering company building SaaS for logistics.',
  website: 'https://technova.example.com', industry: 'Software', location: 'Chandigarh',
  recruiterId: recruiter._id, verificationStatus: 'approved',
});
await Company.create({ name: 'Pixel Studio', industry: 'Design', location: 'Mohali', recruiterId: recruiter2._id }); // pending

const days = (n) => new Date(Date.now() + n * 86400000);
await Job.insertMany([
  { title: 'MERN Stack Developer', description: 'Build and maintain full-stack features with React, Node and MongoDB.', jobType: 'full-time', location: 'Chandigarh', experience: 2, salaryRange: { min: 600000, max: 1000000 }, requiredSkills: ['React', 'Node.js', 'MongoDB'], deadline: days(30), vacancyCount: 2 },
  { title: 'Frontend Intern', description: 'Work with our UI team on React components and accessibility improvements.', jobType: 'internship', location: 'Remote', experience: 0, salaryRange: { min: 120000, max: 240000 }, requiredSkills: ['HTML', 'CSS', 'JavaScript'], deadline: days(20) },
  { title: 'Data Analyst', description: 'Analyse product usage, build dashboards and own weekly reporting with SQL.', jobType: 'full-time', location: 'Mohali', experience: 1, salaryRange: { min: 500000, max: 800000 }, requiredSkills: ['SQL', 'Excel', 'Power BI'], deadline: days(25) },
  { title: 'DevOps Engineer', description: 'Own CI/CD, monitoring and cloud infrastructure for our SaaS platform.', jobType: 'contract', location: 'Bengaluru', experience: 4, salaryRange: { min: 1200000, max: 2000000 }, requiredSkills: ['AWS', 'Docker', 'CI/CD'], deadline: days(15) },
].map((j) => ({ ...j, companyId: company._id, postedBy: recruiter._id })));

const profile = new CandidateProfile({
  userId: candidate._id, headline: 'Full-stack developer', bio: 'Final-year CS graduate who loves building web apps.',
  phone: '9876543210', location: 'Chandigarh', experienceYears: 2, skills: ['React', 'Node.js', 'MongoDB', 'JavaScript'],
  education: [{ institution: 'Panjab University', degree: 'B.Tech', field: 'Computer Science', startYear: 2019, endYear: 2023 }],
  links: { github: 'https://github.com/example' },
});
profile.completion = computeCompletion(profile);
await profile.save();

console.info('\nSeeded. Logins:\n  admin@hiresphere.dev / Admin@1234\n  recruiter@hiresphere.dev / Pass@1234 (company approved)\n  recruiter2@hiresphere.dev / Pass@1234 (company pending)\n  candidate@hiresphere.dev / Pass@1234 (upload a resume before applying)\n');
await mongoose.disconnect();
void admin;
