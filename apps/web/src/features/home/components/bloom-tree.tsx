// The tree that grows where the vine reaches the ground. Drawn on a 390-wide grid, trunk at x=195.

// The crown: 13 small leaves on an arc around the flower.
const CROWN = Array.from({ length: 13 }, (_, k) => {
  const angle = ((-215 + k * (250 / 12)) * Math.PI) / 180;
  const radius = k % 2 ? 46 : 60;
  return {
    k,
    x: Math.round(195 + radius * Math.cos(angle)),
    y: Math.round(478 + radius * Math.sin(angle)),
    rotate: Math.round((angle * 180) / Math.PI + 45),
    color: ["var(--leaf)", "var(--secondary)", "var(--leaf-soft)"][k % 3],
  };
});
/** This crown leaf turns cream when the visitor has just planted one. */
export const PLANTED_LEAF = 6;

/** Timeline (seconds after the finale arrives). The vine takes ~1.4s to reach the ground first. */
export const BLOOM_TIMING = {
  trunk: 1.2,
  branches: 2,
  crown: 2.3,
  crownStep: 0.09,
  flower: 3.1,
};

interface Props {
  bloomed: boolean;
  planted: boolean;
  className?: string;
}

/** Trunk → branches → crown of leaves → flower. Each part waits for the one before. */
export function BloomTree({ bloomed, planted, className }: Props) {
  return (
    // Cropped to the tree itself: x 105–285, y 390–762. The trunk's foot (195, 760) is the bottom middle.
    <svg viewBox="105 390 180 372" className={className} aria-hidden>
      <DrawnPath
        d="M195 760C195 700 191 620 195 520"
        length={260}
        drawn={bloomed}
        stroke="var(--secondary)"
        width={5}
        transition={`1s ease-out ${BLOOM_TIMING.trunk}s`}
      />
      <DrawnPath
        d="M194 610C176 590 160 566 150 540M196 585C214 566 232 548 244 520M194 560C184 540 176 522 172 500"
        length={120}
        drawn={bloomed}
        stroke="var(--secondary)"
        width={2.5}
        transition={`.8s ease-out ${BLOOM_TIMING.branches}s`}
      />

      {CROWN.map((leaf) => (
        <g
          key={leaf.k}
          style={{
            transform: `translate(${leaf.x}px, ${leaf.y}px) rotate(${leaf.rotate}deg) scale(${bloomed ? 1 : 0})`,
            transition: `transform .7s cubic-bezier(.2,.9,.3,1.35) ${(BLOOM_TIMING.crown + leaf.k * BLOOM_TIMING.crownStep).toFixed(2)}s`,
          }}
        >
          <path
            d="M0 0C0-11 9-20 21-20 21-9 12 0 0 0z"
            fill={planted && leaf.k === PLANTED_LEAF ? "var(--background)" : leaf.color}
          />
        </g>
      ))}

      {/* The flower opens last. */}
      <g
        style={{
          transform: `translate(195px, 470px) scale(${bloomed ? 1 : 0}) rotate(${bloomed ? 0 : -50}deg)`,
          transition: `transform 1.3s cubic-bezier(.2,.9,.3,1.2) ${BLOOM_TIMING.flower}s`,
        }}
      >
        <g fill="var(--background)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-20" rx="11" ry="20" transform={`rotate(${r})`} />
          ))}
        </g>
        <circle r="9" fill="var(--leaf)" />
      </g>
    </svg>
  );
}

interface DrawnPathProps {
  d: string;
  /** About the path's length, so the dash trick can hide all of it. */
  length: number;
  drawn: boolean;
  stroke: string;
  width: number;
  transition: string;
}

/** A path that "draws itself" by moving its dash offset. */
function DrawnPath({ d, length, drawn, stroke, width, transition }: DrawnPathProps) {
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      style={{
        strokeDasharray: length,
        strokeDashoffset: drawn ? 0 : length,
        transition: `stroke-dashoffset ${transition}`,
      }}
    />
  );
}
