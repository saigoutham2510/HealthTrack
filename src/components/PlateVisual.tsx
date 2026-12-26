/**
 * Top-down visual plate reference (50% Veggies, 30% Lean Protein, 15% Smart Carbs, 5% Measured Fat)
 * tailored for Indian Non-Veg fat-loss & muscle-retention meals.
 */
export function PlateVisual({ compact = false }: { compact?: boolean }) {
  const size = compact ? 190 : 230;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        padding: compact ? '6px 0' : '8px 0',
      }}
    >
      <svg
        viewBox="0 0 280 240"
        width={size + 50}
        height={size}
        role="img"
        aria-label="Visual meal plate ratio: 50% veggies, 30% lean protein, 15% smart carbs, 5% measured fat"
      >
        {/* Outer plate rim */}
        <circle cx="122" cy="120" r="106" fill="var(--surface)" stroke="var(--border)" strokeWidth="3" />
        <circle cx="122" cy="120" r="96" fill="var(--surface-2)" />

        {/* Left half: 50% Veggies & Salad (top 122,24 -> bottom 122,216 via left arc) */}
        <path
          d="M 122 120 L 122 24 A 96 96 0 0 0 122 216 Z"
          fill="#16a34a"
          fillOpacity="0.24"
          stroke="#16a34a"
          strokeWidth="2.5"
        />

        {/* Top-right ~30% (108 deg from top clockwise -> 18 deg below right horizontal) */}
        {/* Angle -90deg (122,24) to +18deg: x = 122 + 96*cos(18°) = 213.3, y = 120 + 96*sin(18°) = 149.7 */}
        <path
          d="M 122 120 L 122 24 A 96 96 0 0 1 213.3 149.7 Z"
          fill="#0d9488"
          fillOpacity="0.28"
          stroke="#0d9488"
          strokeWidth="2.5"
        />

        {/* Bottom-right ~20% remaining on plate: 15% Smart Carbs (from +18deg to +90deg) */}
        <path
          d="M 122 120 L 213.3 149.7 A 96 96 0 0 1 122 216 Z"
          fill="#ea580c"
          fillOpacity="0.24"
          stroke="#ea580c"
          strokeWidth="2.5"
        />

        {/* Center divider lines crisp */}
        <line x1="122" y1="24" x2="122" y2="216" stroke="var(--surface)" strokeWidth="2.5" />
        <line x1="122" y1="120" x2="213.3" y2="149.7" stroke="var(--surface)" strokeWidth="2.5" />

        {/* 50% Veggies label */}
        <text x="74" y="98" textAnchor="middle" fill="var(--green)" fontSize="15" fontWeight="800">
          50%
        </text>
        <text x="74" y="114" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="700">
          Poriyal / Salad
        </text>
        <text x="74" y="128" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          Keerai · Thoran
        </text>
        <text x="74" y="139" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          Kosambari · Pachadi
        </text>

        {/* 30% Protein label */}
        <text x="166" y="84" textAnchor="middle" fill="var(--accent)" fontSize="15" fontWeight="800">
          30%
        </text>
        <text x="166" y="99" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="700">
          Lean Protein
        </text>
        <text x="166" y="112" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          Pepper Chicken / Fish
        </text>
        <text x="166" y="123" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          or Egg Podimas (40g+)
        </text>

        {/* 15% Carbs label */}
        <text x="155" y="168" textAnchor="middle" fill="var(--orange)" fontSize="13" fontWeight="800">
          15%
        </text>
        <text x="155" y="181" textAnchor="middle" fill="var(--text)" fontSize="10" fontWeight="700">
          Smart Carbs
        </text>
        <text x="155" y="193" textAnchor="middle" fill="var(--muted)" fontSize="8">
          ½c Rice / 2 Ragi Dosas
        </text>

        {/* Side small bowl: 5% Measured Healthy Fat */}
        <circle
          cx="248"
          cy="62"
          r="26"
          fill="#7c3aed"
          fillOpacity="0.22"
          stroke="#7c3aed"
          strokeWidth="2.2"
        />
        <text x="248" y="57" textAnchor="middle" fill="var(--purple)" fontSize="11" fontWeight="800">
          5%
        </text>
        <text x="248" y="69" textAnchor="middle" fill="var(--text)" fontSize="8.5" fontWeight="700">
          Fat
        </text>
        <text x="248" y="100" textAnchor="middle" fill="var(--muted)" fontSize="8">
          1–2 tsp gingelly
        </text>
        <text x="248" y="110" textAnchor="middle" fill="var(--muted)" fontSize="8">
          / coconut oil
        </text>
      </svg>
    </div>
  );
}
