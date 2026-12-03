const { db, initializeDatabase } = require('../database/db');

// Sample internship records covering all required domains
const sampleInternships = [
  {
    title: 'Frontend Web Developer Intern',
    company: 'PixelCraft Studio',
    domain: 'Web Development',
    location: 'Bengaluru',
    stipend: 15000,
    duration: '3 Months',
    description: 'Build responsive user interfaces using HTML, CSS, JavaScript, and modern REST API integrations.',
    skills: ['HTML', 'CSS', 'JavaScript', 'Responsive Design']
  },
  {
    title: 'Backend Node.js Intern',
    company: 'CloudBridge Tech',
    domain: 'Web Development',
    location: 'Remote',
    stipend: 18000,
    duration: '6 Months',
    description: 'Assist in designing RESTful endpoints, database schemas, and server-side validation with Node.js and Express.',
    skills: ['Node.js', 'Express.js', 'SQLite', 'REST APIs']
  },
  {
    title: 'Python Backend Developer Intern',
    company: 'PyCore Solutions',
    domain: 'Python Development',
    location: 'Hyderabad',
    stipend: 16000,
    duration: '4 Months',
    description: 'Develop automation scripts, data pipelines, and backend microservices using Python.',
    skills: ['Python', 'Flask', 'SQL', 'Git']
  },
  {
    title: 'Java Software Engineering Intern',
    company: 'EnterpriseGrid Systems',
    domain: 'Java Development',
    location: 'Pune',
    stipend: 20000,
    duration: '6 Months',
    description: 'Work with the core Java team to build and test scalable enterprise modules and REST services.',
    skills: ['Java', 'Spring Boot', 'MySQL', 'OOP']
  },
  {
    title: 'Data Science & Analytics Intern',
    company: 'InsightPulse Analytics',
    domain: 'Data Science',
    location: 'Mumbai',
    stipend: 22000,
    duration: '6 Months',
    description: 'Clean datasets, perform exploratory data analysis, and build visual dashboards for business insights.',
    skills: ['Python', 'Pandas', 'NumPy', 'Data Visualization']
  },
  {
    title: 'UI/UX Design Intern',
    company: 'DesignHive Labs',
    domain: 'UI/UX Design',
    location: 'Remote',
    stipend: 12000,
    duration: '3 Months',
    description: 'Create wireframes, interactive prototypes, and user-friendly design systems for web applications.',
    skills: ['Figma', 'Wireframing', 'Prototyping', 'User Research']
  },
  {
    title: 'Cyber Security Analyst Intern',
    company: 'ShieldNet Security',
    domain: 'Cyber Security',
    location: 'Chennai',
    stipend: 19000,
    duration: '4 Months',
    description: 'Assist security engineers in vulnerability assessments, log monitoring, and OWASP security testing.',
    skills: ['Network Security', 'Linux', 'OWASP', 'Vulnerability Scanning']
  },
  {
    title: 'Digital Marketing Intern',
    company: 'GrowthSpark Agency',
    domain: 'Digital Marketing',
    location: 'Delhi',
    stipend: 10000,
    duration: '3 Months',
    description: 'Plan social media campaigns, optimize SEO content, and analyze website traffic metrics.',
    skills: ['SEO', 'Content Marketing', 'Google Analytics', 'Social Media']
  },
  {
    title: 'Machine Learning Research Intern',
    company: 'NeuroScale AI',
    domain: 'Machine Learning',
    location: 'Bengaluru',
    stipend: 25000,
    duration: '6 Months',
    description: 'Train, evaluate, and fine-tune supervised machine learning models on structured datasets.',
    skills: ['Python', 'Scikit-learn', 'TensorFlow', 'Linear Algebra']
  },
  {
    title: 'Full Stack Web Intern',
    company: 'BrightPath Software',
    domain: 'Web Development',
    location: 'Kochi',
    stipend: 14000,
    duration: '4 Months',
    description: 'Collaborate on frontend layouts and backend API routes for student portal projects.',
    skills: ['HTML', 'CSS', 'JavaScript', 'Express.js']
  },
  {
    title: 'Python Automation Intern',
    company: 'AutoFlow Technologies',
    domain: 'Python Development',
    location: 'Remote',
    stipend: 13000,
    duration: '3 Months',
    description: 'Write Python scripts to automate testing workflows, file processing, and scheduled reporting.',
    skills: ['Python', 'Automation', 'APIs', 'Scripting']
  },
  {
    title: 'Applied AI & ML Intern',
    company: 'Visionary Labs',
    domain: 'Machine Learning',
    location: 'Hyderabad',
    stipend: 24000,
    duration: '5 Months',
    description: 'Support model preprocessing, feature engineering, and accuracy benchmarking for NLP tasks.',
    skills: ['Python', 'NLP', 'PyTorch', 'Data Preprocessing']
  }
];

/**
 * Inserts sample internship records without creating duplicate entries.
 */
function seedDatabase() {
  initializeDatabase();

  const checkExistingStmt = db.prepare(
    'SELECT id FROM internships WHERE LOWER(title) = LOWER(?) AND LOWER(company) = LOWER(?)'
  );

  const insertStmt = db.prepare(`
    INSERT INTO internships (title, company, domain, location, stipend, duration, description, skills)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let insertedCount = 0;
  let skippedCount = 0;

  // Wrap inserts in a transaction so all records are seeded atomically
  const runSeedTransaction = db.transaction((records) => {
    for (const item of records) {
      const existing = checkExistingStmt.get(item.title, item.company);
      if (existing) {
        skippedCount += 1;
        continue;
      }

      insertStmt.run(
        item.title,
        item.company,
        item.domain,
        item.location,
        item.stipend,
        item.duration,
        item.description,
        JSON.stringify(item.skills)
      );
      insertedCount += 1;
    }
  });

  runSeedTransaction(sampleInternships);

  console.log(`Seed complete: ${insertedCount} inserted, ${skippedCount} already existed (skipped).`);
}

// Run seeding when this file is executed directly via `node data/seed.js`
if (require.main === module) {
  try {
    seedDatabase();
  } catch (error) {
    console.error('Failed to seed database:', error.message);
    process.exitCode = 1;
  } finally {
    db.close();
  }
}

module.exports = {
  sampleInternships,
  seedDatabase
};

