/* Login page bus: drives in, opens the door, a passenger boards and takes the empty seat, then it drives off.
   The timings are in index.css (all parts share one 12s loop). */
const INK = "#0b1b3a";

/* head + shoulders of a seated passenger; (x, y) = bottom centre */
const Rider = ({ x, y = 104, shirt, skin = "#e8b48f", hair = INK }: any) => (
  <g transform={`translate(${x} ${y})`} stroke="none">
    <path d="M-11 0v-14q0-10 11-10t11 10V0z" fill={shirt} />
    <circle cy="-33" r="9" fill={skin} />
    <path d="M-9-34q0-10 9-10t9 10q-9-5-18 0z" fill={hair} />
  </g>
);

const Wheel = ({ x }: any) => (
  <g>
    <circle cx={x} cy="156" r="23" fill="#fff" />
    <g className="rs-wheel">
      <circle cx={x} cy="156" r="11" fill="#fff" />
      <path d={`M${x - 11} 156h22M${x} 145v22`} />
    </g>
  </g>
);

const Bus = () => (
  <svg viewBox="0 0 400 190" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {/* body */}
    <path d="M14 52q2-34 38-36h314q20 0 20 20v112q0 8-8 8H24q-10 0-10-10z" fill="#fff" />
    <path d="M30 30h340M14 114h372M14 123h372" />
    <path d="M14 134h372" stroke="#f47b20" strokeWidth="6" />

    {/* windows */}
    <path d="M24 104V60q2-20 22-20h40v64zM142 40h232v64H142z" fill="#dbeafe" />
    <path d="M200 40v64M258 40v64M316 40v64M146 52h224" />
    {[171, 229, 287, 345].map((x) => <path key={x} d={`M${x} 52v8m-4 5a4 5 0 1 0 8 0a4 5 0 1 0-8 0`} />)}

    {/* driver and passengers; the seat at x=284 is free until someone boards */}
    <Rider x={62} shirt="#0a3d8f" />
    <path d="M30 88q10-14 20-2" />
    <Rider x={170} shirt="#ef4444" hair="#5b3a29" />
    <Rider x={226} shirt="#14b8a6" skin="#b9805c" />
    <Rider x={346} shirt="#f5a623" skin="#f1c7a5" />
    <g className="rs-walker"><Rider x={0} y={0} shirt="#8b5cf6" /></g>
    <path d="M185 104V80M241 104V80M299 104V80M361 104V80" strokeWidth="4" />

    {/* door: the opening behind, the sliding leaf in front */}
    <path d="M96 40h38v122H96z" fill="#334155" />
    <g className="rs-door">
      <path d="M96 40h38v122H96z" fill="#fff" />
      <path d="M102 48h26v60h-26z" fill="#dbeafe" />
    </g>

    {/* lamps and mirror */}
    <path d="M14 140h10v10H14z" fill="#fde68a" />
    <path d="M376 140h10v12h-10z" fill="#ef4444" />
    <path d="M16 62H6v20" />
    <Wheel x={58} /><Wheel x={320} />
  </svg>
);

/* the person waiting at the stop (does not move with the bus) */
const Waiting = () => (
  <svg viewBox="0 0 400 190" fill="none">
    <g className="rs-waiting" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <path d="M110 150v28M121 150v28" strokeWidth="5" />
      <path d="M103 151v-27q0-12 12-12t12 12v27z" fill="#8b5cf6" />
      <circle cx="115" cy="101" r="10" fill="#e8b48f" />
      <path d="M105 100q0-11 10-11t10 11q-10-6-20 0z" fill={INK} />
    </g>
  </svg>
);

export default function RoadScene() {
  return (
    <div className="rs" aria-hidden="true">
      <div className="rs-road"><i /></div>
      <div className="rs-bus"><Bus /></div>
      <div className="rs-stop"><Waiting /></div>
    </div>
  );
}
