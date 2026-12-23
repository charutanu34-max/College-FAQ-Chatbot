import { useMemo, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { collegeData } from "../data/collegeData";
import type { ExamItem, PageRoute } from "../types/college";

interface ExamsViewProps {
  onNavigate: (route: PageRoute) => void;
  onAskQuestion: (question: string) => void;
}

interface GpaRow {
  id: number;
  subject: string;
  credits: number;
  grade: string;
}

const GRADE_POINTS: Record<string, number> = {
  O: 10,
  "A+": 9,
  A: 8,
  "B+": 7,
  B: 6,
  P: 5,
  F: 0,
};

const INITIAL_GPA_ROWS: GpaRow[] = [
  { id: 1, subject: "Data Structures & Algorithms", credits: 4, grade: "A+" },
  { id: 2, subject: "Applied Machine Learning", credits: 4, grade: "A" },
  { id: 3, subject: "Signals & Linear Systems", credits: 3, grade: "B+" },
  { id: 4, subject: "Algorithms Coding Lab", credits: 2, grade: "O" },
];

const EXAM_FILTERS: Array<"All" | ExamItem["type"]> = [
  "All",
  "Mid-Semester",
  "Practical",
  "End-Semester",
];

export function ExamsView({ onNavigate, onAskQuestion }: ExamsViewProps) {
  const { exams } = collegeData;
  const [filter, setFilter] = useState<"All" | ExamItem["type"]>("All");
  const [gpaRows, setGpaRows] = useState<GpaRow[]>(INITIAL_GPA_ROWS);

  const gpaStats = useMemo(() => {
    const totalCredits = gpaRows.reduce((sum, r) => sum + (Number(r.credits) || 0), 0);
    const weightedPoints = gpaRows.reduce(
      (sum, r) => sum + (Number(r.credits) || 0) * (GRADE_POINTS[r.grade] ?? 0),
      0
    );
    const sgpa = totalCredits > 0 ? weightedPoints / totalCredits : 0;
    return { totalCredits, sgpa };
  }, [gpaRows]);

  const addGpaRow = () => {
    setGpaRows((prev) => [
      ...prev,
      { id: Date.now(), subject: "", credits: 3, grade: "A" },
    ]);
  };

  const updateGpaRow = (id: number, patch: Partial<GpaRow>) => {
    setGpaRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const removeGpaRow = (id: number) => {
    setGpaRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const filteredSchedule = useMemo(() => {
    if (filter === "All") return exams.schedule;
    return exams.schedule.filter((item) => item.type === filter);
  }, [exams.schedule, filter]);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
      <div className="pb-8 border-b border-[#E4E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F4F3EF] rounded-lg mb-2">
            <button
              type="button"
              onClick={() => onNavigate("fees")}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md text-[#565B65] hover:text-[#181A1F] whitespace-nowrap cursor-pointer"
            >
              Fee Information
            </button>
            <button
              type="button"
              onClick={() => onNavigate("exams")}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-white text-[#181A1F] shadow-sm whitespace-nowrap cursor-pointer"
            >
              Examination Details
            </button>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
            Examinations, Timetable & Grading
          </h1>
          <p className="text-[15px] text-[#565B65] leading-relaxed">
            {exams.gradingNote}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskQuestion(
              "Explain the exam attendance requirement, hall ticket rules, and revaluation process."
            )
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 self-start lg:self-auto whitespace-nowrap cursor-pointer"
        >
          Ask AI about exam policies
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Attendance Notice Strip */}
      <div className="bg-[#EEF2F8]/80 border border-[#E4E2DC] rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <p className="text-sm font-semibold text-[#181A1F]">
            Minimum Attendance Policy for Hall Tickets
          </p>
          <p className="text-sm text-[#2D3139] leading-relaxed">
            {exams.attendanceRule}
          </p>
        </div>
        <p className="font-mono-tabular text-2xl font-semibold text-[#1B3B6F] whitespace-nowrap shrink-0">
          75% Min.
        </p>
      </div>

      {/* Exam Timetable */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
            Upcoming Examination Schedule
          </h2>

          <div
            role="tablist"
            aria-label="Filter exam schedule by assessment type"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F3EF] rounded-lg self-start"
          >
            {EXAM_FILTERS.map((type) => {
              const active = filter === type;
              return (
                <button
                  key={type}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(type)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-white text-[#181A1F] shadow-sm"
                      : "text-[#565B65] hover:text-[#181A1F]"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F4F3EF]/70 text-xs font-semibold text-[#565B65]">
                  <th className="py-3 px-5 whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Time</th>
                  <th className="py-3 px-4">Assessment</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Batch</th>
                  <th className="py-3 px-5">Venue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] text-sm">
                {filteredSchedule.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FBFBF9]">
                    <td className="py-3.5 px-5 font-mono-tabular text-xs text-[#1B3B6F] whitespace-nowrap">
                      {item.displayDate}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#565B65] whitespace-nowrap">
                      {item.time}
                    </td>
                    <td className="py-3.5 px-4 text-[#565B65] whitespace-nowrap">
                      {item.type}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#181A1F]">
                      {item.subject}
                    </td>
                    <td className="py-3.5 px-4 text-[#565B65] whitespace-nowrap">
                      {item.batch}
                    </td>
                    <td className="py-3.5 px-5 text-[#565B65] whitespace-nowrap">
                      {item.venue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Grading Scale & Rules */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
            10-Point Grading Scale
          </h2>
          <div className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F4F3EF]/70 text-xs font-semibold text-[#565B65]">
                  <th className="py-3 px-5">Grade</th>
                  <th className="py-3 px-4 text-center">Points</th>
                  <th className="py-3 px-4">Marks</th>
                  <th className="py-3 px-5">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] text-sm">
                {exams.gradingScale.map((row) => (
                  <tr key={row.grade}>
                    <td className="py-2.5 px-5 font-mono-tabular font-semibold text-[#1B3B6F]">
                      {row.grade}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-center text-[#181A1F]">
                      {row.points}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-xs text-[#565B65]">
                      {row.range}
                    </td>
                    <td className="py-2.5 px-5 text-[#565B65]">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
            Regulations & Student Procedures
          </h2>
          <div className="divide-y divide-[#E4E2DC] border-y border-[#E4E2DC]">
            {exams.rules.map((rule) => (
              <div key={rule.title} className="py-5 space-y-1.5">
                <h3 className="text-base font-semibold text-[#181A1F]">
                  {rule.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#565B65]">
                  {rule.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Semester GPA Calculator */}
      <section className="pt-8 border-t border-[#E4E2DC] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
              Semester GPA Calculator
            </h2>
            <p className="text-sm text-[#565B65]">
              Estimate your 10-point SGPA using Alderbrook College credit weights and letter grades.
            </p>
          </div>

          <div className="flex items-baseline gap-4 shrink-0">
            <span className="text-xs text-[#565B65] tabular-nums">
              {gpaStats.totalCredits} Total Credits
            </span>
            <span className="font-mono-tabular text-3xl font-semibold text-[#1B3B6F]">
              {gpaStats.sgpa.toFixed(2)} SGPA
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E4E2DC] rounded-xl p-5 sm:p-6 space-y-3">
          {gpaRows.map((row) => (
            <div
              key={row.id}
              className="grid grid-cols-12 gap-3 items-center"
            >
              <input
                type="text"
                value={row.subject}
                onChange={(e) =>
                  updateGpaRow(row.id, { subject: e.target.value })
                }
                placeholder="Course name (optional)"
                aria-label="Course name"
                className="col-span-12 sm:col-span-6 rounded-md border border-[#D4D1C9] bg-white px-3 py-2 text-sm text-[#181A1F] placeholder:text-[#787E89] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
              />
              <select
                value={row.credits}
                onChange={(e) =>
                  updateGpaRow(row.id, { credits: Number(e.target.value) })
                }
                aria-label="Course credits"
                className="col-span-5 sm:col-span-2 rounded-md border border-[#D4D1C9] bg-white px-3 py-2 text-sm text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
              >
                {[1, 2, 3, 4, 5, 6].map((c) => (
                  <option key={c} value={c}>
                    {c} Cr
                  </option>
                ))}
              </select>
              <select
                value={row.grade}
                onChange={(e) => updateGpaRow(row.id, { grade: e.target.value })}
                aria-label="Letter grade"
                className="col-span-5 sm:col-span-3 rounded-md border border-[#D4D1C9] bg-white px-3 py-2 text-sm text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
              >
                {Object.entries(GRADE_POINTS).map(([grade, pts]) => (
                  <option key={grade} value={grade}>
                    {grade} ({pts} pts)
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeGpaRow(row.id)}
                disabled={gpaRows.length <= 1}
                aria-label="Remove course row"
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center h-9 rounded-md text-[#565B65] hover:text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-35 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={addGpaRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#1B3B6F] border border-[#1B3B6F]/30 rounded-md hover:bg-[#EEF2F8] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Course
            </button>
            <p className="text-xs text-[#565B65]">
              Minimum 5.0 CGPA required for good academic standing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
