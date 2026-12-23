import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CAMPUS_IMAGES, collegeData } from "../data/collegeData";
import type { PageRoute } from "../types/college";
import { SmartImage } from "./SmartImage";

interface HomeViewProps {
  onNavigate: (route: PageRoute) => void;
  onAskQuestion: (question: string) => void;
}

const DIRECTORY_ITEMS: Array<{
  num: string;
  title: string;
  description: string;
  meta: string;
  route: PageRoute;
}> = [
  {
    num: "01",
    title: "Courses & Programs",
    description:
      "Explore 10 undergraduate, postgraduate, and diploma programs across computing, engineering, design, and management.",
    meta: "10 Programs · UG / PG / Diploma",
    route: "courses",
  },
  {
    num: "02",
    title: "Admissions",
    description:
      "Review our five-step application process, entrance exam schedule, eligibility thresholds, and document checklist.",
    meta: "Round 2 closes July 12, 2027",
    route: "admissions",
  },
  {
    num: "03",
    title: "Tuition & Fees",
    description:
      "Clear annual tuition breakdowns, housing plans, merit scholarships, and an interactive total-cost estimator.",
    meta: "Scholarships up to 50%",
    route: "fees",
  },
  {
    num: "04",
    title: "Examinations",
    description:
      "Access upcoming mid-semester, practical, and end-semester dates, our 10-point grading scale, and hall ticket rules.",
    meta: "75% attendance policy",
    route: "exams",
  },
  {
    num: "05",
    title: "Campus Facilities",
    description:
      "Tour our skylit central library, GPU computing labs, student residences, athletic complex, and Birchwood Auditorium.",
    meta: "48-acre residential campus",
    route: "facilities",
  },
  {
    num: "06",
    title: "Contact Directory",
    description:
      "Direct phone numbers, email addresses, visiting hours, and an inquiry form for every administrative department.",
    meta: "Mon–Sat · 08:00–20:00",
    route: "contact",
  },
];

