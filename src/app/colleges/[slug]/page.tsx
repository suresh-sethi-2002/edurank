import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { CollegeProfileSections } from "@/components/CollegeProfileSections";
import { CollegeLogo } from "@/components/CollegeLogo";
import { collegeInformationSchema } from "@/lib/college-information";
import { comparisonHref } from "@/lib/college-compare";
import { averageStudentRating } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const college = await prisma.college.findFirst({ where: { slug, isPublished: true } });
  if (!college) return buildMetadata({ title: "College Not Found" });
  return buildMetadata({
    path: `/colleges/${college.slug}`,
    title: `${college.name} Ranking, Fees, Courses and Placement`,
    description: `Explore ${college.name} in ${college.city}, including its Study Odisha ranking, courses, fees, placements, and admission information.`
  });
}

export default async function CollegePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const college = await prisma.college.findFirst({
    where: { slug, isPublished: true },
    include: { 
      courses: true, 
      faqs: true,
      facilities: true,
      gallery: true,
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
      placements: { orderBy: { year: "desc" } },
    }
  });

  if (!college) notFound();
  const information = collegeInformationSchema.safeParse(college.publicInformation);
  const rating = averageStudentRating(college.reviews);
  const campusImage = college.bannerUrl || college.gallery[0]?.imageUrl;
  const facts = [
    [college.city, college.state].filter(Boolean).join(", "),
    college.establishedYear ? `Established ${college.establishedYear}` : null,
    college.affiliatedTo ? `Affiliated with ${college.affiliatedTo}` : null,
    college.approvedBy ? `Approved by ${college.approvedBy}` : null
  ].filter((fact): fact is string => Boolean(fact));

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollegeOrUniversity",
          name: college.name,
          url: absoluteUrl(`/colleges/${college.slug}`),
          description: college.description || undefined,
          telephone: college.phone || undefined,
          email: college.email || undefined,
          logo: college.logoUrl ? (college.logoUrl.startsWith("http") ? college.logoUrl : absoluteUrl(college.logoUrl)) : undefined,
          image: campusImage ? (campusImage.startsWith("http") ? campusImage : absoluteUrl(campusImage)) : undefined,
          address: {
            "@type": "PostalAddress",
            streetAddress: college.address || undefined,
            addressLocality: college.city,
            addressRegion: college.state,
            postalCode: college.pinCode || undefined,
            addressCountry: "IN"
          },
          sameAs: college.website ? [college.website] : [],
          ...(rating !== undefined && college.reviews.length > 0
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: rating.toFixed(1),
                  reviewCount: college.reviews.length,
                  bestRating: "5",
                  worstRating: "1"
                }
              }
            : {})
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: absoluteUrl("/")
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Colleges",
              item: absoluteUrl("/rankings")
            },
            {
              "@type": "ListItem",
              position: 3,
              name: college.name,
              item: absoluteUrl(`/colleges/${college.slug}`)
            }
          ]
        }}
      />
      {college.faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: college.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer
              }
            }))
          }}
        />
      )}
      <main className="college-profile-page">
        <header className="college-profile-hero" data-has-image={Boolean(campusImage)}>
          {campusImage && <img className="college-profile-cover" src={campusImage} alt="" />}
          <div className="container college-profile-hero-inner">
            <nav aria-label="Breadcrumb" className="college-profile-breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/rankings">Colleges</Link>
            </nav>
            <div className="college-profile-identity">
              <CollegeLogo college={college} />
              <div>
                <h1>{college.name}</h1>
                <ul className="college-profile-facts">
                  {facts.map((fact) => <li key={fact}>{fact}</li>)}
                </ul>
                <div className="college-profile-badges">
                  {college.type && <span>{college.type}</span>}
                  {college.autonomous && <span>Autonomous</span>}
                  {college.naacGrade && <span>NAAC {college.naacGrade}</span>}
                  {college.showInRanking && college.rank > 0 && <span>Study Odisha #{college.rank} · {college.rankingYear}</span>}
                </div>
              </div>
              {rating !== undefined && (
                <a href="#college-panel-reviews" className="college-profile-rating">
                  <strong><span aria-hidden="true">★ </span>{rating.toFixed(1)} / 5</strong>
                  <span>{college.reviews.length} {college.reviews.length === 1 ? "student review" : "student reviews"}</span>
                </a>
              )}
            </div>
            <div className="college-profile-actions">
              <Link href={comparisonHref([{ slug: college.slug }])} className="btn btn-primary">Compare college</Link>
              {college.admissionLink && <a href={college.admissionLink} target="_blank" rel="noreferrer" className="btn btn-outline">Apply on official site</a>}
              {college.brochureUrl && <a href={college.brochureUrl} target="_blank" rel="noreferrer" className="btn btn-outline">Download brochure</a>}
              {(college.phone || college.email || college.address || college.pinCode || college.website) && <a href="#college-contact" className="btn btn-outline">Contact details</a>}
            </div>
          </div>
        </header>
        <CollegeProfileSections college={college} information={information.success ? information.data : {}} />
      </main>
      <Footer />
    </>
  );
}
