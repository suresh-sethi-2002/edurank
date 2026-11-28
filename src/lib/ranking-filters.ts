import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type RankingFilterInfo = {
  slug: string;
  category: "course" | "city" | "type";
  name: string;
  title: string;
  h1: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  where: Prisma.CollegeWhereInput;
};

export const staticFilterSlugs: Record<string, Omit<RankingFilterInfo, "slug">> = {
  btech: {
    category: "course",
    name: "B.Tech Engineering",
    title: "Top B.Tech & Engineering Colleges in Odisha",
    h1: "Top Engineering (B.Tech) Colleges in Odisha",
    description: "Compare the leading engineering institutes and universities in Odisha offering B.Tech and M.Tech programs with verified placement statistics and fees.",
    metaTitle: "Top B.Tech Colleges in Odisha - Rankings, Fees & Placements",
    metaDescription: "Find and compare the top B.Tech and engineering colleges in Odisha. View Study Odisha rankings, fee structures, cutoff scores, and placement statistics.",
    where: {
      isPublished: true,
      courses: {
        some: {
          OR: [
            { name: { contains: "B.Tech", mode: "insensitive" } },
            { name: { contains: "Engineering", mode: "insensitive" } }
          ]
        }
      }
    }
  },
  "b-tech": {
    category: "course",
    name: "B.Tech",
    title: "Top B.Tech Colleges in Odisha",
    h1: "Top B.Tech Colleges in Odisha",
    description: "Explore the best B.Tech colleges across Odisha offering Computer Science, Electrical, Mechanical, and Civil engineering branches.",
    metaTitle: "Top B.Tech Colleges in Odisha - Rankings, Fees & Admissions",
    metaDescription: "Explore the best B.Tech colleges in Odisha with Study Odisha rankings, accreditation grades, tuition fees, and placements.",
    where: {
      isPublished: true,
      courses: { some: { name: { contains: "B.Tech", mode: "insensitive" } } }
    }
  },
  mbbs: {
    category: "course",
    name: "MBBS & Medical",
    title: "Top Medical & MBBS Colleges in Odisha",
    h1: "Top Medical (MBBS) Colleges in Odisha",
    description: "Discover premier medical colleges and hospitals in Odisha offering MBBS, BDS, and allied health sciences programs.",
    metaTitle: "Top MBBS & Medical Colleges in Odisha - Rankings & Fees",
    metaDescription: "Compare the best medical and MBBS colleges in Odisha. View NIRF rankings, seat matrix, annual fees, and NEET admission information.",
    where: {
      isPublished: true,
      courses: {
        some: {
          OR: [
            { name: { contains: "MBBS", mode: "insensitive" } },
            { name: { contains: "Medical", mode: "insensitive" } }
          ]
        }
      }
    }
  },
  medical: {
    category: "course",
    name: "Medical",
    title: "Top Medical Colleges in Odisha",
    h1: "Top Medical Colleges in Odisha",
    description: "Browse recognized medical colleges and health science institutes across Odisha with entrance criteria and hospital facilities.",
    metaTitle: "Top Medical Colleges in Odisha - Rankings & Seat Matrix",
    metaDescription: "Find top medical colleges in Odisha. Check government vs private seat allocations, fees, and Study Odisha rankings.",
    where: {
      isPublished: true,
      courses: {
        some: {
          OR: [
            { name: { contains: "MBBS", mode: "insensitive" } },
            { name: { contains: "Medical", mode: "insensitive" } },
            { name: { contains: "B.Sc", mode: "insensitive" } }
          ]
        }
      }
    }
  },
  mba: {
    category: "course",
    name: "MBA & Management",
    title: "Top MBA & Business Schools in Odisha",
    h1: "Top MBA Colleges in Odisha",
    description: "Explore top business schools and management institutes in Odisha offering MBA and PGDM programs with placement metrics.",
    metaTitle: "Top MBA Colleges in Odisha - Rankings, Fees & Average Package",
    metaDescription: "Compare top MBA colleges in Odisha. View placement packages, course fees, CAT/MAT/OJEE cutoffs, and institute ratings.",
    where: {
      isPublished: true,
      courses: { some: { name: { contains: "MBA", mode: "insensitive" } } }
    }
  },
  mca: {
    category: "course",
    name: "MCA",
    title: "Top MCA Colleges in Odisha",
    h1: "Top MCA Colleges in Odisha",
    description: "Find leading colleges in Odisha offering Master of Computer Applications (MCA) with software development and IT placements.",
    metaTitle: "Top MCA Colleges in Odisha - Rankings & Placement Records",
    metaDescription: "Explore the top colleges in Odisha offering Master of Computer Applications (MCA). View course eligibility, fees, and campus recruiters.",
    where: {
      isPublished: true,
      courses: { some: { name: { contains: "MCA", mode: "insensitive" } } }
    }
  },
  bsc: {
    category: "course",
    name: "B.Sc",
    title: "Top B.Sc Colleges in Odisha",
    h1: "Top B.Sc Colleges in Odisha",
    description: "Browse undergraduate Bachelor of Science colleges in Odisha offering physics, chemistry, biology, math, and healthcare programs.",
    metaTitle: "Top B.Sc Colleges in Odisha - Rankings, Fees & Specializations",
    metaDescription: "Find the best Bachelor of Science (B.Sc) colleges in Odisha. Compare specializations, admission eligibility, and Study Odisha rankings.",
    where: {
      isPublished: true,
      courses: { some: { name: { contains: "B.Sc", mode: "insensitive" } } }
    }
  },
  government: {
    category: "type",
    name: "Government Colleges",
    title: "Top Government Colleges in Odisha",
    h1: "Top Government Colleges in Odisha",
    description: "Browse premier state and central government universities and colleges across Odisha with affordable fees and high academic standards.",
    metaTitle: "Top Government Colleges in Odisha - Rankings, Fees & Cutoffs",
    metaDescription: "Explore top government colleges and universities in Odisha. Compare institute rankings, affordable fees, cutoff marks, and admissions.",
    where: {
      isPublished: true,
      type: { equals: "Government", mode: "insensitive" }
    }
  },
  private: {
    category: "type",
    name: "Private Colleges",
    title: "Top Private Colleges in Odisha",
    h1: "Top Private Colleges in Odisha",
    description: "Compare leading private colleges and universities in Odisha known for state-of-the-art campus infrastructure and top placement drives.",
    metaTitle: "Top Private Colleges in Odisha - Rankings, Fees & Placements",
    metaDescription: "Discover the top private colleges and universities in Odisha with modern campus facilities, high placement packages, and quality academics.",
    where: {
      isPublished: true,
      type: { equals: "Private", mode: "insensitive" }
    }
  },
  autonomous: {
    category: "type",
    name: "Autonomous Colleges",
    title: "Top Autonomous Colleges in Odisha",
    h1: "Top Autonomous Colleges in Odisha",
    description: "Find UGC-recognized autonomous colleges in Odisha offering flexible curricula, degree courses, and accredited faculties.",
    metaTitle: "Top Autonomous Colleges in Odisha - Rankings & Courses",
    metaDescription: "Compare the leading autonomous colleges in Odisha. View degree programs, accreditation grades, fee details, and student ratings.",
    where: {
      isPublished: true,
      autonomous: true
    }
  },
  "deemed-university": {
    category: "type",
    name: "Deemed Universities",
    title: "Top Deemed Universities in Odisha",
    h1: "Top Deemed Universities in Odisha",
    description: "Explore deemed-to-be universities in Odisha with comprehensive campus facilities, international partnerships, and high research output.",
    metaTitle: "Top Deemed Universities in Odisha - Rankings & Admissions",
    metaDescription: "Explore deemed universities in Odisha. Compare academic rankings, research facilities, fee structures, and placement records.",
    where: {
      isPublished: true,
      type: { equals: "Deemed University", mode: "insensitive" }
    }
  },
  bhubaneswar: {
    category: "city",
    name: "Bhubaneswar",
    title: "Top Colleges in Bhubaneswar",
    h1: "Top Colleges in Bhubaneswar",
    description: "Discover higher education institutions, engineering universities, and medical schools located in Bhubaneswar, the education hub of Odisha.",
    metaTitle: "Top Colleges in Bhubaneswar 2026 - Rankings, Fees & Placements",
    metaDescription: "Find and compare top engineering, medical, and management colleges in Bhubaneswar, Odisha. Explore fees, NAAC grades, and placements.",
    where: {
      isPublished: true,
      city: { equals: "Bhubaneswar", mode: "insensitive" }
    }
  },
  cuttack: {
    category: "city",
    name: "Cuttack",
    title: "Top Colleges in Cuttack",
    h1: "Top Colleges in Cuttack",
    description: "Explore premier educational institutes, law universities, and medical colleges located in the historic city of Cuttack, Odisha.",
    metaTitle: "Top Colleges in Cuttack 2026 - Rankings, Fees & Courses",
    metaDescription: "Browse top colleges and universities located in Cuttack, Odisha. View courses, fee details, cutoffs, and verified rankings.",
    where: {
      isPublished: true,
      city: { equals: "Cuttack", mode: "insensitive" }
    }
  },
  rourkela: {
    category: "city",
    name: "Rourkela",
    title: "Top Colleges in Rourkela",
    h1: "Top Colleges in Rourkela",
    description: "Find top engineering institutes and colleges in Rourkela, Sundargarh district, including national institutes of technology.",
    metaTitle: "Top Colleges in Rourkela - Rankings & Placements",
    metaDescription: "Explore top colleges and institutes in Rourkela, Odisha. Compare programs, faculty, fees, and campus placement details.",
    where: {
      isPublished: true,
      city: { equals: "Rourkela", mode: "insensitive" }
    }
  },
  sambalpur: {
    category: "city",
    name: "Sambalpur",
    title: "Top Colleges in Sambalpur",
    h1: "Top Colleges in Sambalpur",
    description: "Explore reputed universities and medical colleges in Sambalpur, western Odisha's primary educational destination.",
    metaTitle: "Top Colleges in Sambalpur - Rankings & Courses",
    metaDescription: "Find colleges and universities in Sambalpur, Odisha. Compare degrees, admission process, and Study Odisha rankings.",
    where: {
      isPublished: true,
      city: { equals: "Sambalpur", mode: "insensitive" }
    }
  },
  berhampur: {
    category: "city",
    name: "Berhampur",
    title: "Top Colleges in Berhampur",
    h1: "Top Colleges in Berhampur",
    description: "Browse recognized universities and degree colleges located in Berhampur (Brahmapur), southern Odisha.",
    metaTitle: "Top Colleges in Berhampur - Rankings & Fees",
    metaDescription: "Compare top colleges and institutes in Berhampur, Ganjam, Odisha. View courses, rankings, and fee structures.",
    where: {
      isPublished: true,
      city: { equals: "Berhampur", mode: "insensitive" }
    }
  },
  balasore: {
    category: "city",
    name: "Balasore",
    title: "Top Colleges in Balasore",
    h1: "Top Colleges in Balasore",
    description: "Find government and private degree colleges in Balasore, northern Odisha with course listings and fees.",
    metaTitle: "Top Colleges in Balasore - Rankings & Admissions",
    metaDescription: "Explore accredited colleges and degree institutions in Balasore, Odisha with Study Odisha rankings.",
    where: {
      isPublished: true,
      city: { equals: "Balasore", mode: "insensitive" }
    }
  }
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export async function resolveRankingFilter(filterSlug: string): Promise<RankingFilterInfo | null> {
  const normalized = filterSlug.toLowerCase().trim();
  if (staticFilterSlugs[normalized]) {
    return {
      slug: normalized,
      ...staticFilterSlugs[normalized]
    };
  }

  // Dynamic check: see if a course name matches this slug
  const courses = await prisma.course.findMany({
    select: { name: true },
    distinct: ["name"]
  });

  const matchingCourse = courses.find((c) => slugify(c.name) === normalized);
  if (matchingCourse) {
    const courseName = matchingCourse.name;
    return {
      slug: normalized,
      category: "course",
      name: courseName,
      title: `Top Colleges Offering ${courseName} in Odisha`,
      h1: `Colleges Offering ${courseName} in Odisha`,
      description: `Explore published Odisha colleges and universities offering ${courseName} with fees, eligibility, and Study Odisha rankings.`,
      metaTitle: `Top Colleges for ${courseName} in Odisha - Rankings & Fees`,
      metaDescription: `Find Odisha colleges offering ${courseName}. Compare fees, seat intake, placement records, and accreditation.`,
      where: {
        isPublished: true,
        courses: {
          some: {
            name: { equals: courseName, mode: "insensitive" }
          }
        }
      }
    };
  }

  // Dynamic check: see if a city name matches this slug
  const collegesWithCity = await prisma.college.findMany({
    where: { isPublished: true },
    select: { city: true },
    distinct: ["city"]
  });

  const matchingCity = collegesWithCity.find((c) => c.city && slugify(c.city) === normalized);
  if (matchingCity && matchingCity.city) {
    const cityName = matchingCity.city;
    return {
      slug: normalized,
      category: "city",
      name: cityName,
      title: `Top Colleges in ${cityName}`,
      h1: `Top Colleges in ${cityName}`,
      description: `Browse colleges and universities located in ${cityName}, Odisha with verified Study Odisha rankings and course details.`,
      metaTitle: `Top Colleges in ${cityName} - Rankings, Courses & Fees`,
      metaDescription: `Discover and compare top colleges in ${cityName}, Odisha. View available courses, fees, placements, and ratings.`,
      where: {
        isPublished: true,
        city: { equals: cityName, mode: "insensitive" }
      }
    };
  }

  return null;
}
