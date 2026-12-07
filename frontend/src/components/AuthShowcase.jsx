export default function AuthShowcase() {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#F3EFE6]/90 via-[#FAF8F4]/85 to-[#EDF4F3]/90 backdrop-blur-[2px] border-l border-[#E6E1D6] p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
      <div className="relative z-10 max-w-md space-y-3">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-[#E5E0D5] text-[11px] font-semibold tracking-wide text-[#0D6E6E] uppercase shadow-2xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0D6E6E] opacity-50" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0D6E6E]" />
          </span>
          Smart Trip Studio
        </span>
        <h2 className="font-serif text-4xl xl:text-[44px] leading-[1.1] text-[#18181B]">
          Every booking, route, and local gem in one calm itinerary.
        </h2>
        <p className="text-sm text-[#57534E] leading-relaxed">
          Drop in a flight PDF or describe your ideal getaway. TripSynth turns
          scattered plans into a structured day-by-day guide you can share or
          sync to your calendar.
        </p>
      </div>

      {/* Layered Light-Mode Preview Stack with Gentle Float */}
      <div className="relative z-10 max-w-md my-6 space-y-3 animate-float-gentle">
        {/* Floating Live Route Pill */}
        <div className="ml-auto w-fit bg-white/95 backdrop-blur-xs border border-[#E6E1D6] rounded-full px-3.5 py-1.5 shadow-sm flex items-center gap-2.5 text-xs">
          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          <span className="font-medium text-[#18181B]">Flight JL-408 synced</span>
          <span className="font-mono text-[11px] text-[#78716C]">NRT → KIX</span>
        </div>

        {/* Main Curated Itinerary Card */}
        <div className="bg-white/95 backdrop-blur-xs rounded-3xl border border-[#E6E1D6] shadow-[0_20px_50px_-15px_rgba(24,24,27,0.09)] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-[#F1EDE4] pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6E]">
                Day 01 · Kyoto
              </p>
              <h3 className="font-serif text-2xl text-[#18181B] mt-0.5">
                Autumn in Kyoto &amp; Naoshima
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E6E1D6] font-mono text-[11px] font-medium text-[#57534E]">
              5 Days
            </span>
          </div>

          <div className="space-y-3.5">
            {[
              {
                time: "08:30",
                title: "Fushimi Inari early walk",
                note: "Enter before tour buses arrive; stop at Vermillion Cafe.",
              },
              {
                time: "12:15",
                title: "Nishiki Market tasting",
                note: "Matcha sweets, yuba skewers, and artisanal knife shops.",
              },
              {
                time: "16:00",
                title: "Kiyomizu-dera sunset",
                note: "Stroll down Ninenzaka stone lanes toward Gion.",
              },
            ].map((stop) => (
              <div
                key={stop.time}
                className="flex items-start gap-3.5 p-2.5 -mx-2.5 rounded-xl hover:bg-[#FAF9F6] transition-colors"
              >
                <span className="font-mono text-xs font-medium text-[#0D6E6E] bg-[#0D6E6E]/8 px-2.5 py-1 rounded-lg shrink-0">
                  {stop.time}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#18181B]">
                    {stop.title}
                  </p>
                  <p className="text-xs text-[#78716C] mt-0.5 leading-relaxed">
                    {stop.note}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3.5 border-t border-[#F1EDE4] flex items-center justify-between text-xs text-[#78716C]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0D6E6E]" />
              12 packing items ready
            </span>
            <span className="font-medium text-[#18181B]">Export .ICS / PDF</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-xs text-[#78716C] max-w-md">
        <span>Built for modern travelers</span>
        <span>Private &amp; shareable links</span>
      </div>
    </div>
  );
}
