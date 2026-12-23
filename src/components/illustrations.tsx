import type { ReactNode } from "react";

// Drawings for the empty states, in the colors of the current theme.

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 240 180" className="h-auto w-60 max-w-full">
      <ellipse cx="120" cy="160" rx="92" ry="9" className="fill-line" />
      {children}
    </svg>
  );
}

/** The logo's ring, used as a coin. */
function Coin({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={radius} className="fill-amber" />
      <circle
        cx={x}
        cy={y}
        r={radius * 0.55}
        strokeWidth={radius * 0.2}
        className="fill-[#ffd6e0] stroke-on-brand"
      />
    </>
  );
}

function Sparkle({ x, y, size }: { x: number; y: number; size: number }) {
  const inner = size * 0.22;
  return (
    <path
      d={`M${x} ${y - size}L${x + inner} ${y - inner}L${x + size} ${y}L${x + inner} ${y + inner}L${x} ${y + size}L${x - inner} ${y + inner}L${x - size} ${y}L${x - inner} ${y - inner}Z`}
      className="fill-amber"
    />
  );
}

/** A calendar with free days and one coin. */
export function CalendarIllustration() {
  const days = Array.from({ length: 12 }, (_, index) => ({
    x: 73 + (index % 4) * 25,
    y: 76 + Math.floor(index / 4) * 25,
    index,
  }));
  return (
    <Scene>
      <rect
        x="58"
        y="26"
        width="124"
        height="132"
        rx="18"
        strokeWidth="3"
        className="fill-surface stroke-outline"
      />
      <path
        d="M58 60V44a18 18 0 0 1 18-18h88a18 18 0 0 1 18 18v16Z"
        className="fill-brand"
      />
      <path
        d="M88 16v20M152 16v20"
        strokeWidth="8"
        strokeLinecap="round"
        className="stroke-[#ffb8ca]"
      />
      {days.map(({ x, y, index }) => (
        <rect
          key={index}
          x={x}
          y={y}
          width="18"
          height="18"
          rx="6"
          className={index === 5 ? "fill-[#ffb8ca]" : "fill-line"}
        />
      ))}
      <Coin x={184} y={134} radius={25} />
      <Sparkle x={38} y={62} size={12} />
      <circle cx="206" cy="76" r="5" className="fill-brand" />
      <circle cx="42" cy="118" r="4" className="fill-person-pink" />
    </Scene>
  );
}

/** Columns still in outline, with a coin about to climb them. */
export function EmptyChartIllustration() {
  return (
    <Scene>
      <rect
        x="44"
        y="118"
        width="30"
        height="40"
        rx="8"
        className="fill-[#ffb8ca]"
      />
      <rect
        x="84"
        y="94"
        width="30"
        height="64"
        rx="8"
        className="fill-[#38c793]"
      />
      <rect
        x="124"
        y="68"
        width="30"
        height="90"
        rx="8"
        className="fill-brand"
      />
      <rect
        x="165.5"
        y="41.5"
        width="29"
        height="116"
        rx="8"
        strokeWidth="3"
        strokeDasharray="7 7"
        className="fill-none stroke-outline"
      />
      <path
        d="M58 98q36-8 48-30t40-28"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 10"
        className="stroke-ink"
      />
      <Coin x={59} y={96} radius={18} />
      <Sparkle x={152} y={34} size={12} />
      <circle cx="30" cy="70" r="5" className="fill-brand" />
      <circle cx="212" cy="58" r="4" className="fill-person-pink" />
    </Scene>
  );
}

/** A price tag that nobody filled in yet. */
export function PriceTagIllustration() {
  return (
    <Scene>
      <g transform="rotate(18 124 92)">
        <path
          d="M82 66 104 44h70a14 14 0 0 1 14 14v68a14 14 0 0 1-14 14h-70l-22-22a14 14 0 0 1-4-10V76a14 14 0 0 1 4-10Z"
          className="fill-brand"
        />
        <circle cx="100" cy="92" r="9" className="fill-canvas" />
        <rect
          x="120"
          y="66"
          width="50"
          height="12"
          rx="6"
          className="fill-on-brand"
        />
        <rect
          x="120"
          y="88"
          width="36"
          height="9"
          rx="4.5"
          className="fill-white/60"
        />
        <rect
          x="120"
          y="105"
          width="44"
          height="9"
          rx="4.5"
          className="fill-white/60"
        />
      </g>
      <path
        d="M102 85c2-40-34-70-54-50s2 40 24 34"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-ink"
      />
      <Coin x={62} y={136} radius={22} />
      <Sparkle x={206} y={44} size={13} />
      <circle cx="30" cy="96" r="5" className="fill-person-pink" />
      <circle cx="214" cy="112" r="4" className="fill-brand" />
    </Scene>
  );
}

/** A receipt with a few lines and the coin that paid for it. */
export function ReceiptIllustration() {
  return (
    <Scene>
      <path
        d="M72 22h96v132l-12-10-12 10-12-10-12 10-12-10-12 10-12-10-12 10Z"
        strokeWidth="3"
        strokeLinejoin="round"
        className="fill-surface stroke-outline"
      />
      <path
        d="M90 46h38"
        strokeWidth="10"
        strokeLinecap="round"
        className="stroke-brand"
      />
      <path
        d="M90 72h34M90 92h26M90 112h34M144 72h6M144 92h6M144 112h6"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-line"
      />
      <Coin x={176} y={128} radius={25} />
      <Sparkle x={48} y={58} size={12} />
      <circle cx="196" cy="58" r="5" className="fill-brand" />
      <circle cx="50" cy="118" r="4" className="fill-person-pink" />
    </Scene>
  );
}

/** A calculator next to a coin: the purchase before it happens. */
export function CalculatorIllustration() {
  const keys = Array.from({ length: 9 }, (_, index) => ({
    x: 82 + (index % 3) * 27,
    y: 78 + Math.floor(index / 3) * 25,
    index,
  }));
  return (
    <Scene>
      <rect
        x="68"
        y="18"
        width="104"
        height="140"
        rx="18"
        className="fill-brand"
      />
      <rect
        x="82"
        y="33"
        width="76"
        height="32"
        rx="9"
        className="fill-on-brand"
      />
      <path
        d="M128 49h18"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-[#ffd6e0]"
      />
      {keys.map(({ x, y, index }) => (
        <rect
          key={index}
          x={x}
          y={y}
          width="22"
          height="18"
          rx="6"
          className={index === 8 ? "fill-amber" : "fill-white/55"}
        />
      ))}
      <Coin x={52} y={134} radius={22} />
      <Sparkle x={196} y={54} size={12} />
      <circle cx="198" cy="112" r="5" className="fill-brand" />
      <circle cx="44" cy="70" r="4" className="fill-person-pink" />
    </Scene>
  );
}
