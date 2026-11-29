import { prisma } from "../src/lib/prisma.js";

const skills = [
  // Programming
  { name: "Computer and Programming Concepts & Lab", category: "Programming" },
  { name: "Structured Programming Language & Lab", category: "Programming" },
  {
    name: "Object Oriented Programming Language & Lab",
    category: "Programming",
  },
  { name: "Advanced Programming & Lab", category: "Programming" },
  { name: "Software Development I", category: "Programming" },
  { name: "Software Development II", category: "Programming" },
  { name: "Software Development III", category: "Programming" },
  { name: "Software Development IV", category: "Programming" },

  // Mathematics
  { name: "Differential and Integral Calculus", category: "Mathematics" },
  { name: "Co-Ordinate Geometry and Vector Calculus", category: "Mathematics" },
  {
    name: "Linear Algebras and Differential Equations",
    category: "Mathematics",
  },
  { name: "Discrete Mathematics", category: "Mathematics" },
  { name: "Statistics", category: "Mathematics" },
  { name: "Complex Variable and Fourier Analysis", category: "Mathematics" },
  { name: "Numerical Analysis & Lab", category: "Mathematics" },
  {
    name: "Mathematical Analysis for Computer Science",
    category: "Mathematics",
  },

  // Computer Science
  {
    name: "Theory of Computing & Automata Theory",
    category: "Computer Science",
  },
  { name: "Data Structures & Lab", category: "Computer Science" },
  { name: "Algorithms & Lab", category: "Computer Science" },
  { name: "Database Systems & Lab", category: "Computer Science" },
  { name: "Data Communication", category: "Computer Science" },
  { name: "Computer Architecture", category: "Computer Science" },
  { name: "Operating Systems & Lab", category: "Computer Science" },
  { name: "Compiler Design & Lab", category: "Computer Science" },
  { name: "System Analysis and Design & Lab", category: "Computer Science" },
  { name: "Software Engineering & Lab", category: "Computer Science" },
  {
    name: "Artificial Intelligence and Expert System & Lab",
    category: "Computer Science",
  },
  { name: "Computer Networks & Lab", category: "Computer Science" },
  { name: "Computer Graphics & Lab", category: "Computer Science" },
  { name: "Information System Management", category: "Computer Science" },
  {
    name: "Distributed Database Management Systems & Lab",
    category: "Computer Science",
  },

  // Electronics
  { name: "Electrical Technology & Lab", category: "Electronics" },
  { name: "Electronic Devices and Circuits & Lab", category: "Electronics" },
  { name: "Digital Logic Design & Lab", category: "Electronics" },
  { name: "Microprocessor and Interfacing & Lab", category: "Electronics" },
  {
    name: "Microcontroller and Embedded Systems & Lab",
    category: "Electronics",
  },
  {
    name: "Digital Electronics and Pulse Technique & Lab",
    category: "Electronics",
  },

  // Physics and Science
  { name: "Physics", category: "Science" },

  // Business and Economics
  { name: "Principles of Economics", category: "Business" },
  { name: "Accounting Fundamentals", category: "Business" },

  // Language and Communication
  { name: "English Language-I", category: "Language" },
  { name: "English Language-II", category: "Language" },

  // Academic Project
  { name: "Project/Thesis", category: "Research" },
  { name: "Python", category: "Programming" },
  { name: "Java", category: "Programming" },
  { name: "C", category: "Programming" },
  { name: "C++", category: "Programming" },
  { name: "C#", category: "Programming" },
  { name: "JavaScript", category: "Programming" },
  { name: "TypeScript", category: "Programming" },
  { name: "PHP", category: "Programming" },
  { name: "SQL", category: "Programming" },
  { name: "Git and GitHub", category: "Programming" },
  { name: "Linux and Shell", category: "Programming" },

  // Web Development
  { name: "HTML and CSS", category: "Web Development" },
  { name: "React", category: "Web Development" },
  { name: "Node.js", category: "Web Development" },
  { name: "Tailwind CSS", category: "Web Development" },
  { name: "REST APIs", category: "Web Development" },

  // Advanced Computer Science
  { name: "Machine Learning", category: "Computer Science" },
  { name: "Data Analysis", category: "Computer Science" },
  { name: "Cyber Security Basics", category: "Computer Science" },

  // Electronics
  { name: "Arduino and Embedded Systems", category: "Electronics" },
  { name: "Circuit Analysis", category: "Electronics" },

  // Design
  { name: "Figma", category: "Design" },
  { name: "UI/UX Design", category: "Design" },
  { name: "Graphic Design", category: "Design" },
  { name: "Video Editing", category: "Design" },

  // Soft Skills
  { name: "Public Speaking", category: "Soft Skills" },
  { name: "Presentation Skills", category: "Soft Skills" },
  { name: "Technical Writing", category: "Soft Skills" },
  { name: "Resume and Interview Prep", category: "Soft Skills" },
  { name: "Time Management", category: "Soft Skills" },
  { name: "Teamwork and Leadership", category: "Soft Skills" },

  // Language
  { name: "English Speaking", category: "Language" },
  { name: "IELTS Preparation", category: "Language" },
  { name: "Academic Writing", category: "Language" },
];

async function main() {
  await prisma.skill.createMany({ data: skills, skipDuplicates: true });
  const count = await prisma.skill.count();
  console.log(`Seed done. Skills in database: ${count}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
