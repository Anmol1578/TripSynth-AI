export default function BrandMark({ size = "md" }) {
  const boxSize = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const iconSize = size === "sm" ? "w-4 h-4" : "w-4.5 h-4.5";

  return (
    <div
      className={`${boxSize} bg-[#0D6E6E] flex items-center justify-center text-white shrink-0 shadow-xs`}
    >
      <svg
        className={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
      </svg>
    </div>
  );
}
