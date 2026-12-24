/**
 * The pictures for the four steps, drawn from the company's own installations: pressure vessels with
 * black control valves, filter housings in a steel frame, and white pipework that joins every step.
 * They stand on the blue section, so bodies are cyan or navy and edges are white or navy.
 */
export const PIPE_SCENES = [WaterTest, QuoteSheet, SoftenerVessels, FilterChange];

const PIPE_Y = 110;
const WIDTH = 320;
const OUTLINE = { stroke: "var(--navy)", strokeWidth: 3, strokeLinejoin: "round" } as const;

function Scene({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} 250`}
      fill="none"
      className="block w-52 max-md:w-[min(8.5rem,34vw)] max-md:shrink-0 max-md:rounded-control md:overflow-visible"
      style={{ "--step": step } as React.CSSProperties}
    >
      <Pipe step={step} />
      {children}
    </svg>
  );
}

/**
 * Each picture carries its own length of pipe. Later pictures are drawn on top, so a pipe may run on to the
 * right behind them; it may only run to the left from the first picture of a row.
 */
function Pipe({ step }: { step: number }) {
  const leftRun = ["", "md:hidden", "xl:hidden", "md:hidden"][step];
  return (
    <>
      <PipeLength from={-1200} to={2} className={leftRun} />
      <PipeLength from={WIDTH - 2} to={2400} />
      <PipeLength from={-1} to={WIDTH + 2} isAnimated />
    </>
  );
}

interface PipeLengthProps {
  from: number;
  to: number;
  className?: string;
  isAnimated?: boolean;
}

function PipeLength({ from, to, className, isAnimated }: PipeLengthProps) {
  const line = `M${from} ${PIPE_Y}H${to}`;
  return (
    <g className={className} shapeRendering="crispEdges">
      <path d={line} stroke="#fff" strokeWidth="28" />
      <path d={`M${from} ${PIPE_Y + 9.5}H${to}`} stroke="var(--sky)" strokeWidth="9" />
      <path
        className={isAnimated ? "pipe-water" : undefined}
        pathLength="1"
        d={`M${from} ${PIPE_Y - 2}H${to}`}
        stroke="var(--cyan)"
        strokeWidth="6"
      />
    </g>
  );
}

/** The sleeve where two lengths of pipe are joined. */
function Coupling({ x }: { x: number }) {
  return <rect x={x - 9} y={PIPE_Y - 19} width="20" height="38" rx="2" fill="#fff" {...OUTLINE} />;
}

/** Edge of the dark parts, which would sink into the blue without it. */
const WHITE_EDGE = { stroke: "#fff", strokeWidth: 4, strokeLinejoin: "round" } as const;

const DROP = "c5 8 8 12 8 16a8 8 0 0 1-16 0c0-4 3-8 8-16Z";

/** 1. Water runs from a tap into a sample glass, and a hand meter reads it. */
function WaterTest() {
  return (
    <Scene step={0}>
      <Coupling x={30} />
      <path d="M74 96V74M54 72h40" stroke="var(--navy)" strokeWidth="9" strokeLinecap="round" />
      <path d="M62 94h24v28c0 6 4 9 10 9h6v15H88c-16 0-26-9-26-24Z" fill="#fff" {...OUTLINE} />
      <path className="pipe-drop" d={`M95 150${DROP}`} fill="var(--cyan)" />
      <path d="M66 182h58l-6 60H72Z" fill="#fff" />
      <path className="pipe-level" d="M69 204h52l-4 36H73Z" fill="var(--cyan)" />
      <path d="M66 182h58l-6 60H72Z" {...OUTLINE} />
      <path d="M190 150C182 180 160 160 146 184 138 200 128 176 108 178V226" stroke="#fff" strokeWidth="4" />
      <path d="M108 206v22" stroke="var(--navy)" strokeWidth="7" strokeLinecap="round" />
      <rect x="186" y="54" width="82" height="146" rx="12" fill="var(--navy)" {...WHITE_EDGE} />
      <rect x="198" y="68" width="58" height="46" rx="4" fill="#fff" {...OUTLINE} />
      <path d={`M212 78${DROP}`} fill="var(--cyan)" />
      <path d="M228 86h18M228 98h12" stroke="var(--navy)" strokeWidth="5" />
      <circle cx="227" cy="148" r="15" fill="#fff" {...OUTLINE} />
      <path d="M210 180h34" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </Scene>
  );
}

/** 2. The quote: which system, which size. */
function QuoteSheet() {
  return (
    <Scene step={1}>
      <rect x="46" y="14" width="184" height="228" rx="8" fill="var(--navy)" {...WHITE_EDGE} />
      <rect x="58" y="32" width="160" height="198" rx="2" fill="#fff" />
      <rect x="104" y="4" width="68" height="28" rx="6" fill="var(--sky)" {...OUTLINE} />
      <text x="72" y="66" fontSize="24" fontWeight="700" fill="var(--navy)">
        Quote
      </text>
      <g transform="translate(76 84)">
        <Vessel />
      </g>
      <g stroke="var(--line)" strokeWidth="7" strokeLinecap="round">
        <path d="M136 98h66M136 116h44" />
        <path d="M100 194h102M100 214h72" />
      </g>
      <rect x="132" y="132" width="74" height="32" rx="4" fill="var(--stage)" />
      <text x="169" y="155" fontSize="19" fontWeight="700" textAnchor="middle" fill="var(--blue)">
        LPH
      </text>
      <path className="pipe-tick" pathLength="1" d="m74 192 6 6 11-12" stroke="var(--blue)" strokeWidth="5" />
      <path className="pipe-tick" pathLength="1" d="m74 212 6 6 11-12" stroke="var(--blue)" strokeWidth="5" />
      <g transform="rotate(38 246 176)">
        <path d="M238 126h16v84l-8 18-8-18Z" fill="var(--cyan)" {...OUTLINE} />
        <path d="M238 208h16" {...OUTLINE} />
      </g>
    </Scene>
  );
}

/** A small vessel, as a picture on the quote. */
function Vessel() {
  return (
    <>
      <path d="M8 66 2 86h10l4-14h16l4 14h10l-6-20Z" fill="var(--deep)" />
      <path d="M4 18a20 16 0 0 1 40 0v40a20 14 0 0 1-40 0Z" fill="var(--blue)" />
      <rect x="15" y="30" width="18" height="14" rx="2" fill="var(--deep)" />
    </>
  );
}

/** 3. Two installed vessels with their control valves, as in the project photos. */
function SoftenerVessels() {
  return (
    <Scene step={2}>
      {[46, 166].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M14 196 4 242h20l8-30h36l8 30h20l-10-46Z" fill="var(--deep)" />
          <path d="M2 62a48 38 0 0 1 96 0v114a48 30 0 0 1-96 0Z" fill="var(--stage)" />
          <clipPath id={`vessel-${x}`}>
            <path d="M2 62a48 38 0 0 1 96 0v114a48 30 0 0 1-96 0Z" />
          </clipPath>
          <g clipPath={`url(#vessel-${x})`}>
            <rect className="pipe-level" y="66" width="100" height="144" fill="var(--cyan)" />
          </g>
          <path d="M2 62a48 38 0 0 1 96 0v114a48 30 0 0 1-96 0Z" {...OUTLINE} />
          <path d="M16 66v100" stroke="#fff" strokeOpacity="0.6" strokeWidth="6" strokeLinecap="round" />
          <rect x="38" y="8" width="24" height="18" rx="2" fill="var(--deep)" />
        </g>
      ))}
      <PipeLength from={34} to={280} />
      {[96, 216].map((x) => (
        <g key={x}>
          <rect
            x={x - 25}
            y="84"
            width="50"
            height="58"
            rx="5"
            fill="var(--deep)"
            stroke="#fff"
            strokeWidth="2"
          />
          <rect x={x - 16} y="93" width="32" height="16" rx="2" fill="var(--cyan)" />
          <path
            d={`M${x - 13} 125h.1M${x} 125h.1M${x + 13} 125h.1`}
            stroke="#fff"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </g>
      ))}
      <Coupling x={34} />
      <Coupling x={156} />
      <Coupling x={280} />
    </Scene>
  );
}

/** 4. Three filter housings in a steel frame. One is open and gets a new filter. */
function FilterChange() {
  return (
    <Scene step={3}>
      <path d="M40 244V40h204v204M40 66h204" stroke="var(--sky)" strokeWidth="9" />
      <rect x="54" y="92" width="176" height="36" rx="4" fill="var(--deep)" stroke="#fff" strokeWidth="2" />
      {[84, 142].map((x) => (
        <g key={x}>
          <path
            d={`M${x - 20} 128h40v92a12 12 0 0 1-12 12h-16a12 12 0 0 1-12-12Z`}
            fill="var(--cyan)"
            {...OUTLINE}
          />
          <path
            d={`M${x - 10} 140v74`}
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ))}
      <g className="pipe-rise">
        <rect x="184" y="138" width="32" height="86" rx="3" fill="#fff" {...OUTLINE} />
        <path d="M193 146v70M200 146v70M207 146v70" stroke="var(--sky)" strokeWidth="3" />
      </g>
      <path
        d="M274 214v-62M260 167l14-15 14 15"
        stroke="#fff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Scene>
  );
}
