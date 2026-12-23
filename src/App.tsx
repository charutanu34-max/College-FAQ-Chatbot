import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { AdmissionsView } from "./components/AdmissionsView";
import { ChatbotView } from "./components/ChatbotView";
import { ContactView } from "./components/ContactView";
import { CoursesView } from "./components/CoursesView";
import { ExamsView } from "./components/ExamsView";
import { FacilitiesView } from "./components/FacilitiesView";
import { FeesView } from "./components/FeesView";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { HomeView } from "./components/HomeView";
import type { PageRoute } from "./types/college";

export default function App() {
  const [activeRoute, setActiveRoute] = useState<PageRoute>("home");
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const navigate = (route: PageRoute) => {
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const askQuestion = (question: string) => {
    setPendingPrompt(question);
    setActiveRoute("chatbot");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const hash = window.location.hash.replace("#", "") as PageRoute;
    const valid: PageRoute[] = [
      "home",
      "chatbot",
      "courses",
      "admissions",
      "fees",
      "exams",
      "facilities",
      "contact",
    ];
    if (valid.includes(hash)) {
      setActiveRoute(hash);
    }
  }, []);

  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      activeRoute === "home" ? window.location.pathname : `#${activeRoute}`
    );
  }, [activeRoute]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#181A1F]">
      <Header activeRoute={activeRoute} onNavigate={navigate} />

      <main className="flex-1">
        {activeRoute === "home" && (
          <HomeView onNavigate={navigate} onAskQuestion={askQuestion} />
        )}
        {activeRoute === "chatbot" && (
          <ChatbotView
            pendingPrompt={pendingPrompt}
            onConsumePendingPrompt={() => setPendingPrompt(null)}
            onNavigate={navigate}
          />
        )}
        {activeRoute === "courses" && (
          <CoursesView onAskQuestion={askQuestion} />
        )}
        {activeRoute === "admissions" && (
          <AdmissionsView onNavigate={navigate} onAskQuestion={askQuestion} />
        )}
        {activeRoute === "fees" && (
          <FeesView onNavigate={navigate} onAskQuestion={askQuestion} />
        )}
        {activeRoute === "exams" && (
          <ExamsView onNavigate={navigate} onAskQuestion={askQuestion} />
        )}
        {activeRoute === "facilities" && (
          <FacilitiesView onAskQuestion={askQuestion} />
        )}
        {activeRoute === "contact" && <ContactView />}
      </main>

      <Footer onNavigate={navigate} />

      {activeRoute !== "chatbot" && (
        <button
          type="button"
          onClick={() => navigate("chatbot")}
          aria-label="Open Chatbot"
          title="Chatbot"
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-lg transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <Bot className="w-6 h-6 text-[#FDE68A]" strokeWidth={2} />
          <span>Chatbot</span>
        </button>
      )}
    </div>
  );
}