export function HomeView({ onNavigate, onAskQuestion }: HomeViewProps) {
  const { college, quickFaqs, suggestedQuestions, announcements } = collegeData;
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [noticeFilter, setNoticeFilter] = useState<
    "All" | "Admissions" | "Exams" | "Events"
  >("All");

  const visibleAnnouncements =
    noticeFilter === "All"
      ? announcements
      : announcements.filter((a) => a.category === noticeFilter);

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-12">
        <div className="flex justify-center mb-8 sm:mb-10">
          <img
            src={CAMPUS_IMAGES.logo}
            alt="Alderbrook Engineering College (AEC) Official Emblem"
            referrerPolicy="no-referrer"
            className="w-36 h-36 sm:w-44 sm:h-44 object-contain mix-blend-multiply"
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#565B65]">
              {college.accreditation} · Est. {college.founded}
            </p>
            <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.25rem)] leading-[1.08] font-semibold tracking-tight text-[#181A1F] text-balance">
              {college.fullName}
            </h1>
            <div className="space-y-2.5 text-[15px] leading-relaxed text-[#565B65] max-w-lg">
              <p className="font-bold font-[Arial] not-italic text-[15px] text-[#181A1F]/90">
                &ldquo;Empowering Minds, Shaping Futures Through Excellence in Education.&rdquo;
              </p>
              <p className="font-[Arial] font-bold text-[15px]">
                &ldquo;Your Future Begins Here &ndash; Learn, Grow, Succeed.&rdquo;
              </p>
              <p className="font-[Arial] font-bold">
                &ldquo;Building Bright Futures Through Quality Education.&rdquo;
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate("courses")}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
              >
                Explore Programs
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E4E2DC] bg-[#F4F3EF]">
              <SmartImage
                src={CAMPUS_IMAGES.hero}
                alt="Alderbrook College main limestone courtyard and academic buildings in morning light"
                fallbackLabel="Alderbrook College Main Quad"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width Operational Utility & Fact Strip */}
        <div className="mt-10 pt-8 border-t border-[#E4E2DC] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#181A1F]">
              {college.studentCount}
            </p>
            <p className="mt-1 text-sm text-[#565B65]">Enrolled students</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#181A1F]">
              {college.placementRate}
            </p>
            <p className="mt-1 text-sm text-[#565B65]">2025 placement rate</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#181A1F]">
              {college.averagePackage}
            </p>
            <p className="mt-1 text-sm text-[#565B65]">Average starting salary</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#181A1F]">
              {college.campusSize}
            </p>
            <p className="mt-1 text-sm text-[#565B65]">Residential campus</p>
          </div>
        </div>
      </section>

      {/* AI FAQ Advisor Gateway */}
      <section className="bg-[#EEF2F8]/70 border-y border-[#E4E2DC]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-medium text-[#1B3B6F]">
                Instant Helpdesk
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1F] text-balance">
                Have a question about Alderbrook?
              </h2>
              <p className="text-[15px] leading-relaxed text-[#565B65]">
                Select a common question below to open the AI Advisor with a grounded, instant reply using official 2026–27 college records.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("chatbot")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
                >
                  Open AI Chatbot
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E4E2DC] rounded-xl divide-y divide-[#E4E2DC]">
              {suggestedQuestions.slice(0, 5).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onAskQuestion(q)}
                  className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FBFBF9] transition-colors cursor-pointer"
                >
                  <span className="text-[15px] text-[#181A1F]">{q}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#1B3B6F]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Portal Sections Directory */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="max-w-xl mb-10 space-y-2">
          <p className="text-xs font-medium text-[#565B65]">
            Information Directory
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1F] text-balance">
            Everything students and parents need
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 border-t border-[#E4E2DC] pt-10">
          {DIRECTORY_ITEMS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="group text-left flex flex-col justify-between pb-6 border-b border-[#E4E2DC] hover:border-[#1B3B6F] transition-colors cursor-pointer"
            >
              <div>
                <p className="font-mono-tabular text-xs text-[#565B65] mb-3">
                  {item.num}.
                </p>
                <h3 className="font-display text-xl font-semibold text-[#181A1F] group-hover:text-[#1B3B6F] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#565B65]">
                  {item.description}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-[#565B65]">
                <span>{item.meta}</span>
                <ArrowRight className="w-4 h-4 text-[#1B3B6F] transition-transform duration-150 group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Campus Spaces Preview */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pb-16 sm:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#565B65]">Campus Life</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1F]">
              Built for focused study and community
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("facilities")}
            className="text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            View all facilities
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              image: CAMPUS_IMAGES.library,
              title: "Central Library & Archives",
              caption: "95,000+ volumes · Open 24/7 during exams",
            },
            {
              image: CAMPUS_IMAGES.lab,
              title: "Computing & Innovation Labs",
              caption: "420 workstations · GPU research clusters",
            },
            {
              image: CAMPUS_IMAGES.hostel,
              title: "Student Residences",
              caption: "1,400 beds · Single & twin sunlit rooms",
            },
          ].map((space) => (
            <figure
              key={space.title}
              onClick={() => onNavigate("facilities")}
              className="group cursor-pointer space-y-3"
            >
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#E4E2DC] bg-[#F4F3EF]">
                <SmartImage
                  src={space.image}
                  alt={space.title}
                  fallbackLabel={space.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <figcaption>
                <p className="font-medium text-base text-[#181A1F] group-hover:text-[#1B3B6F] transition-colors">
                  {space.title}
                </p>
                <p className="text-xs text-[#565B65] mt-0.5">{space.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Campus Announcements Board */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pb-16 sm:pb-20">
        <div className="border-t border-[#E4E2DC] pt-14 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#565B65]">
                Campus Notices · Visakhapatnam
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1F]">
                Announcements & upcoming dates
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter announcements by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F3EF] rounded-lg self-start"
            >
              {(["All", "Admissions", "Exams", "Events"] as const).map((cat) => {
                const active = noticeFilter === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setNoticeFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? "bg-white text-[#181A1F] shadow-sm"
                        : "text-[#565B65] hover:text-[#181A1F]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[#E4E2DC] border-y border-[#E4E2DC]">
            {visibleAnnouncements.map((item) => (
              <div
                key={item.id}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
              >
                <p className="md:col-span-2 font-mono-tabular text-xs text-[#1B3B6F] whitespace-nowrap">
                  {item.date}
                </p>
                <p className="md:col-span-2 text-xs text-[#565B65]">
                  {item.category}
                </p>
                <div className="md:col-span-8 space-y-1">
                  <h3 className="text-base font-semibold text-[#181A1F]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#565B65]">
                    {item.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick FAQs */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 border-t border-[#E4E2DC] pt-14">
          <div className="lg:col-span-4 space-y-2">
            <p className="text-xs font-medium text-[#565B65]">Common Answers</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1F]">
              Frequently asked questions
            </h2>
            <p className="text-sm text-[#565B65] leading-relaxed pt-1">
              Need a more specific answer? Our AI Advisor can compare fees, courses, and eligibility tailored to you.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E4E2DC] border-t lg:border-t-0 border-[#E4E2DC]">
            {quickFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-medium text-base text-[#181A1F]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#565B65] transition-transform duration-200 mt-0.5 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#565B65] pr-8">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
