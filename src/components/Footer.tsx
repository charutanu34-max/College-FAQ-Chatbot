import { collegeData } from "../data/collegeData";
import type { PageRoute } from "../types/college";

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

const PORTAL_LINKS: Array<{ label: string; route: PageRoute }> = [
  { label: "Home", route: "home" },
  { label: "AI FAQ Advisor", route: "chatbot" },
  { label: "Courses", route: "courses" },
  { label: "Admissions", route: "admissions" },
];

const CAMPUS_LINKS: Array<{ label: string; route: PageRoute }> = [
  { label: "Fee Structure", route: "fees" },
  { label: "Examinations", route: "exams" },
  { label: "Campus Facilities", route: "facilities" },
  { label: "Contact Directory", route: "contact" },
];

export function Footer({ onNavigate }: FooterProps) {
  const { college } = collegeData;

  return (
    <footer className="border-t border-[#E4E2DC] bg-[#F4F3EF]/60 mt-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E4E2DC]">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-xl font-semibold text-[#181A1F]">
              {college.fullName}
            </p>
            <p className="text-sm leading-relaxed text-[#565B65] max-w-sm">
              {college.location}
            </p>
            <p className="text-xs text-[#565B65]">
              Established {college.founded} · {college.accreditation}
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-sm font-semibold text-[#181A1F]">Academics</p>
            <ul className="space-y-2.5 text-sm text-[#565B65]">
              {PORTAL_LINKS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="hover:text-[#1B3B6F] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-sm font-semibold text-[#181A1F]">Campus</p>
            <ul className="space-y-2.5 text-sm text-[#565B65]">
              {CAMPUS_LINKS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="hover:text-[#1B3B6F] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-sm font-semibold text-[#181A1F]">Reach Us</p>
            <div className="space-y-2 text-sm text-[#565B65]">
              <p className="tabular-nums">{college.phone}</p>
              <p>{college.email}</p>
              <p>{college.hours}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#565B65]">
          <p>© 2026 {college.fullName}. All rights reserved.</p>
          <p>Academic Year {college.academicYear}</p>
        </div>
      </div>
    </footer>
  );
}
