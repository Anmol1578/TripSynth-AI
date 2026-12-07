export default function TravelBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle Topographic / Cartographic Latitude-Longitude Grid */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#C8C1B4 0.85px, transparent 0.85px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Warm Sunlit Ambient Washes (Light Mode) */}
      <div className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-[#0D6E6E]/[0.05] blur-3xl" />
      <div className="absolute bottom-[-120px] left-[28%] h-[380px] w-[380px] rounded-full bg-[#D97706]/[0.05] blur-3xl" />

      {/* Sweeping Great-Circle Flight Routes */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Subtle Contour Rings */}
        <circle
          cx="260"
          cy="340"
          r="210"
          stroke="#DDD6C8"
          strokeWidth="1"
          strokeDasharray="4 6"
          opacity="0.5"
        />
        <circle
          cx="260"
          cy="340"
          r="310"
          stroke="#E5DFD3"
          strokeWidth="1"
          opacity="0.45"
        />

        {/* Primary Flight Arc A */}
        <path
          d="M -40 520 Q 260 220 720 310 T 1480 140"
          stroke="#0D6E6E"
          strokeOpacity="0.16"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          className="animate-dash-flow"
        />

        {/* Secondary Flight Arc B */}
        <path
          d="M 1480 620 Q 1040 420 620 490 T -60 220"
          stroke="#B45309"
          strokeOpacity="0.13"
          strokeWidth="1.3"
          strokeDasharray="5 7"
          className="animate-dash-flow"
        />

        {/* Waypoint Beacons */}
        {[
          { cx: 260, cy: 335, label: "LIS" },
          { cx: 720, cy: 310, label: "ZRH" },
          { cx: 1090, cy: 230, label: "KIX" },
          { cx: 520, cy: 485, label: "FCO" },
        ].map((wp) => (
          <g key={wp.label}>
            <circle
              cx={wp.cx}
              cy={wp.cy}
              r="7"
              stroke="#0D6E6E"
              strokeOpacity="0.35"
              strokeWidth="1.2"
              className="animate-beacon"
            />
            <circle cx={wp.cx} cy={wp.cy} r="3" fill="#0D6E6E" fillOpacity="0.45" />
            <text
              x={wp.cx + 10}
              y={wp.cy + 4}
              fill="#78716C"
              fillOpacity="0.55"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {wp.label}
            </text>
          </g>
        ))}

        {/* Gliding Aircraft A */}
        <g className="animate-flight-a">
          <path
            d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
            fill="#0D6E6E"
            transform="translate(-10, -10) scale(0.85)"
          />
        </g>

        {/* Gliding Aircraft B */}
        <g className="animate-flight-b">
          <path
            d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
            fill="#0D6E6E"
            transform="translate(-10, -10) rotate(90 12 12) scale(0.82)"
          />
        </g>
      </svg>
    </div>
  );
}
