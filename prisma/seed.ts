import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.college.deleteMany();
  await prisma.academicTool.deleteMany();
  await prisma.article.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.siteSetting.deleteMany();

  const colleges = [
    {
      name: "KIIT University",
      slug: "kiit-university",
      shortName: "KIIT",
      type: "DEEMED",
      city: "Bhubaneswar",
      annualFees: 180000,
      placementRate: 94,
      avgCgpa: 8.2,
      rankingScore: 96.4,
      rank: 1,
      naacGrade: "A++",
      logoEmoji: "K",
      website: "https://kiit.ac.in",
      establishedYear: 1992,
      studentCount: 30000,
      isFeatured: true,
      description:
        "Kalinga Institute of Industrial Technology is a leading deemed university in Bhubaneswar with strong placement outcomes, modern infrastructure, and a broad range of professional programs.",
      courses: ["B.Tech", "M.Tech", "MBA", "MCA"]
    },
    {
      name: "OUTR Bhubaneswar",
      slug: "outr-bhubaneswar",
      shortName: "OUTR",
      type: "GOVERNMENT",
      city: "Bhubaneswar",
      annualFees: 95000,
      placementRate: 88,
      avgCgpa: 7.9,
      rankingScore: 91.2,
      rank: 2,
      naacGrade: "A",
      logoEmoji: "O",
      website: "https://outr.ac.in",
      establishedYear: 1956,
      studentCount: 8000,
      isFeatured: true,
      description:
        "Odisha University of Technology and Research is a prominent government technical university known for engineering, technology, and applied science education.",
      courses: ["B.Tech", "M.Tech", "MBA"]
    },
    {
      name: "CET Bhubaneswar",
      slug: "cet-bhubaneswar",
      shortName: "CET",
      type: "GOVERNMENT",
      city: "Bhubaneswar",
      annualFees: 72000,
      placementRate: 85,
      avgCgpa: 7.6,
      rankingScore: 88.6,
      rank: 3,
      naacGrade: "A",
      logoEmoji: "C",
      website: "https://cet.edu.in",
      establishedYear: 1956,
      studentCount: 5000,
      isFeatured: true,
      description:
        "College of Engineering and Technology is one of Odisha's established engineering institutions with a strong academic base and affordable education.",
      courses: ["B.Tech", "M.Tech"]
    },
    {
      name: "GIET University",
      slug: "giet-university",
      shortName: "GIET",
      type: "PRIVATE",
      city: "Gunupur",
      annualFees: 120000,
      placementRate: 82,
      avgCgpa: 7.4,
      rankingScore: 84.3,
      rank: 4,
      naacGrade: "A",
      logoEmoji: "G",
      website: "https://giet.edu",
      establishedYear: 1997,
      studentCount: 12000,
      description:
        "GIET University is a private university in southern Odisha offering engineering, management, computer applications, and allied programs.",
      courses: ["B.Tech", "MBA", "BCA", "MCA"]
    },
    {
      name: "Silicon University",
      slug: "silicon-university",
      shortName: "Silicon",
      type: "PRIVATE",
      city: "Bhubaneswar",
      annualFees: 135000,
      placementRate: 80,
      avgCgpa: 7.3,
      rankingScore: 82.7,
      rank: 5,
      naacGrade: "A",
      logoEmoji: "S",
      website: "https://silicon.ac.in",
      establishedYear: 2003,
      studentCount: 9000,
      description:
        "Silicon University offers industry-aligned technical programs with a practical learning culture and placement support.",
      courses: ["B.Tech", "M.Tech", "MBA", "BCA"]
    }
  ];

  for (const college of colleges) {
    const { courses, placementRate, avgCgpa, ...data } = college;
    
    // Calculate sample ratings for the new schema
    const overallRating = 4.5;
    const placementRating = 4.2;
    const facilityRating = 4.8;
    
    await prisma.college.create({
      data: {
        ...data,
        overallRating,
        placementRating,
        facilityRating,
        autonomous: college.type === "DEEMED" || college.type === "PRIVATE",
        courses: {
          create: courses.map((name) => ({ name, duration: "4 Years", fees: data.annualFees }))
        },
        facilities: {
          create: [
            {
              hostel: true, labs: true, library: true, wifi: true, sports: true, cafeteria: true, medical: true
            }
          ]
        },
        gallery: {
          create: [
            { imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600", caption: "Campus" },
            { imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=600", caption: "Library" }
          ]
        },
        reviews: {
          create: [
            { userName: "Student", userCourse: "B.Tech CSE", overallRating: 4.5, reviewText: "Great infrastructure and placements." }
          ]
        },
        placements: {
          create: [
            { year: 2024, averagePackage: 6.5, highestPackage: 42, placementRate: placementRate, topRecruiters: "TCS, Infosys" }
          ]
        },
        faqs: {
          create: [
            { question: `What is the placement rate of ${college.name}?`, answer: `${college.name} has an estimated placement rate of ${placementRate}%.` },
            { question: `Where is ${college.name} located?`, answer: `${college.name} is located in ${college.city}, Odisha.` }
          ]
        }
      }
    });
  }

  await prisma.academicTool.createMany({
    data: [
      {
        key: "cgpa",
        name: "CGPA Calculator",
        slug: "cgpa-calculator",
        description: "Calculate cumulative GPA from credits and grades.",
        content:
          "Use the CGPA calculator to enter each subject credit and grade. The tool multiplies grade points by credits, totals the weighted points, and divides by total credits. This page can be edited from the admin panel just like a blog article.",
        category: "Calculator",
        icon: "BarChart3",
        accentColor: "#2563eb",
        sortOrder: 1,
        metaTitle: "CGPA Calculator for Odisha Students",
        metaDescription: "Free CGPA calculator with credit and grade inputs for Odisha college students.",
        publishedAt: new Date("2026-04-01")
      },
      {
        key: "sgpa",
        name: "SGPA Calculator",
        slug: "sgpa-calculator",
        description: "Calculate semester-wise GPA instantly.",
        content:
          "The SGPA calculator helps students estimate semester performance using credits and grades. Add all papers from a semester, choose the grade, and calculate a credit-weighted SGPA.",
        category: "Calculator",
        icon: "LineChart",
        accentColor: "#059669",
        sortOrder: 2,
        metaTitle: "SGPA Calculator",
        metaDescription: "Calculate semester GPA using credits and grades.",
        publishedAt: new Date("2026-04-01")
      },
      {
        key: "percentage",
        name: "Percentage Converter",
        slug: "percentage-converter",
        description: "Convert CGPA to percentage for college forms.",
        content:
          "Many forms ask for percentage even when universities publish CGPA. This converter uses the common CGPA multiplied by 9.5 method as a quick estimate. Always confirm the official formula from your university.",
        category: "Converter",
        icon: "Calculator",
        accentColor: "#f97316",
        sortOrder: 3,
        metaTitle: "CGPA to Percentage Converter",
        metaDescription: "Convert CGPA to approximate percentage for admission and exam forms.",
        publishedAt: new Date("2026-04-01")
      },
      {
        key: "resume",
        name: "Resume Builder",
        slug: "resume-builder",
        description: "Build a clean student resume from guided inputs.",
        content:
          "The resume builder gives students a structured way to prepare a simple academic resume with contact details, college information, objective, and skills.",
        category: "Career",
        icon: "FileText",
        accentColor: "#7c3aed",
        sortOrder: 4,
        metaTitle: "Student Resume Builder",
        metaDescription: "Build a clean fresher resume for college placements and internships.",
        publishedAt: new Date("2026-04-01")
      },
      {
        key: "age",
        name: "Age Calculator",
        slug: "age-calculator",
        description: "Calculate exact age for exam and admission forms.",
        content:
          "Use the age calculator to calculate years and months from date of birth. This is helpful for admission, scholarship, and exam eligibility checks.",
        category: "Utility",
        icon: "CalendarDays",
        accentColor: "#dc2626",
        sortOrder: 5,
        metaTitle: "Age Calculator",
        metaDescription: "Calculate exact age from date of birth for forms and eligibility checks.",
        publishedAt: new Date("2026-04-01")
      }
    ]
  });

  await prisma.article.createMany({
    data: [
      {
        title: "Top Engineering Colleges in Odisha",
        slug: "top-engineering-colleges-odisha",
        excerpt: "A practical guide to the best engineering colleges in Odisha by placement, fees, and academic profile.",
        content:
          "Use ranking score, course availability, placement rate, fees, city preference, and accreditation together before shortlisting colleges. Study Odisha keeps the data structured so students can compare colleges quickly.",
        category: "Rankings",
        authorName: "Study Odisha Editorial",
        status: "PUBLISHED",
        coverIcon: "Trophy",
        coverImage: "",
        views: 12400,
        metaTitle: "Top Engineering Colleges in Odisha | Study Odisha",
        metaDescription: "Compare top engineering colleges in Odisha by ranking score, fees, placement, accreditation, and courses.",
        metaKeywords: "engineering colleges Odisha, top colleges Odisha, college rankings",
        language: "English",
        isActive: true,
        publishedAt: new Date("2026-04-15")
      },
      {
        title: "How to Calculate CGPA",
        slug: "how-to-calculate-cgpa",
        excerpt: "Learn the credit-weighted CGPA method used by most universities and use the free calculator.",
        content:
          "Multiply each subject grade point by credit, add all weighted points, and divide by total credits. This gives a fair credit-weighted CGPA.",
        category: "Tools Guides",
        authorName: "Study Odisha Editorial",
        status: "PUBLISHED",
        coverIcon: "Calculator",
        coverImage: "",
        views: 8900,
        metaTitle: "How to Calculate CGPA | Study Odisha",
        metaDescription: "Step-by-step CGPA calculation guide with a free academic calculator for students.",
        metaKeywords: "CGPA calculator, calculate CGPA, academic tools",
        language: "English",
        isActive: true,
        publishedAt: new Date("2026-03-21")
      },
      {
        title: "Best Career Options After B.Tech in Odisha",
        slug: "career-options-after-btech",
        excerpt: "Explore jobs, higher studies, government exams, and startup paths after engineering.",
        content:
          "Students can explore campus placements, GATE, public sector exams, MBA, MCA-adjacent specializations, startup roles, and local technology opportunities.",
        category: "Career",
        authorName: "Study Odisha Editorial",
        status: "PUBLISHED",
        coverIcon: "BriefcaseBusiness",
        coverImage: "",
        views: 6700,
        metaTitle: "Career Options After B.Tech in Odisha | Study Odisha",
        metaDescription: "A student-focused guide to career paths after B.Tech for Odisha engineering graduates.",
        metaKeywords: "career after BTech, Odisha engineering jobs, higher studies",
        language: "English",
        isActive: true,
        publishedAt: new Date("2026-02-10")
      }
    ]
  });

  await prisma.newsletterSubscriber.createMany({
    data: [
      { email: "student@example.com" },
      { email: "rahul.panda@example.com" },
      { email: "priya.m@example.com" }
    ]
  });

  await prisma.siteSetting.createMany({
    data: [
      { key: "siteName", value: "Study Odisha" },
      { key: "tagline", value: "Smart Tools, Trusted Rankings & Career Guidance for Odisha Students" },
      { key: "contactEmail", value: "contact@studyodisha.in" },
      { key: "analyticsId", value: "" }
    ]
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
