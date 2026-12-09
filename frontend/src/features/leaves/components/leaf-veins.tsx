/** Faint veins behind a paper leaf's content: a midrib on the diagonal and side veins. Takes the kind's colour. */
export function LeafVeins() {
  return (
    <svg
      viewBox="0 0 400 600"
      preserveAspectRatio="none"
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full opacity-[0.07]"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M30 580C150 420 260 230 380 20" />
        {[0.18, 0.34, 0.5, 0.66, 0.82].map((f) => {
          const x = 30 + 350 * f;
          const y = 580 - 560 * f;
          return (
            <g key={f}>
              <path
                d={`M${x} ${y}C${x - 60} ${y - 30} ${x - 120} ${y - 40} ${x - 170} ${y - 20}`}
              />
              <path
                d={`M${x} ${y}C${x + 30} ${y + 50} ${x + 50} ${y + 100} ${x + 50} ${y + 150}`}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
