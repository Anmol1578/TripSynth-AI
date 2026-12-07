import BrandMark from "./BrandMark";

export default function Navbar({ user, onLogout, totalTrips, rightContent }) {
  const displayName = user?.name || user?.email || "Traveler";
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className="no-print sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-[#E6E1D6]/80 shadow-[0_2px_16px_-6px_rgba(24,24,27,0.06)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandMark size="sm" showWordmark />
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F4F1EA] border border-[#E6E1D6] text-[10px] font-semibold uppercase tracking-wider text-[#57534E]">
            Studio
          </span>
        </div>

        {rightContent ? (
          rightContent
        ) : (
          <div className="flex items-center gap-2.5 sm:gap-3">
            {typeof totalTrips === "number" && (
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E7E2D8] text-xs text-[#57534E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0D6E6E]" />
                <span className="font-medium text-[#18181B] tabular-nums">
                  {totalTrips}
                </span>
                <span>{totalTrips === 1 ? "saved trip" : "saved trips"}</span>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E2D8]">
              <span className="h-6 w-6 rounded-full bg-[#0D6E6E] text-white text-[11px] font-semibold flex items-center justify-center">
                {initials || "T"}
              </span>
              <span className="text-xs font-medium text-[#3F3F46] truncate max-w-[150px]">
                {displayName}
              </span>
            </div>

            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#57534E] hover:text-[#18181B] bg-white hover:bg-[#F4F1EA] border border-[#E6E1D6] rounded-xl transition-all hover:shadow-2xs cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Sign out</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
