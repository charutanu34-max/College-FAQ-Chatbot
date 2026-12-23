import { useEffect, useState } from "react";
import { ArrowRight, Check, Download } from "lucide-react";
import { collegeData } from "../data/collegeData";
import type { PageRoute } from "../types/college";

interface AdmissionsViewProps {
  onNavigate: (route: PageRoute) => void;
  onAskQuestion: (question: string) => void;
}

const STORAGE_KEY = "alderbrook_admission_docs_v1";

export function AdmissionsView({
  onNavigate,
  onAskQuestion,
}: AdmissionsViewProps) {
  const { admissions } = collegeData;
  const [checkedDocs, setCheckedDocs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // ignore storage quota errors
    }
  }, [checkedDocs]);

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const requiredDocs = admissions.documents.filter((d) => d.required);
  const completedRequired = requiredDocs.filter((d) =>
    checkedDocs.includes(d.id)
  ).length;

  const handleDownloadChecklist = () => {
    const lines = [
      `${collegeData.college.fullName} — Admission Document Checklist`,
      `Cycle: ${admissions.cycle}`,
      `Admissions Email: ${collegeData.college.admissionsEmail}`,
      `Location: ${collegeData.college.location}`,
      "",
      ...admissions.documents.map((doc) => {
        const status = checkedDocs.includes(doc.id) ? "[x]" : "[ ]";
        const tag = doc.required ? "Required" : "Optional / PG";
        return `${status} ${doc.label} (${tag})`;
      }),
      "",
      `Progress: ${completedRequired}/${requiredDocs.length} required documents ready.`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "alderbrook-admission-checklist.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-14">
      <div className="pb-8 border-b border-[#E4E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl font-bold">
          <p className="text-xs font-medium text-[#1B3B6F]">
            {admissions.cycle} · {admissions.status}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
            Admission Details & Process
          </h1>
          <p className="text-[15px] text-[#565B65] leading-relaxed">
            Follow our transparent five-step admissions journey. Application fee:{" "}
            <span className="font-mono-tabular font-medium text-[#181A1F]">
              ₹{admissions.applicationFee}
            </span>{" "}
            and merit scholarship review is automatic for every admitted applicant.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("contact")}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Contact Admissions
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 5-Step Timeline */}
      <section aria-labelledby="steps-heading">
        <h2
          id="steps-heading"
          className="font-display text-2xl font-semibold text-[#181A1F] mb-6"
        >
          How to Apply
        </h2>
        <div className="divide-y divide-[#E4E2DC] border-y border-[#E4E2DC]">
          {admissions.steps.map((step) => (
            <div
              key={step.number}
              className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
            >
              <p className="md:col-span-1 font-mono-tabular text-sm font-medium text-[#1B3B6F]">
                {step.number}.
              </p>
              <div className="md:col-span-4">
                <h3 className="font-semibold text-base text-[#181A1F]">
                  {step.title}
                </h3>
              </div>
              <p className="md:col-span-5 text-sm leading-relaxed text-[#565B65]">
                {step.description}
              </p>
              <p className="md:col-span-2 md:text-right text-xs text-[#565B65] tabular-nums">
                {step.timeline}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Dates & Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
            Important Admission Dates
          </h2>
          <div className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F4F3EF]/70 text-xs font-semibold text-[#565B65]">
                    <th className="py-3 px-5">Milestone</th>
                    <th className="py-3 px-4 whitespace-nowrap">Date</th>
                    <th className="py-3 px-5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC] text-sm">
                  {admissions.importantDates.map((row) => (
                    <tr key={row.event} className="hover:bg-[#FBFBF9]">
                      <td className="py-3.5 px-5 font-medium text-[#181A1F]">
                        {row.event}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#1B3B6F] whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-3.5 px-5 text-[#565B65]">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
              Document Checklist
            </h2>
            <span className="font-mono-tabular text-xs text-[#565B65]">
              {completedRequired}/{requiredDocs.length} required ready
            </span>
          </div>

          <div className="bg-white border border-[#E4E2DC] rounded-xl divide-y divide-[#E4E2DC]">
            {admissions.documents.map((doc) => {
              const checked = checkedDocs.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggleDoc(doc.id)}
                  className="w-full px-5 py-3.5 flex items-start gap-3.5 text-left hover:bg-[#FBFBF9] transition-colors cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? "bg-[#1B3B6F] border-[#1B3B6F] text-white"
                        : "border-[#C7C4BC] bg-white"
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </span>
                  <span className="flex-1">
                    <span
                      className={`block text-sm ${
                        checked
                          ? "line-through text-[#787E89]"
                          : "text-[#181A1F]"
                      }`}
                    >
                      {doc.label}
                    </span>
                    <span className="text-xs text-[#565B65]">
                      {doc.required ? "Required" : "Program-specific / Optional"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDownloadChecklist}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#181A1F] bg-white border border-[#E4E2DC] hover:bg-[#F4F3EF] rounded-md transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Checklist
            </button>

            <button
              type="button"
              onClick={() =>
                onAskQuestion(
                  "What documents do I need for M.S. Computer Science or MBA admission, and can I waive the entrance test?"
                )
              }
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 cursor-pointer"
            >
              Ask AI about eligibility
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
