import BrandMark from "./BrandMark";

export default function Footer() {
  return (
    <footer className="no-print relative z-10 mt-auto border-t border-[#E6E1D6] bg-white/75 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-sm">
            <BrandMark size="sm" showWordmark />
            <p className="text-xs text-[#71717A] leading-relaxed">
              Crafted for effortless journeys — turn flight confirmations or a
              single prompt into a structured, shareable itinerary.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-[#57534E]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E6E1D6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0D6E6E]" />
              AI Route Synthesis
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E6E1D6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
              Booking PDF Extraction
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E6E1D6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              .ICS &amp; Print Export
            </span>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#F1EDE4] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
          <span>© {new Date().getFullYear()} TripSynth. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5 text-[#71717A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            All systems operational
          </span>
        </div>
      </div>
    </footer>
  );
}
