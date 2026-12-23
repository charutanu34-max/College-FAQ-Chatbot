import { ArrowRight } from "lucide-react";
import { CAMPUS_IMAGES, collegeData } from "../data/collegeData";
import { SmartImage } from "./SmartImage";

interface FacilitiesViewProps {
  onAskQuestion: (question: string) => void;
}

export function FacilitiesView({ onAskQuestion }: FacilitiesViewProps) {
  const { facilities, college } = collegeData;
  const featured = facilities.filter((f) => f.imageKey !== null);
  const supportServices = facilities.filter((f) => f.imageKey === null);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-14">
      <div className="pb-8 border-b border-[#E4E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#565B65]">
            {college.campusSize} Residential Campus · {college.location}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
            College Facilities & Campus Life
          </h1>
          <p className="text-[15px] text-[#565B65] leading-relaxed">
            Purpose-built academic halls, computing laboratories, residence lounges, and athletic spaces designed to support daily learning and student wellbeing.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskQuestion(
              "Tell me about hostel rooms, dining options, library exam hours, and shuttle routes on campus."
            )
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 self-start lg:self-auto whitespace-nowrap cursor-pointer"
        >
          Ask AI about housing & amenities
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Featured Photographed Spaces */}
      <section className="space-y-12">
        {featured.map((facility, idx) => {
          const isReversed = idx % 2 === 1;
          const imgSrc = facility.imageKey
            ? CAMPUS_IMAGES[facility.imageKey]
            : "";
          return (
            <article
              key={facility.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 border-b border-[#E4E2DC] last:border-b-0 last:pb-0"
            >
              <div
                className={`lg:col-span-6 ${isReversed ? "lg:order-2" : ""}`}
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E4E2DC] bg-[#F4F3EF]">
                  <SmartImage
                    src={imgSrc}
                    alt={facility.name}
                    fallbackLabel={facility.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div
                className={`lg:col-span-6 space-y-4 ${
                  isReversed ? "lg:order-1" : ""
                }`}
              >
                <p className="text-xs text-[#565B65]">
                  <span className="text-[#1B3B6F] font-medium">
                    {facility.category}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{facility.capacity}</span>
                </p>

                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A1F]">
                  {facility.name}
                </h2>

                <p className="text-[15px] leading-relaxed text-[#565B65]">
                  {facility.description}
                </p>

                <ul className="pt-1 space-y-1.5 text-sm text-[#2D3139] list-disc pl-5">
                  {facility.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>

                <p className="pt-2 text-xs text-[#565B65]">
                  Hours: <span className="text-[#181A1F]">{facility.hours}</span>
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Additional Campus Services (Typographic Cards) */}
      <section className="pt-10 border-t border-[#E4E2DC] space-y-6">
        <h2 className="font-display text-2xl font-semibold text-[#181A1F]">
          Daily Student Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {supportServices.map((service, idx) => (
            <article
              key={service.id}
              className="bg-white border border-[#E4E2DC] rounded-xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2.5">
                <p className="text-xs text-[#565B65]">
                  <span className="text-[#1B3B6F] font-medium">
                    {service.category}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{service.capacity}</span>
                </p>
                <h3 className="font-display text-xl font-semibold text-[#181A1F]">
                  {service.name}
                </h3>
                <p className="text-sm leading-relaxed text-[#565B65]">
                  {service.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E4E2DC] space-y-1.5 text-xs text-[#565B65]">
                <p className={idx === 1 ? "font-bold italic" : "font-bold"}>
                  {service.features.join(" · ")}
                </p>
                <p
                  className={`text-[#181A1F] ${
                    idx === 0 ? "underline italic" : "italic"
                  }`}
                >
                  Hours: {service.hours}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
