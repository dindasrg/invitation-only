import { useId } from "react";

/** A band of tumpal triangles. Takes the current text colour. */
export function Tumpal({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden width="100%" height="24" className={`block ${flip ? "rotate-180" : ""} ${className}`}>
      <defs>
        <pattern id={id} width="28" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24L14 0L28 24Z" fill="currentColor" />
          <circle cx="14" cy="17" r="2.2" fill="var(--p-shell)" />
        </pattern>
      </defs>
      <rect width="100%" height="24" fill={`url(#${id})`} />
    </svg>
  );
}

function Flower({ x, y, r, petal, heart }: { x: number; y: number; r: number; petal: string; heart: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 50})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <path key={angle} d="M0 0C-20 -14 -18 -46 0 -50C18 -46 20 -14 0 0Z" fill={petal} transform={`rotate(${angle})`} />
      ))}
      <circle r="17" fill={heart} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <circle key={angle} cy="-9" r="3" fill={petal} transform={`rotate(${angle})`} />
      ))}
    </g>
  );
}

function Leaf({ x, y, angle, fill }: { x: number; y: number; angle: number; fill: string }) {
  return (
    <path
      d="M0 0C24 -30 70 -30 100 0C70 30 24 30 0 0Z"
      fill={fill}
      transform={`translate(${x} ${y}) rotate(${angle})`}
    />
  );
}

/** A flat bouquet, meant to be cropped by the edge it sits against. */
export function Buketan({ className = "" }: { className?: string }) {
  const shell = "var(--p-shell)";
  const teal = "var(--p-teal)";
  const red = "var(--p-red)";
  const cloth = "var(--p-cloth)";
  return (
    <svg aria-hidden viewBox="0 0 320 320" className={`pointer-events-none ${className}`}>
      <path d="M300 310C230 260 180 190 90 90M235 250C190 250 130 250 60 215M205 215C215 160 215 100 190 45" fill="none" stroke={teal} strokeWidth="6" strokeLinecap="round" />
      <Leaf x={225} y={250} angle={185} fill={teal} />
      <Leaf x={212} y={190} angle={-70} fill={teal} />
      <Leaf x={165} y={172} angle={165} fill={teal} />
      <Leaf x={260} y={275} angle={-95} fill={teal} />
      <Flower x={205} y={215} r={78} petal={shell} heart={teal} />
      <Flower x={92} y={94} r={52} petal={cloth} heart={red} />
      <Flower x={65} y={215} r={38} petal={shell} heart={teal} />
      <Flower x={192} y={50} r={34} petal={cloth} heart={teal} />
      <Flower x={285} y={140} r={46} petal={cloth} heart={red} />
      {[
        [38, 62],
        [140, 120],
        [30, 172],
        [238, 38],
        [130, 270],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill={shell} />
      ))}
    </svg>
  );
}
