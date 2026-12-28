/** Jasmine buds, defined once and repeated down every strand. */
export function StrandDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <pattern id="melati-bud" width="18" height="24" patternUnits="userSpaceOnUse">
          <path d="M9 0V24" stroke="#c9a45c" strokeWidth="0.8" opacity="0.7" />
          <path d="M9 6c4 2 5 8 0 12-5-4-4-10 0-12Z" fill="#f5f3ea" />
          <path d="M9 7c-3 0-6-2-7-5 4 0 6 2 7 5Z" fill="#7e9a78" />
        </pattern>
      </defs>
    </svg>
  );
}

export function Bloom({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M16 16C11 11 12 4 16 2c4 2 5 9 0 14Z"
          fill="#f5f3ea"
          stroke="#c9a45c"
          strokeWidth="0.6"
          transform={`rotate(${angle} 16 16)`}
        />
      ))}
      <circle cx="16" cy="16" r="2.6" fill="#c9a45c" />
    </svg>
  );
}

// [distance from the edge in %, length in % of the cover, sway delay in s]
const strands = [
  [1, 58, 0],
  [8, 40, -2.2],
  [16, 27, -4.1],
  [26, 14, -1.3],
  [37, 8, -3.4],
];

export function Curtain({ side }: { side: "left" | "right" }) {
  return (
    <div aria-hidden className={`m-curtain m-curtain-${side} pointer-events-none absolute inset-0`}>
      {strands.map(([offset, length, delay]) => (
        <div
          key={offset}
          className="m-strand absolute top-0 flex flex-col items-center"
          style={{ [side]: `${offset}%`, height: `${length}%`, animationDelay: `${delay}s` }}
        >
          <svg width="18" className="min-h-0 flex-1">
            <rect width="18" height="100%" fill="url(#melati-bud)" />
          </svg>
          <Bloom className="-mt-1 size-6 shrink-0" />
        </div>
      ))}
    </div>
  );
}
