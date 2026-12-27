export type PlateMealKind = 'breakfast' | 'lunch' | 'dinner';

const PLATE_COPY: Record<
  PlateMealKind,
  {
    vegTitle: string;
    vegLine1: string;
    vegLine2: string;
    protLine1: string;
    protLine2: string;
    carbLine: string;
    fatLine1: string;
    fatLine2: string;
  }
> = {
  breakfast: {
    vegTitle: 'Greens / Veg',
    vegLine1: 'Palakura · Tomato',
    vegLine2: 'Cucumber · Pudina',
    protLine1: 'Guddu Porutu',
    protLine2: '2 Whole + 3 Whites',
    carbLine: '2 Pesarattus / Ragi',
    fatLine1: '1 tsp oil',
    fatLine2: 'measured',
  },
  lunch: {
    vegTitle: 'Kura / Salad',
    vegLine1: 'Palakura · Bendakaya',
    vegLine2: 'Perugu Pachadi',
    protLine1: 'Kodi Vepudu /',
    protLine2: 'Miriyala Kodi (45g+)',
    carbLine: '½c Rice + ¾c Pappu',
    fatLine1: '1–2 tsp',
    fatLine2: 'groundnut oil',
  },
  dinner: {
    vegTitle: 'Light Kura',
    vegLine1: 'Beerakaya · Beans',
    vegLine2: 'Cucumber Salad',
    protLine1: 'Chepala Pulusu /',
    protLine2: 'Kodi Charu / Eggs',
    carbLine: '½c Rice / Charu only',
    fatLine1: '1–2 tsp',
    fatLine2: 'sesame / oil',
  },
};

/**
 * Top-down visual Telugu meal plate reference tailored per meal (Breakfast, Lunch, Dinner).
 */
export function PlateVisual({
  compact = false,
  meal = 'lunch',
}: {
  compact?: boolean;
  meal?: PlateMealKind;
}) {
  const size = compact ? 190 : 230;
  const c = PLATE_COPY[meal];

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
        aria-label={`Visual Telugu ${meal} plate ratio: 50% veggies, 30% lean protein, 15% smart carbs, 5% measured fat`}
      >
        <circle
          cx="122"
          cy="120"
          r="106"
          fill="var(--surface)"
          stroke="var(--border)"
          strokeWidth="3"
        />
        <circle cx="122" cy="120" r="96" fill="var(--surface-2)" />

        {/* 50% Veggies */}
        <path
          d="M 122 120 L 122 24 A 96 96 0 0 0 122 216 Z"
          fill="#16a34a"
          fillOpacity="0.24"
          stroke="#16a34a"
          strokeWidth="2.5"
        />
        {/* 30% Lean Protein */}
        <path
          d="M 122 120 L 122 24 A 96 96 0 0 1 213.3 149.7 Z"
          fill="#0d9488"
          fillOpacity="0.28"
          stroke="#0d9488"
          strokeWidth="2.5"
        />
        {/* 15% Smart Carbs */}
        <path
          d="M 122 120 L 213.3 149.7 A 96 96 0 0 1 122 216 Z"
          fill="#ea580c"
          fillOpacity="0.24"
          stroke="#ea580c"
          strokeWidth="2.5"
        />

        <line x1="122" y1="24" x2="122" y2="216" stroke="var(--surface)" strokeWidth="2.5" />
        <line x1="122" y1="120" x2="213.3" y2="149.7" stroke="var(--surface)" strokeWidth="2.5" />

        {/* 50% label */}
        <text x="74" y="98" textAnchor="middle" fill="var(--green)" fontSize="15" fontWeight="800">
          50%
        </text>
        <text x="74" y="114" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="700">
          {c.vegTitle}
        </text>
        <text x="74" y="128" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          {c.vegLine1}
        </text>
        <text x="74" y="139" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          {c.vegLine2}
        </text>

        {/* 30% label */}
        <text
          x="166"
          y="84"
          textAnchor="middle"
          fill="var(--accent)"
          fontSize="15"
          fontWeight="800"
        >
          30%
        </text>
        <text x="166" y="99" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="700">
          Lean Protein
        </text>
        <text x="166" y="112" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          {c.protLine1}
        </text>
        <text x="166" y="123" textAnchor="middle" fill="var(--muted)" fontSize="8.5">
          {c.protLine2}
        </text>

        {/* 15% label */}
        <text
          x="155"
          y="168"
          textAnchor="middle"
          fill="var(--orange)"
          fontSize="13"
          fontWeight="800"
        >
          15%
        </text>
        <text x="155" y="181" textAnchor="middle" fill="var(--text)" fontSize="10" fontWeight="700">
          Smart Carbs
        </text>
        <text x="155" y="193" textAnchor="middle" fill="var(--muted)" fontSize="8">
          {c.carbLine}
        </text>

        {/* 5% Fat side bowl */}
        <circle
          cx="248"
          cy="62"
          r="26"
          fill="#7c3aed"
          fillOpacity="0.22"
          stroke="#7c3aed"
          strokeWidth="2.2"
        />
        <text
          x="248"
          y="57"
          textAnchor="middle"
          fill="var(--purple)"
          fontSize="11"
          fontWeight="800"
        >
          5%
        </text>
        <text x="248" y="69" textAnchor="middle" fill="var(--text)" fontSize="8.5" fontWeight="700">
          Fat
        </text>
        <text x="248" y="100" textAnchor="middle" fill="var(--muted)" fontSize="8">
          {c.fatLine1}
        </text>
        <text x="248" y="110" textAnchor="middle" fill="var(--muted)" fontSize="8">
          {c.fatLine2}
        </text>
      </svg>
    </div>
  );
}
