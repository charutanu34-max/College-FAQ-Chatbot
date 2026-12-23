import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { collegeData, formatCurrency } from "../data/collegeData";
import type { CourseItem } from "../types/college";

interface CoursesViewProps {
  onAskQuestion: (question: string) => void;
}

const LEVELS: Array<"All" | CourseItem["level"]> = [
  "All",
  "Undergraduate",
  "Postgraduate",
  "Diploma",
];

export function CoursesView({ onAskQuestion }: CoursesViewProps) {
  const [selectedLevel, setSelectedLevel] =
    useState<"All" | CourseItem["level"]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return collegeData.courses.filter((course) => {
      const matchesLevel =
        selectedLevel === "All" || course.level === selectedLevel;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.department.toLowerCase().includes(q) ||
        course.overview.toLowerCase().includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [selectedLevel, searchQuery]);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <div className="pb-8 border-b border-[#E4E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#565B65]">
            Academic Programs · {collegeData.college.academicYear}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
            Academic Programs & Courses Information
          </h1>
          <p className="text-[15px] text-[#565B65] leading-relaxed">
            Browse undergraduate, postgraduate, and diploma programs with verified duration, credits, eligibility, and annual tuition.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskQuestion(
              "Help me choose between the CS, AI & Data Science, and MBA programs."
            )
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 self-start lg:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ask AI to compare programs
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter programs by degree level"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F3EF] rounded-lg self-start"
        >
          {LEVELS.map((level) => {
            const isActive = selectedLevel === level;
            return (
              <button
                key={level}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setSelectedLevel(level)}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-white text-[#181A1F] shadow-sm"
                    : "text-[#565B65] hover:text-[#181A1F]"
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-[#787E89] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by course or department..."
            aria-label="Search courses"
            className="w-full pl-10 pr-4 py-2 text-sm rounded-md border border-[#D4D1C9] bg-white text-[#181A1F] placeholder:text-[#787E89] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F] focus:border-[#1B3B6F]"
          />
        </div>
      </div>

      {/* Program List */}
      {filteredCourses.length === 0 ? (
        <div className="py-16 text-center border-t border-[#E4E2DC]">
          <p className="font-display text-xl text-[#181A1F]">
            No matching programs found
          </p>
          <p className="mt-1.5 text-sm text-[#565B65]">
            Try clearing your search or selecting a different degree level.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLevel("All");
              setSearchQuery("");
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-[#1B3B6F] border border-[#1B3B6F]/30 rounded-md hover:bg-[#EEF2F8] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="bg-white border border-[#E4E2DC] rounded-xl p-6 flex flex-col justify-between hover:border-[#1B3B6F]/60 transition-colors"
            >
              <div>
                <p className="text-xs text-[#565B65]">
                  <span className="font-mono-tabular text-[#1B3B6F] font-medium">
                    {course.code}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{course.level}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{course.department}</span>
                </p>

                <h2 className="mt-2 font-display text-xl font-semibold text-[#181A1F]">
                  {course.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#565B65]">
                  {course.overview}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E4E2DC] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-xs text-[#565B65] tabular-nums">
                  <span>{course.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-medium text-[#181A1F]">
                    {formatCurrency(course.annualTuition)}/yr
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCourse(course)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  View details
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Program Details Drawer / Modal */}
      {activeCourse && (
        <div
          className="fixed inset-0 z-50 bg-[#181A1F]/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          onClick={() => setActiveCourse(null)}
        >
          <div
            className="bg-white border border-[#E4E2DC] rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
              <div>
                <p className="text-xs text-[#565B65]">
                  <span className="font-mono-tabular text-[#1B3B6F] font-medium">
                    {activeCourse.code}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{activeCourse.level}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{activeCourse.department}</span>
                </p>
                <h2
                  id="course-modal-title"
                  className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#181A1F]"
                >
                  {activeCourse.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                aria-label="Close course details"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#565B65] hover:bg-[#F4F3EF] hover:text-[#181A1F] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[#E4E2DC] text-sm">
              <div>
                <p className="text-xs text-[#565B65]">Duration</p>
                <p className="mt-1 font-medium text-[#181A1F] tabular-nums">
                  {activeCourse.duration.split(" (")[0]}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#565B65]">Credits</p>
                <p className="mt-1 font-mono-tabular font-medium text-[#181A1F]">
                  {activeCourse.credits} Credits
                </p>
              </div>
              <div>
                <p className="text-xs text-[#565B65]">Annual Intake</p>
                <p className="mt-1 font-mono-tabular font-medium text-[#181A1F]">
                  {activeCourse.intake} Seats
                </p>
              </div>
              <div>
                <p className="text-xs text-[#565B65]">Tuition / Year</p>
                <p className="mt-1 font-mono-tabular font-medium text-[#1B3B6F]">
                  {formatCurrency(activeCourse.annualTuition)}
                </p>
              </div>
            </div>

            <div className="py-6 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-[#181A1F] mb-1.5">
                  Program Overview
                </h3>
                <p className="text-[15px] leading-relaxed text-[#565B65]">
                  {activeCourse.overview}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#181A1F] mb-1.5">
                  Eligibility Criteria
                </h3>
                <p className="text-[15px] leading-relaxed text-[#565B65]">
                  {activeCourse.eligibility}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#181A1F] mb-2">
                  Core Curriculum Highlights
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#2D3139]">
                  {activeCourse.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#181A1F] mb-1.5">
                  Graduate Career Paths
                </h3>
                <p className="text-sm text-[#565B65]">
                  {activeCourse.careers.join(" · ")}
                </p>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E4E2DC] flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                className="px-4 py-2 text-sm font-medium text-[#565B65] hover:text-[#181A1F] rounded-md cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeCourse.title;
                  setActiveCourse(null);
                  onAskQuestion(
                    `Tell me more about ${title}: eligibility, total fees with shared hostel, and career outcomes.`
                  );
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
              >
                Ask AI About This Program
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
