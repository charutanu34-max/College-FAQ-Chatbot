import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { PageRoute } from "../types/college";

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const PRIMARY_NAV: Array<{ label: string; route: PageRoute; matches: PageRoute[] }> = [
  { label: "Courses", route: "courses", matches: ["courses"] },
  { label: "Admissions", route: "admissions", matches: ["admissions"] },
  { label: "Fees & Exams", route: "fees", matches: ["fees", "exams"] },
  { label: "Facilities", route: "facilities", matches: ["facilities"] },
  { label: "Contact", route: "contact", matches: ["contact"] },
];

const MOBILE_NAV: Array<{ label: string; route: PageRoute }> = [
  { label: "Home", route: "home" },
  { label: "AI Advisor", route: "chatbot" },
  { label: "Courses", route: "courses" },
  { label: "Admissions", route: "admissions" },
  { label: "Fee Structure", route: "fees" },
  { label: "Examinations", route: "exams" },
  { label: "Facilities", route: "facilities" },
  { label: "Contact", route: "contact" },
];

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBFBF9]/95 backdrop-blur-sm border-b border-[#E4E2DC]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#181A1F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B6F] focus-visible:ring-offset-2 rounded-sm"
        >
          Alderbrook College
        </button>

        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#565B65]"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = item.matches.includes(activeRoute);
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B6F] focus-visible:ring-offset-4 rounded-sm ${
                  isActive
                    ? "text-[#1B3B6F]"
                    : "text-[#565B65] hover:text-[#181A1F]"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-[2px] h-[1.5px] bg-[#1B3B6F] transition-opacity duration-200 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav("chatbot")}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B6F] focus-visible:ring-offset-2"
          >
            Ask AI Advisor
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#181A1F] hover:bg-[#F4F3EF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B6F]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E4E2DC] bg-[#FBFBF9] px-5 py-4"
        >
          <div className="flex flex-col divide-y divide-[#E4E2DC]/70">
            {MOBILE_NAV.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`py-3 text-left text-base font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#1B3B6F]"
                      : "text-[#181A1F] hover:text-[#1B3B6F]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
