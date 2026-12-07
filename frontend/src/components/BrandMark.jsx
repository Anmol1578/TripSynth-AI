export default function BrandMark({ size = "md", showWordmark = false }) {
  const boxSize = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <div
        className={`${boxSize} bg-[#0D6E6E] flex items-center justify-center shadow-xs overflow-hidden`}
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8.5 21.5C8.5 16.5 13 15.5 16 15.5C19 15.5 23.5 14.5 23.5 9.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="8.5" cy="21.5" r="2.5" fill="#FFFFFF" />
          <circle cx="23.5" cy="9.5" r="2.75" fill="#FDE68A" />
          <path
            d="M16 6.5L17.1 9.4L20 10.5L17.1 11.6L16 14.5L14.9 11.6L12 10.5L14.9 9.4L16 6.5Z"
            fill="#FFFFFF"
            fillOpacity="0.9"
          />
        </svg>
      </div>
      {showWordmark && (
        <span className="font-semibold text-base tracking-tight text-[#18181B]">
          Trip<span className="text-[#0D6E6E]">Synth</span>
        </span>
      )}
    </div>
  );
}
