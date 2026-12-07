// Flat illustrations for product cards without a photo: one drawing per product type
// (art-kind.ts), tinted with the product's colour. Pure SVG, no image files.
import type { Art } from "./art-kind";

const SHADE = "rgba(0,0,0,0.18)";
const SHINE = "rgba(255,255,255,0.35)";

/** Label band with two text lines, used on bottles, jars and packs. */
function Label({ x, y, w, h, fill, ink }: { x: number; y: number; w: number; h: number; fill: string; ink: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill={fill} />
      <rect x={x + w * 0.2} y={y + h * 0.3} width={w * 0.6} height={h * 0.12} rx={0.6} fill={ink} opacity={0.75} />
      <rect x={x + w * 0.28} y={y + h * 0.58} width={w * 0.44} height={h * 0.08} rx={0.4} fill={ink} opacity={0.45} />
    </g>
  );
}

function Drawing({ art }: { art: Art }) {
  const { kind, color: c, accent: a } = art;
  switch (kind) {
    case "wine":
      return (
        <g>
          <path d="M45 6h10v20c0 5 9 9 9 18v46a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V44c0-9 9-13 9-18V6Z" fill="#23301f" />
          <path d="M45 6h10v20c0 5 9 9 9 18v46a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V44c0-9 9-13 9-18V6Z" fill={c} opacity={0.55} />
          <rect x={44.5} y={4} width={11} height={12} rx={1.5} fill={a === "#ffffff" ? "#7a1f2e" : a} />
          <Label x={38} y={56} w={24} h={22} fill="#f7f1e3" ink="#3b2a1a" />
          <path d="M40 40c1-5 4-8 6-10v56h-4a2 2 0 0 1-2-2V40Z" fill={SHINE} />
        </g>
      );
    case "sparkling":
      return (
        <g>
          <path d="M45 8h10v18c0 6 10 9 10 19v45a4 4 0 0 1-4 4H39a4 4 0 0 1-4-4V45c0-10 10-13 10-19V8Z" fill="#1f3a2a" />
          <path d="M43.5 4h13v20h-13z" fill={a} />
          <path d="M43.5 18h13v6h-13z" fill={SHADE} />
          <Label x={37} y={58} w={26} h={20} fill="#f7f1e3" ink="#1f3a2a" />
          <rect x={37} y={48} width={26} height={5} fill={a} opacity={0.9} />
          <path d="M39 44c1-6 4-10 6-12v56h-4a2 2 0 0 1-2-2V44Z" fill={SHINE} />
        </g>
      );
    case "spirit":
      return (
        <g>
          <rect x={44} y={6} width={12} height={10} rx={2} fill={a} />
          <path d="M46 16h8v8c6 1 12 4 12 10v54a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V34c0-6 6-9 12-10v-8Z" fill={c} stroke="rgba(0,0,0,0.2)" strokeWidth={0.8} />
          <path d="M36 50h28v36a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V50Z" fill={c} opacity={0.6} />
          <Label x={38} y={54} w={24} h={20} fill={a} ink="#ffffff" />
          <path d="M38 34c0-3 3-6 8-7v63h-4a4 4 0 0 1-4-4V34Z" fill={SHINE} />
        </g>
      );
    case "beer-bottle":
      return (
        <g>
          <rect x={45.5} y={6} width={9} height={6} rx={1} fill={a} />
          <path d="M46 11h8v16c0 4 8 7 8 14v48a4 4 0 0 1-4 4H42a4 4 0 0 1-4-4V41c0-7 8-10 8-14V11Z" fill={c} stroke="rgba(0,0,0,0.15)" strokeWidth={0.8} />
          <Label x={39.5} y={56} w={21} h={18} fill={a} ink="#1b2a4a" />
          <rect x={46} y={22} width={8} height={6} rx={1} fill={a} />
          <path d="M41 42c0-5 3-8 5-10v58h-3a2 2 0 0 1-2-2V42Z" fill={SHINE} />
        </g>
      );
    case "can":
      return (
        <g>
          <path d="M36 14h28l2 6v62l-2 6H36l-2-6V20z" fill={c} />
          <ellipse cx={50} cy={14} rx={14} ry={3} fill="#c9ced3" />
          <ellipse cx={50} cy={13.5} rx={9} ry={1.6} fill="#9aa1a8" />
          <rect x={34} y={38} width={32} height={24} fill={a} opacity={0.9} />
          <rect x={40} y={45} width={20} height={4} rx={1} fill={c} />
          <rect x={43} y={52} width={14} height={2.5} rx={1} fill={c} opacity={0.6} />
          <rect x={37} y={20} width={5} height={62} fill={SHINE} />
          <ellipse cx={50} cy={88} rx={14} ry={2.5} fill="#c9ced3" />
        </g>
      );
    case "water":
      return (
        <g>
          <rect x={45} y={6} width={10} height={6} rx={1} fill={a} />
          <path d="M45 12h10v6c7 2 11 6 11 12v56a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V30c0-6 4-10 11-12v-6Z" fill="#d9ecf5" stroke="#9fc3d6" strokeWidth={0.8} />
          <path d="M34 40h32M34 72h32" stroke="#9fc3d6" strokeWidth={0.8} />
          <rect x={34} y={48} width={32} height={18} fill={a} />
          <path d="M44 54c3-3 9-3 12 0" stroke="#ffffff" strokeWidth={1.6} fill="none" />
          <rect x={37} y={26} width={4} height={60} rx={2} fill={SHINE} />
        </g>
      );
    case "soda-bottle":
      return (
        <g>
          <rect x={45} y={6} width={10} height={6} rx={1} fill={a === "#ffffff" ? c : a} />
          <path d="M45 12h10v8c6 3 10 7 10 13v6c-2 3-2 6 0 9v38a6 6 0 0 1-6 6H41a6 6 0 0 1-6-6V48c2-3 2-6 0-9v-6c0-6 4-10 10-13v-8Z" fill={c} opacity={0.85} />
          <rect x={35} y={52} width={30} height={16} fill={a} />
          <rect x={41} y={57} width={18} height={5} rx={2} fill={c} />
          <rect x={38} y={30} width={4} height={56} rx={2} fill={SHINE} />
        </g>
      );
    case "carton":
    case "juice":
      return (
        <g>
          <path d="M38 24l6-12h12l6 12v66H38z" fill={kind === "juice" ? "#ffffff" : "#f4f6f8"} stroke="rgba(0,0,0,0.12)" strokeWidth={0.8} />
          <path d="M44 12h12l6 12H38z" fill={c} opacity={0.85} />
          <rect x={47} y={6} width={6} height={6} rx={1} fill={c} />
          <rect x={38} y={44} width={24} height={30} fill={c} />
          {kind === "juice" ? <circle cx={50} cy={59} r={8} fill="#ffffff" opacity={0.85} /> : <path d="M42 64c3-6 13-6 16 0" stroke="#ffffff" strokeWidth={2} fill="none" />}
          <rect x={38} y={24} width={4} height={66} fill={SHADE} opacity={0.4} />
        </g>
      );
    case "bag":
      return (
        <g>
          <path d="M32 14h36l-2 6 3 64-3 6H34l-3-6 3-64z" fill={c} />
          <path d="M32 14h36l-2 6H34z" fill={SHADE} />
          <path d="M34 84h32l-1 6H35z" fill={SHADE} />
          <path d="M50 34 62 60H38z" fill={a} opacity={0.95} />
          <rect x={38} y={66} width={24} height={4} rx={1} fill={a} opacity={0.8} />
          <rect x={36} y={22} width={4} height={58} rx={2} fill={SHINE} />
        </g>
      );
    case "bar":
      return (
        <g transform="rotate(-12 50 50)">
          <rect x={18} y={38} width={64} height={26} rx={3} fill={c} />
          <path d="M18 38h8v26h-8zM74 38h8v26h-8z" fill={SHADE} />
          <rect x={34} y={45} width={32} height={6} rx={2} fill={a} />
          <rect x={40} y={54} width={20} height={3} rx={1.5} fill={a} opacity={0.7} />
          <rect x={20} y={40} width={60} height={3} rx={1.5} fill={SHINE} />
        </g>
      );
    case "box":
      return (
        <g>
          <path d="M30 18h34l8-6v70l-8 8H30z" fill={c} />
          <path d="M64 18l8-6v70l-8 8z" fill={SHADE} />
          <path d="M30 18l8-6h34l-8 6z" fill={c} opacity={0.75} />
          <rect x={34} y={30} width={26} height={8} rx={1.5} fill={a} />
          <circle cx={47} cy={60} r={12} fill={a} opacity={0.85} />
          <circle cx={47} cy={60} r={6} fill={c} opacity={0.6} />
        </g>
      );
    case "jar":
    case "tub":
      return (
        <g>
          <rect x={34} y={kind === "tub" ? 22 : 16} width={32} height={kind === "tub" ? 10 : 12} rx={2} fill={kind === "tub" ? c : a === "#ffffff" ? "#b08d57" : a} />
          <rect x={32} y={kind === "tub" ? 30 : 26} width={36} height={kind === "tub" ? 60 : 64} rx={kind === "tub" ? 4 : 8} fill={kind === "tub" ? "#f4f6f8" : c} stroke="rgba(0,0,0,0.12)" strokeWidth={0.8} />
          <Label x={34} y={46} w={32} h={26} fill={kind === "tub" ? c : "#f7f1e3"} ink={kind === "tub" ? "#ffffff" : "#3b2a1a"} />
          <rect x={35} y={32} width={4} height={54} rx={2} fill={SHINE} />
        </g>
      );
    case "sauce":
      return (
        <g>
          <rect x={46} y={6} width={8} height={10} rx={1.5} fill={a === "#ffffff" ? "#2a2a2a" : a} />
          <path d="M46 16h8v6c6 2 10 6 10 12v52a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6V34c0-6 4-10 10-12v-6Z" fill={c} />
          <Label x={38} y={50} w={24} h={22} fill="#f7f1e3" ink={c} />
          <rect x={39} y={34} width={4} height={52} rx={2} fill={SHINE} />
        </g>
      );
    case "coffee":
      return (
        <g>
          <path d="M34 14h32l2 76H32z" fill={c} />
          <path d="M34 14h32l-2 6H36z" fill={SHADE} />
          <rect x={38} y={38} width={24} height={28} rx={2} fill={a} />
          <ellipse cx={50} cy={52} rx={5} ry={7} fill={c} />
          <path d="M50 46c-2 4 2 8 0 12" stroke={a} strokeWidth={1.2} fill="none" />
        </g>
      );
    case "eggs":
      return (
        <g>
          <path d="M14 52h72l-6 26H20z" fill="#c9b79c" />
          {[24, 38, 52, 66].map((x) => (
            <ellipse key={x} cx={x + 4} cy={46} rx={6.5} ry={8.5} fill={c} stroke="rgba(0,0,0,0.12)" strokeWidth={0.6} />
          ))}
          <path d="M14 52h72v4H14z" fill="#b09d80" />
        </g>
      );
    case "bread":
      return (
        <g>
          <path d="M18 58c0-16 14-26 32-26s32 10 32 26v12a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill={c} />
          <path d="M18 58c0-16 14-26 32-26s32 10 32 26" fill="none" stroke={a} strokeWidth={2} />
          <path d="M34 42l-4 10M48 38l-3 11M62 42l-4 10" stroke={a} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M18 66h64v4a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill={SHADE} />
        </g>
      );
    case "fruit":
      return (
        <g>
          <circle cx={40} cy={58} r={17} fill={c} />
          <circle cx={60} cy={56} r={17} fill={c} />
          <circle cx={50} cy={70} r={17} fill={c} />
          <path d="M60 39c2-6 6-9 12-9-1 6-5 9-12 9Z" fill={a} />
          <path d="M58 40c0-4-1-7-3-9" stroke="#6b4a2a" strokeWidth={1.6} fill="none" />
          <circle cx={34} cy={52} r={4} fill={SHINE} />
          <circle cx={45} cy={64} r={4} fill={SHINE} />
        </g>
      );
    case "veg":
      return (
        <g>
          <path d="M50 88c-16 0-24-14-20-30 2-9 10-16 20-16s18 7 20 16c4 16-4 30-20 30Z" fill={c} />
          <path d="M50 42c-4-10-12-16-20-18 4 8 10 14 20 18ZM50 42c4-12 12-18 22-20-4 10-12 16-22 20ZM50 42V24" stroke="#2f6b3a" strokeWidth={2} fill="#3d8a4a" />
          <path d="M40 60c2 10 6 18 10 22" stroke={SHADE} strokeWidth={2} fill="none" />
          <circle cx={42} cy={56} r={4} fill={SHINE} />
        </g>
      );
    case "meat":
      return (
        <g>
          <path d="M22 50c0-14 14-22 30-22 18 0 28 10 28 22 0 14-12 22-30 22-16 0-28-6-28-22Z" fill={c} />
          <path d="M30 50c0-8 10-14 22-14 12 0 20 6 20 14" stroke={a} strokeWidth={3} fill="none" />
          <path d="M40 56c6 4 16 4 22-2" stroke={a} strokeWidth={2} fill="none" opacity={0.7} />
          <ellipse cx={64} cy={50} rx={4} ry={3} fill={a} />
          <path d="M22 50c0 12 10 20 28 22-14 6-30-2-28-22Z" fill={SHADE} />
        </g>
      );
    case "fish":
      return (
        <g>
          <path d="M16 52c10-14 28-20 44-14 8 3 14 8 18 14-4 6-10 11-18 14-16 6-34 0-44-14Z" fill={c} />
          <path d="M78 52l10-12v24z" fill={c} />
          <circle cx={30} cy={48} r={3} fill="#1b2a4a" />
          <path d="M44 42c4 6 4 14 0 20M56 42c4 6 4 14 0 20" stroke={a} strokeWidth={1.6} fill="none" opacity={0.6} />
          <path d="M20 52c10 8 30 12 44 8" stroke={SHADE} strokeWidth={2} fill="none" />
        </g>
      );
    case "cheese":
      return (
        <g>
          <path d="M18 64 72 34l12 12v26H18z" fill={c} />
          <path d="M18 64h66v8H18z" fill={a} opacity={0.7} />
          <path d="M72 34l12 12H18z" fill={SHINE} />
          <circle cx={36} cy={60} r={3.5} fill={a} opacity={0.55} />
          <circle cx={58} cy={52} r={4} fill={a} opacity={0.55} />
          <circle cx={70} cy={62} r={2.5} fill={a} opacity={0.55} />
        </g>
      );
    case "ice":
      return (
        <g>
          <path d="M28 20h44l-4 68H32z" fill="#e8f3f9" stroke="#9fc3d6" strokeWidth={1} />
          <path d="M28 20h44l-2 8H30z" fill={a} />
          {[[38, 46], [54, 44], [44, 60], [58, 62], [40, 74], [56, 76]].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x - 6} y={y - 6} width={12} height={12} rx={2} fill="#ffffff" stroke="#9fc3d6" strokeWidth={0.8} />
          ))}
        </g>
      );
    case "spray":
      return (
        <g>
          <path d="M42 10h14l6 6h8v6h-8l-4 4H42z" fill={a === "#ffffff" ? "#2a2a2a" : a} />
          <path d="M42 26h16v6c6 3 10 8 10 14v40a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V46c0-6 4-11 10-14z" fill={c} />
          <Label x={36} y={52} w={28} h={22} fill="#ffffff" ink={c} />
          <rect x={35} y={44} width={4} height={42} rx={2} fill={SHINE} />
        </g>
      );
    case "pump":
      return (
        <g>
          <path d="M46 8h16v5H52v9h-6z" fill="#2a2a2a" />
          <rect x={44} y={20} width={12} height={8} rx={1} fill="#4a4a4a" />
          <rect x={34} y={28} width={32} height={62} rx={8} fill={c} />
          <Label x={37} y={46} w={26} h={28} fill="#ffffff" ink={c} />
          <rect x={37} y={32} width={4} height={54} rx={2} fill={SHINE} />
        </g>
      );
    case "tube":
      return (
        <g transform="rotate(-8 50 50)">
          <rect x={44} y={80} width={12} height={10} rx={2} fill={a === "#ffffff" ? "#2a2a2a" : a} />
          <path d="M34 12h32l-4 68H38z" fill={c} />
          <path d="M34 12h32v4H34z" fill={SHADE} />
          <rect x={40} y={34} width={20} height={26} rx={2} fill="#ffffff" opacity={0.9} />
          <rect x={44} y={42} width={12} height={4} rx={1} fill={c} />
          <circle cx={50} cy={52} r={3} fill={c} opacity={0.6} />
        </g>
      );
    case "pills":
      return (
        <g>
          <path d="M26 26h40l8-6v60l-8 8H26z" fill="#ffffff" stroke="rgba(0,0,0,0.12)" strokeWidth={0.8} />
          <path d="M66 26l8-6v60l-8 8z" fill="#e6ebef" />
          <rect x={26} y={26} width={40} height={12} fill={c} />
          <rect x={42} y={48} width={8} height={22} rx={1} fill={c} />
          <rect x={35} y={55} width={22} height={8} rx={1} fill={c} />
          <rect x={70} y={64} width={18} height={8} rx={4} fill={c} transform="rotate(-30 79 68)" />
        </g>
      );
    case "diapers":
      return (
        <g>
          <path d="M24 22h52a4 4 0 0 1 4 4v60H20V26a4 4 0 0 1 4-4Z" fill={c} />
          <path d="M20 30h60" stroke={SHINE} strokeWidth={2} />
          <circle cx={50} cy={54} r={14} fill="#ffffff" />
          <path d="M44 52a2 2 0 1 0 0.1 0M56 52a2 2 0 1 0 0.1 0M45 59c3 3 7 3 10 0" stroke={c} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <rect x={30} y={74} width={40} height={6} rx={2} fill="#ffffff" opacity={0.8} />
        </g>
      );
    case "perfume":
      return (
        <g>
          <rect x={44} y={10} width={12} height={10} rx={2} fill={a} />
          <rect x={47} y={20} width={6} height={6} fill="#c9ced3" />
          <rect x={30} y={26} width={40} height={60} rx={8} fill={c} opacity={0.9} stroke="rgba(0,0,0,0.15)" strokeWidth={0.8} />
          <rect x={36} y={32} width={28} height={48} rx={5} fill="#ffffff" opacity={0.25} />
          <rect x={40} y={50} width={20} height={10} rx={1} fill={a} />
          <rect x={33} y={30} width={4} height={50} rx={2} fill={SHINE} />
        </g>
      );
    case "flowers":
      return (
        <g>
          <path d="M38 52l12 38 12-38z" fill="#7fb07a" />
          <path d="M34 52h32l-6 14H40z" fill="#f2e6d0" />
          {[[38, 38], [50, 30], [62, 38], [44, 46], [56, 46], [50, 40]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={8} fill={c} />
              <circle cx={x} cy={y} r={3.2} fill="rgba(0,0,0,0.18)" />
            </g>
          ))}
          <path d="M30 44c-4-6-2-12 4-14M70 44c4-6 2-12-4-14" stroke={a} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    case "cake":
      return (
        <g>
          <ellipse cx={50} cy={84} rx={34} ry={5} fill="#e0d6c6" />
          <rect x={22} y={52} width={56} height={30} rx={3} fill={c} />
          <rect x={28} y={34} width={44} height={20} rx={3} fill={c} />
          <path d="M22 56c4 5 8 5 12 0s8-5 12 0 8 5 12 0 8-5 12 0 6 4 8 0" stroke={a} strokeWidth={3} fill="none" />
          <path d="M28 38c4 4 8 4 11 0s8-4 11 0 8 4 11 0 8-4 11 0" stroke={a} strokeWidth={2.5} fill="none" />
          <rect x={48.5} y={20} width={3} height={14} fill="#f2c94c" />
          <path d="M50 12c3 4 3 6 0 8-3-2-3-4 0-8Z" fill="#f29c38" />
        </g>
      );
    case "balloon":
      return (
        <g>
          <path d="M50 60c-2 10 4 18 0 30" stroke="#8a8a8a" strokeWidth={1} fill="none" />
          <path d="M38 50c-2 14 2 24 4 40M62 50c2 14-2 24-4 40" stroke="#8a8a8a" strokeWidth={1} fill="none" />
          <ellipse cx={36} cy={36} rx={13} ry={16} fill={a === "#ffffff" ? "#b08d57" : a} />
          <ellipse cx={64} cy={36} rx={13} ry={16} fill={c} opacity={0.8} />
          <ellipse cx={50} cy={42} rx={14} ry={17} fill={c} />
          <ellipse cx={45} cy={34} rx={3} ry={5} fill={SHINE} />
        </g>
      );
    case "gift":
      return (
        <g>
          <rect x={24} y={40} width={52} height={46} rx={2} fill={c} />
          <rect x={20} y={30} width={60} height={14} rx={2} fill={c} />
          <path d="M20 30h60v14H20z" fill={SHINE} opacity={0.4} />
          <rect x={46} y={30} width={8} height={56} fill={a} />
          <path d="M50 30c-6-12-20-12-16-2 2 4 10 3 16 2ZM50 30c6-12 20-12 16-2-2 4-10 3-16 2Z" fill={a} />
        </g>
      );
    case "cup":
      return (
        <g>
          <path d="M30 22h40l-6 66H36z" fill={c} />
          <path d="M28 18h44v6H28z" fill="#e8e8e8" />
          <path d="M33 40h34l-1 10H34z" fill="#ffffff" opacity={0.9} />
          <rect x={36} y={26} width={4} height={56} rx={2} fill={SHINE} />
        </g>
      );
    case "roll":
      return (
        <g>
          <rect x={24} y={30} width={52} height={50} rx={4} fill={c} />
          <ellipse cx={50} cy={30} rx={26} ry={8} fill="#ffffff" stroke="rgba(0,0,0,0.12)" strokeWidth={0.8} />
          <ellipse cx={50} cy={30} rx={8} ry={3} fill="#c9b79c" />
          <path d="M24 46h52M24 64h52" stroke={SHADE} strokeWidth={1} />
          <rect x={28} y={34} width={4} height={42} rx={2} fill={SHINE} />
        </g>
      );
    case "battery":
      return (
        <g>
          {[30, 50].map((x) => (
            <g key={x}>
              <rect x={x - 1} y={18} width={20} height={70} rx={4} fill={c} />
              <rect x={x + 5} y={14} width={8} height={5} rx={1} fill="#c9ced3" />
              <rect x={x - 1} y={18} width={20} height={22} rx={4} fill={a} />
              <rect x={x + 2} y={24} width={3} height={60} rx={1.5} fill={SHINE} />
            </g>
          ))}
        </g>
      );
    case "candle":
      return (
        <g>
          {[36, 50, 64].map((x, i) => (
            <g key={x}>
              <rect x={x - 4} y={38 + i * 4} width={8} height={48 - i * 4} rx={2} fill={c} />
              <path d={`M${x} ${30 + i * 4}c3 4 3 6 0 8-3-2-3-4 0-8Z`} fill={a} />
            </g>
          ))}
        </g>
      );
    default:
      return (
        <g>
          <circle cx={50} cy={50} r={30} fill={c} opacity={0.2} />
          <path d="M50 26l5 15h16l-13 9 5 16-13-10-13 10 5-16-13-9h16z" fill={c} />
        </g>
      );
  }
}

/** The illustration on its own, scaled to fill its box. */
export function ProductIllustration({ art, className }: { art: Art; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <ellipse cx={50} cy={94} rx={26} ry={3.5} fill="rgba(0,0,0,0.08)" />
      <Drawing art={art} />
    </svg>
  );
}
