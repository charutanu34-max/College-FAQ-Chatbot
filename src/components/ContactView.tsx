import { type FormEvent, useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { collegeData } from "../data/collegeData";

export function ContactView() {
  const { college, contacts } = collegeData;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Admissions");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    message: string;
    topic: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email address, and message.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Could not submit your inquiry."
        );
      }

      setReceipt({
        referenceId: data.referenceId,
        message: data.message,
        topic: data.topic,
      });
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your message right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-14">
      <div className="pb-8 border-b border-[#E4E2DC] space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[#565B65]">
          Campus Offices & Support · {college.hours}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
          Contact Information
        </h1>
        <p className="text-[15px] text-[#565B65] leading-relaxed">
          Reach our admissions, examinations, finance, or housing desks directly—or send an inquiry below and receive a tracking reference immediately.
        </p>
      </div>

      {/* Main Split: Form + Campus Visit Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E4E2DC] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
            Send an Inquiry
          </h2>
          <p className="text-sm text-[#565B65] mt-1 mb-6">
            Our administrative desks respond within one business day.
          </p>

          {receipt ? (
            <div className="rounded-lg border border-[#1B3B6F]/25 bg-[#EEF2F8]/65 p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-[#1B3B6F]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <h3 className="font-semibold text-base text-[#181A1F]">
                  Inquiry Received
                </h3>
              </div>
              <p className="text-sm text-[#2D3139] leading-relaxed">
                {receipt.message}
              </p>
              <p className="text-xs text-[#565B65]">
                Reference ID:{" "}
                <span className="font-mono-tabular font-medium text-[#181A1F]">
                  {receipt.referenceId}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="mt-2 inline-flex px-4 py-2 text-sm font-medium text-[#1B3B6F] border border-[#1B3B6F]/30 rounded-md hover:bg-white transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#181A1F] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full rounded-md border border-[#D4D1C9] bg-white px-3.5 py-2.5 text-sm text-[#181A1F] placeholder:text-[#787E89] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#181A1F] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-md border border-[#D4D1C9] bg-white px-3.5 py-2.5 text-sm text-[#181A1F] placeholder:text-[#787E89] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-sm font-medium text-[#181A1F] mb-1.5"
                >
                  Department
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-md border border-[#D4D1C9] bg-white px-3.5 py-2.5 text-sm text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
                >
                  <option value="Admissions">Admissions & Eligibility</option>
                  <option value="Courses">Courses & Curriculum</option>
                  <option value="Finance">Tuition Fees & Scholarships</option>
                  <option value="Examinations">Examinations & Transcripts</option>
                  <option value="Housing">Hostels & Campus Facilities</option>
                  <option value="General">General Administration</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#181A1F] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your question or campus visit request..."
                  className="w-full rounded-md border border-[#D4D1C9] bg-white px-3.5 py-2.5 text-sm text-[#181A1F] placeholder:text-[#787E89] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F]"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#991B1B]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:bg-[#9CA3AF] rounded-md transition-colors cursor-pointer"
              >
                {submitting ? "Sending..." : "Submit Inquiry"}
              </button>
            </form>
          )}
        </div>

        {/* Visit Info & Schematic Campus Map */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#181A1F]">
              Visit Campus
            </h2>
            <div className="space-y-3 text-sm text-[#565B65]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#1B3B6F] mt-0.5 shrink-0" />
                <span>{college.location}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#1B3B6F] shrink-0" />
                <span className="tabular-nums">{college.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#1B3B6F] shrink-0" />
                <span>{college.email}</span>
              </div>
            </div>
            <p className="text-xs text-[#565B65] pt-2 border-t border-[#E4E2DC]">
              Guided campus tours depart daily from Main Gate Reception at 10:30 and 14:30 (Mon–Sat).
            </p>
          </div>

          {/* Clean architectural SVG campus schematic */}
          <div className="bg-[#F4F3EF]/80 border border-[#E4E2DC] rounded-xl p-5 space-y-3">
            <p className="text-xs font-medium text-[#565B65]">
              Visakhapatnam Campus Layout Guide
            </p>
            <svg
              viewBox="0 0 360 200"
              className="w-full h-auto rounded-lg bg-[#FBFBF9] border border-[#E4E2DC]"
              role="img"
              aria-label="Schematic map of Alderbrook College showing Admin Block, Central Library, Innovation Labs, Residences, and Sports Arena"
            >
              {/* Walkways */}
              <path
                d="M180 185 L180 35 M40 110 L320 110"
                stroke="#D4D1C9"
                strokeWidth="6"
                fill="none"
              />
              {/* Main Quad Lawn */}
              <rect x="135" y="72" width="90" height="76" rx="4" fill="#E3ECDC" stroke="#B6C6AA" />
              <text x="180" y="114" textAnchor="middle" fill="#3D5234" fontSize="9" fontWeight="600">
                Main Quad
              </text>

              {/* Buildings */}
              <rect x="24" y="28" width="92" height="52" rx="4" fill="#EEF2F8" stroke="#1B3B6F" strokeWidth="1" />
              <text x="70" y="51" textAnchor="middle" fill="#181A1F" fontSize="9" fontWeight="600">Central Library</text>
              <text x="70" y="64" textAnchor="middle" fill="#565B65" fontSize="7.5">Reading & Archives</text>

              <rect x="244" y="28" width="92" height="52" rx="4" fill="#EEF2F8" stroke="#1B3B6F" strokeWidth="1" />
              <text x="290" y="45" textAnchor="middle" fill="#181A1F" fontSize="6.7" fontWeight="600">
                <tspan x="290" dy="0">COMPUTING &amp; ELECTRICAL</tspan>
                <tspan x="290" dy="10">INNOVATION LABS</tspan>
              </text>
              <text x="290" y="68" textAnchor="middle" fill="#565B65" fontSize="7.2">AI &amp; Eng. Labs</text>

              <rect x="24" y="130" width="92" height="48" rx="4" fill="#FFFFFF" stroke="#B9B6AE" strokeWidth="1" />
              <text x="70" y="152" textAnchor="middle" fill="#181A1F" fontSize="9" fontWeight="600">Residences</text>
              <text x="70" y="164" textAnchor="middle" fill="#565B65" fontSize="7.5">Hostels & Dining</text>

              <rect x="244" y="130" width="92" height="48" rx="4" fill="#FFFFFF" stroke="#B9B6AE" strokeWidth="1" />
              <text x="290" y="152" textAnchor="middle" fill="#181A1F" fontSize="9" fontWeight="600">Athletic Center</text>
              <text x="290" y="164" textAnchor="middle" fill="#565B65" fontSize="7.5">Arena & Turf</text>

              <rect x="135" y="12" width="90" height="36" rx="4" fill="#FFFFFF" stroke="#B9B6AE" strokeWidth="1" />
              <text x="180" y="33" textAnchor="middle" fill="#181A1F" fontSize="7.5" fontWeight="600">TECH AUDITORIUM</text>

              <rect x="135" y="162" width="90" height="28" rx="4" fill="#1B3B6F" />
              <text x="180" y="179" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="600">Main Gate / Admin</text>
            </svg>
          </div>
        </aside>
      </section>

      {/* Department Directory */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
          Department & Office Directory
        </h2>
        <div className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E2DC] bg-[#F4F3EF]/70 text-xs font-semibold text-[#565B65]">
                  <th className="py-3 px-5">Office</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 whitespace-nowrap">Phone</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-5 whitespace-nowrap">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] text-sm">
                {contacts.map((office) => (
                  <tr key={office.office} className="hover:bg-[#FBFBF9]">
                    <td className="py-3.5 px-5 font-medium text-[#181A1F] whitespace-nowrap">
                      {office.office}
                    </td>
                    <td className="py-3.5 px-4 text-[#1B3B6F]">
                      <a
                        href={`mailto:${office.email}`}
                        className="hover:underline"
                      >
                        {office.email}
                      </a>
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#565B65] whitespace-nowrap">
                      {office.phone}
                    </td>
                    <td className="py-3.5 px-4 text-[#565B65]">
                      {office.location}
                    </td>
                    <td className="py-3.5 px-5 text-[#565B65] whitespace-nowrap">
                      {office.hours}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
