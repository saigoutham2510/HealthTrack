interface Props {
  pattern: string;
  name: string;
}

/**
 * Crisp offline SVG form illustrations for each movement pattern so users
 * always have a visual reference even without internet access.
 */
export function ExerciseVisual({ pattern, name }: Props) {
  const stroke = 'var(--accent)';
  const body = 'var(--text)';
  const muted = 'var(--muted)';

  return (
    <div
      style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <svg
        viewBox="0 0 220 110"
        width="220"
        height="110"
        role="img"
        aria-label={`${name} form illustration`}
      >
        {/* Ground line */}
        <line
          x1="16"
          y1="98"
          x2="204"
          y2="98"
          stroke={muted}
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {pattern === 'squat' && (
          <>
            {/* Standing */}
            <circle cx="58" cy="24" r="7" fill={muted} opacity="0.45" />
            <path
              d="M58 31 L58 62 M58 42 L48 54 M58 62 L52 96 M58 62 L64 96"
              stroke={muted}
              strokeOpacity="0.45"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Arrow */}
            <path
              d="M88 55 L112 55 M106 49 L112 55 L106 61"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Squat bottom */}
            <circle cx="152" cy="40" r="7" fill={body} />
            <path
              d="M152 47 L142 74 L164 74 L156 96"
              stroke={body}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M148 54 L164 56" stroke={body} strokeWidth="4" strokeLinecap="round" />
            <rect x="163" y="49" width="10" height="14" rx="3" fill={stroke} />
            <text x="155" y="16" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Chest tall · knees track toes
            </text>
          </>
        )}

        {pattern === 'hinge' && (
          <>
            {/* Standing */}
            <circle cx="52" cy="24" r="7" fill={muted} opacity="0.45" />
            <path
              d="M52 31 L52 62 L52 96 M52 42 L58 60"
              stroke={muted}
              strokeOpacity="0.45"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M84 55 L108 55 M102 49 L108 55 L102 61"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Hinge */}
            <circle cx="176" cy="42" r="7" fill={body} />
            <path
              d="M169 47 L134 58 L142 78 L140 96"
              stroke={body}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M160 51 L156 76" stroke={body} strokeWidth="4" strokeLinecap="round" />
            <circle cx="156" cy="80" r="5" fill={stroke} />
            <path d="M126 56 L114 56" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <text x="152" y="16" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Hips back · flat spine
            </text>
          </>
        )}

        {pattern === 'push' && (
          <>
            {/* High plank */}
            <circle cx="82" cy="42" r="6" fill={muted} opacity="0.45" />
            <path
              d="M76 46 L26 88 M72 52 L72 94"
              stroke={muted}
              strokeOpacity="0.45"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M98 62 L116 62 M110 56 L116 62 L110 68"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Bottom push-up */}
            <circle cx="192" cy="70" r="6.5" fill={body} />
            <path d="M185 73 L130 92" stroke={body} strokeWidth="4.5" strokeLinecap="round" />
            <path
              d="M178 76 L168 84 L178 96"
              stroke={body}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M188 44 L188 58 M183 53 L188 58 L193 53"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <text x="155" y="18" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Rigid plank · elbows ~45°
            </text>
          </>
        )}

        {pattern === 'pull' && (
          <>
            {/* Bench / support */}
            <rect x="34" y="66" width="52" height="6" rx="3" fill={muted} opacity="0.3" />
            <circle cx="164" cy="40" r="7" fill={body} />
            <path
              d="M157 44 L120 56 L116 96 M120 56 L136 96"
              stroke={body}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Pulling arm */}
            <path
              d="M148 49 L142 66 L152 72"
              stroke={body}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect x="148" y="68" width="12" height="7" rx="2.5" fill={stroke} />
            {/* Up arrow */}
            <path
              d="M172 78 L172 56 M167 62 L172 56 L177 62"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <text x="142" y="16" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Pull elbow toward hip
            </text>
          </>
        )}

        {pattern === 'core' && (
          <>
            <circle cx="176" cy="64" r="6.5" fill={body} />
            <path
              d="M169 66 L68 78 L58 96"
              stroke={body}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M162 68 L158 94 L172 94"
              stroke={body}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Brace indicator */}
            <path
              d="M115 56 L115 68 M110 63 L115 68 L120 63"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <text x="115" y="18" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Brace ribs down · neutral hips
            </text>
          </>
        )}

        {pattern === 'cardio' && (
          <>
            {/* Stride */}
            <circle cx="116" cy="24" r="7" fill={body} />
            <path d="M114 31 L108 58" stroke={body} strokeWidth="4.5" strokeLinecap="round" />
            <path
              d="M112 38 L128 48 M112 38 L94 50"
              stroke={body}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <path
              d="M108 58 L126 76 L132 96 M108 58 L92 78 L80 92"
              stroke={body}
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Speed lines */}
            <path
              d="M46 40 L74 40 M36 52 L68 52 M48 64 L72 64"
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <text x="115" y="14" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Steady Zone-2 conversational pace
            </text>
          </>
        )}

        {pattern === 'mobility' && (
          <>
            {/* Seated / flow stretch */}
            <circle cx="110" cy="36" r="7" fill={body} />
            <path d="M110 43 L110 74" stroke={body} strokeWidth="4.5" strokeLinecap="round" />
            <path
              d="M110 74 L142 74 L154 94 M110 74 L78 82 L64 94"
              stroke={body}
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M110 50 L138 38 M110 50 L82 38"
              stroke={body}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            {/* Smooth rotation arc */}
            <path
              d="M84 26 Q110 14 136 26"
              stroke={stroke}
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            <text x="110" y="14" fontSize="9" fill={stroke} textAnchor="middle" fontWeight="700">
              Slow breath · controlled range
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
