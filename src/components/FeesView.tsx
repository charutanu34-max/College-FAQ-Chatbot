import { useMemo, useState } from "react";
import { ArrowRight, Download } from "lucide-react";
import { collegeData, formatCurrency } from "../data/collegeData";
import type { PageRoute } from "../types/college";

interface FeesViewProps {
  onNavigate: (route: PageRoute) => void;
  onAskQuestion: (question: string) => void;
}

export function FeesView({ onNavigate, onAskQuestion }: FeesViewProps) {
  const { courses, fees } = collegeData;

  const [selectedCourseId, setSelectedCourseId] = useState(courses[0].id);
  const [housingId, setHousingId] = useState(fees.housingOptions[1].id);
  const [scholarshipId, setScholarshipId] = useState("none");
  const [includeTransport, setIncludeTransport] = useState(false);

  const calculation = useMemo(() => {
    const course =
      courses.find((c) => c.id === selectedCourseId) ?? courses[0];
    const housing =
      fees.housingOptions.find((h) => h.id === housingId) ??
      fees.housingOptions[0];
    const scholarship =
      fees.scholarships.find((s) => s.id === scholarshipId) ??
      fees.scholarships[fees.scholarships.length - 1];

    const mandatoryAnnual = fees.annualMandatoryFees.reduce(
      (sum, f) => sum + f.amount,
      0
    );
    const tuitionDiscount = Math.round(
      (course.annualTuition * scholarship.discountPct) / 100
    );
    const netTuition = course.annualTuition - tuitionDiscount;
    const transportCost = includeTransport ? fees.transportAnnual : 0;
    const totalAnnual =
      netTuition + mandatoryAnnual + housing.annualCost + transportCost;

    return {
      course,
      housing,
      scholarship,
      mandatoryAnnual,
      tuitionDiscount,
      netTuition,
      transportCost,
      totalAnnual,
      perSemester: Math.round(totalAnnual / 2),
    };
  }, [courses, fees, housingId, includeTransport, scholarshipId, selectedCourseId]);

  const handleDownloadEstimate = () => {
    const lines = [
      `${collegeData.college.fullName} — Annual Fee Estimate`,
      `Location: ${collegeData.college.location}`,
      `Email: ${collegeData.college.financeEmail}`,
      `Generated: ${new Date().toLocaleDateString()}`,
      "",
      `Program: ${calculation.course.code} — ${calculation.course.title}`,
      `Accommodation: ${calculation.housing.label}`,
      `Scholarship: ${calculation.scholarship.name}`,
      `Shuttle Pass: ${includeTransport ? "Included" : "Not Included"}`,
      "",
      `Base Annual Tuition: ${formatCurrency(calculation.course.annualTuition)}`,
      calculation.tuitionDiscount > 0
        ? `Scholarship Deduction: -${formatCurrency(calculation.tuitionDiscount)}`
        : "Scholarship Deduction: $0",
      `Mandatory Academic Fees: ${formatCurrency(calculation.mandatoryAnnual)}`,
      `Residence & Dining Plan: ${formatCurrency(calculation.housing.annualCost)}`,
      `Campus Shuttle Pass: ${formatCurrency(calculation.transportCost)}`,
      "----------------------------------------",
      `Estimated Annual Total: ${formatCurrency(calculation.totalAnnual)}`,
      `Estimated Per Semester: ${formatCurrency(calculation.perSemester)}`,
      "",
      "Note: Excludes refundable $500 caution deposit and $120 onboarding kit.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `alderbrook-fee-estimate-${calculation.course.code.toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
      {/* Shared switcher for Fees & Examinations */}
      <div className="pb-8 border-b border-[#E4E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F4F3EF] rounded-lg mb-2">
            <button
              type="button"
              onClick={() => onNavigate("fees")}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-white text-[#181A1F] shadow-sm whitespace-nowrap cursor-pointer"
            >
              Fee Information
            </button>
            <button
              type="button"
              onClick={() => onNavigate("exams")}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md text-[#565B65] hover:text-[#181A1F] whitespace-nowrap cursor-pointer"
            >
              Examination Details
            </button>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
            Tuition, Fees & Scholarships
          </h1>
          <p className="text-[15px] text-[#565B65] leading-relaxed">
            Transparent annual tuition across all programs, optional residence plans, and automatic merit scholarships.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskQuestion(
              `Estimate my Year 1 total cost for ${calculation.course.title} with ${calculation.housing.label} and explain installment options.`
            )
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 self-start lg:self-auto whitespace-nowrap cursor-pointer"
        >
          Ask AI about this estimate
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Annual Fee Estimator */}
      <section
        aria-labelledby="estimator-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 bg-white border border-[#E4E2DC] rounded-xl p-6 sm:p-7 space-y-6">
          <div>
            <h2
              id="estimator-heading"
              className="font-display text-2xl font-semibold text-[#181A1F]"
            >
              Annual Cost Estimator
            </h2>
            <p className="text-sm text-[#565B65] mt-1">
              Combine your program, residence choice, and scholarship tier to preview annual expenses.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="fee-course"
                className="block text-sm font-medium text-[#181A1F] mb-1.5"
              >
                Degree Program
              </label>
              <select
                id="fee-course"
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full rounded-md border border-[#D4D1C9] bg-white px-3.5 py-2.5 text-sm text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} — {course.title} ({formatCurrency(course.annualTuition)}/yr)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-medium text-[#181A1F] mb-2">
                Accommodation Plan
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {fees.housingOptions.map((option) => {
                  const active = housingId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setHousingId(option.id)}
                      className={`p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? "border-[#1B3B6F] bg-[#EEF2F8]/70"
                          : "border-[#E4E2DC] bg-white hover:border-[#B9B6AE]"
                      }`}
                    >
                      <p className="text-sm font-medium text-[#181A1F]">
                        {option.id === "day"
                          ? "Day Scholar"
                          : option.id === "shared"
                          ? "Shared Hostel"
                          : "Single Hostel"}
                      </p>
                      <p className="font-mono-tabular text-xs text-[#565B65] mt-1">
                        {option.annualCost === 0
                          ? "$0 / yr"
                          : `${formatCurrency(option.annualCost)} / yr`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="fee-scholarship"
                className="block text-sm font-medium text-[#181A1F] mb-1.5"
              >
                Scholarship Tier
              </label>
              <select
                id="fee-scholarship"
                value={scholarshipId}
                onChange={(e) => setScholarshipId(e.target.value)}
                className="w-full rounded-md border border-[#D4D1C9] bg-white px-3.5 py-2.5 text-sm text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
              >
                {fees.scholarships.map((sch) => (
                  <option key={sch.id} value={sch.id}>
                    {sch.name}
                    {sch.discountPct > 0
                      ? ` (${sch.discountPct}% off tuition)`
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-3 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeTransport}
                onChange={(e) => setIncludeTransport(e.target.checked)}
                className="w-4 h-4 rounded border-[#C7C4BC] accent-[#1B3B6F]"
              />
              <span className="text-sm text-[#2D3139]">
                Include campus electric shuttle pass (+
                <span className="font-mono-tabular">
                  {formatCurrency(fees.transportAnnual)}
                </span>
                /year)
              </span>
            </label>
          </div>
        </div>

        {/* Summary Receipt */}
        <aside className="lg:col-span-5 bg-[#F4F3EF]/80 border border-[#E4E2DC] rounded-xl p-6 sm:p-7 space-y-5">
          <p className="text-xs font-medium text-[#565B65]">
            Estimated Annual Breakdown
          </p>

          <dl className="space-y-3 text-sm border-b border-[#D8D5CD] pb-5">
            <div className="flex justify-between gap-4">
              <dt className="text-[#565B65]">Base Annual Tuition</dt>
              <dd className="font-mono-tabular text-[#181A1F]">
                {formatCurrency(calculation.course.annualTuition)}
              </dd>
            </div>

            {calculation.tuitionDiscount > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#1B3B6F]">
                  Scholarship ({calculation.scholarship.discountPct}%)
                </dt>
                <dd className="font-mono-tabular text-[#1B3B6F]">
                  −{formatCurrency(calculation.tuitionDiscount)}
                </dd>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <dt className="text-[#565B65]">Mandatory Academic Fees</dt>
              <dd className="font-mono-tabular text-[#181A1F]">
                {formatCurrency(calculation.mandatoryAnnual)}
              </dd>
            </div>

            <div className="flex justify-between gap-4">
              <dt className="text-[#565B65]">Residence & Dining Plan</dt>
              <dd className="font-mono-tabular text-[#181A1F]">
                {formatCurrency(calculation.housing.annualCost)}
              </dd>
            </div>

            {calculation.transportCost > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#565B65]">Campus Shuttle Pass</dt>
                <dd className="font-mono-tabular text-[#181A1F]">
                  {formatCurrency(calculation.transportCost)}
                </dd>
              </div>
            )}
          </dl>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-semibold text-[#181A1F]">
                Estimated Annual Total
              </p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#181A1F]">
                {formatCurrency(calculation.totalAnnual)}
              </p>
            </div>
            <p className="mt-1.5 text-xs text-[#565B65]">
              Approximately{" "}
              <span className="font-mono-tabular font-medium text-[#181A1F]">
                {formatCurrency(calculation.perSemester)}
              </span>{" "}
              per semester. Excludes refundable $500 caution deposit and $120 onboarding kit.
            </p>
            <button
              type="button"
              onClick={handleDownloadEstimate}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#1B3B6F] bg-white border border-[#1B3B6F]/30 hover:bg-[#EEF2F8] rounded-md transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Fee Summary
            </button>
          </div>
        </aside>
      </section>

      {/* Tuition & Mandatory Tables */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
            Published Tuition by Program
          </h2>
          <div className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E2DC] bg-[#F4F3EF]/70 text-xs font-semibold text-[#565B65]">
                    <th className="py-3 px-5">Code</th>
                    <th className="py-3 px-4">Program</th>
                    <th className="py-3 px-4 text-right">Per Semester</th>
                    <th className="py-3 px-5 text-right">Annual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC] text-sm">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-[#FBFBF9]">
                      <td className="py-3 px-5 font-mono-tabular text-xs text-[#1B3B6F] whitespace-nowrap">
                        {course.code}
                      </td>
                      <td className="py-3 px-4 text-[#181A1F] font-medium">
                        {course.title}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-right text-[#565B65] whitespace-nowrap">
                        {formatCurrency(Math.round(course.annualTuition / 2))}
                      </td>
                      <td className="py-3 px-5 font-mono-tabular text-right text-[#181A1F] font-medium whitespace-nowrap">
                        {formatCurrency(course.annualTuition)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
              Mandatory & One-Time Fees
            </h2>
            <div className="divide-y divide-[#E4E2DC] border-y border-[#E4E2DC]">
              {[...fees.annualMandatoryFees, ...fees.oneTimeFees].map((line) => (
                <div
                  key={line.item}
                  className="py-3.5 flex items-baseline justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#181A1F]">
                      {line.item}
                    </p>
                    <p className="text-xs text-[#565B65] mt-0.5">{line.note}</p>
                  </div>
                  <span className="font-mono-tabular text-sm font-medium text-[#181A1F] whitespace-nowrap">
                    {formatCurrency(line.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-sm text-[#565B65] leading-relaxed">
            <h3 className="font-semibold text-[#181A1F]">
              Payment Plans & Refund Policy
            </h3>
            <p>{fees.paymentSchedule}</p>
            <p>{fees.refundPolicy}</p>
          </div>
        </div>
      </section>

      {/* Scholarships */}
      <section className="space-y-5 pt-4 border-t border-[#E4E2DC]">
        <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
          Scholarships & Financial Aid
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {fees.scholarships
            .filter((s) => s.discountPct > 0)
            .map((sch) => (
              <div
                key={sch.id}
                className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-2"
              >
                <p className="font-mono-tabular text-2xl font-semibold text-[#1B3B6F]">
                  {sch.discountPct}% Off
                </p>
                <h3 className="font-display text-lg font-semibold text-[#181A1F]">
                  {sch.name}
                </h3>
                <p className="text-sm leading-relaxed text-[#565B65]">
                  {sch.criteria}
                </p>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
