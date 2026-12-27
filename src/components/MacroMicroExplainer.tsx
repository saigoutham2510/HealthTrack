import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { AppState } from '../types';

interface ExplainerProps {
  state: AppState;
}

export function MacroMicroExplainer({ state }: ExplainerProps) {
  const [openMacro, setOpenMacro] = useState(false);
  const [openMicro, setOpenMicro] = useState(false);

  return (
    <div className="card col" style={{ gap: 8, marginTop: 8 }}>
      <div
        className="row between"
        style={{ gap: 8, cursor: 'pointer', borderRadius: 8 }}
        onClick={() => setOpenMacro(!openMacro)}
      >
        <div className="row small" style={{ gap: 6 }}>
          <Info size={14} color="var(--blue)" />
          <strong style={{ fontSize: 13 }}>What are Macros?</strong>
        </div>
        <ChevronDown size={14} color="var(--muted)" />
      </div>

      {openMacro && (
        <div
          className="col"
          style={{ gap: 8, borderTop: '1px solid var(--border)', paddingTop: 8 }}
        >
          {/* Protein */}
          <div className="tile" style={{ borderLeft: '4px solid var(--green)' }}>
            <div className="row between small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--green)' }}>Protein</span>
              <span className="badge badge-vegetarian" style={{ fontSize: 10 }}>
                Build & Repair
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="col" style={{ gap: 3 }}>
                <strong style={{ fontSize: 11 }}>What it does</strong>
                <p className="small muted">
                  Protein is made of amino acids — the building blocks of muscle,
                  skin, hair, enzymes, and hormones. When you strength train, protein
                  repairs micro-tears in muscle fibers so you come back stronger.
                </p>
                <strong style={{ fontSize: 11 }}>Why it matters for weight loss</strong>
                <p className="small muted">
                  Keeps you full longer (high satiety), protects muscle while you're in a
                  calorie deficit, and has a higher thermic effect (your body burns more
                  calories digesting protein than carbs or fat).
                </p>
              </div>
              <div className="col" style={{ gap: 3 }}>
                <strong style={{ fontSize: 11 }}>Daily target</strong>
                <p className="small muted">
                  {Math.round(state.profile.startingWeightKg * state.profile.proteinMinGPerKg)}–{' '}
                  {Math.round(state.profile.startingWeightKg * state.profile.proteinMaxGPerKg)} g
                  per day ({state.profile.proteinMinGPerKg}–{state.profile.proteinMaxGPerKg} g per kg of body weight).
                </p>
                <strong style={{ fontSize: 11 }}>Telugu food sources</strong>
                <p className="small muted">
                  Eggs, chicken breast, fish (chepala), mutton, paneer, moong dal, toor dal,
                  chana, curd, milk, soy chunks.
                </p>
              </div>
            </div>
            <div
              style={{
                marginTop: 8,
                width: '100%',
                height: 120,
                border: '1px solid var(--border)',
                borderRadius: 8,
                background: 'var(--surface-2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="100%" height="100%" viewBox="0 0 200 120" style={{ display: 'block' }}>
                {/* Plate outline */}
                <ellipse cx="100" cy="75" rx="70" ry="40" fill="none" stroke="var(--border)" strokeWidth="2" />
                {/* Protein portion */}
                <path
                  d="M 100 75 L 140 75 A 40 22 0 0 1 100 35 Z"
                  fill="var(--green)"
                  opacity="0.25"
                />
                <path
                  d="M 100 75 L 140 75 A 40 22 0 0 1 100 35 Z"
                  fill="none"
                  stroke="var(--green)"
                  strokeWidth="2.5"
                />
                <text x="120" y="55" fontSize="10" fill="var(--green)" fontWeight="700" textAnchor="middle">
                  30%
                </text>
                <text x="120" y="70" fontSize="8" fill="var(--muted)" textAnchor="middle">
                  Protein
                </text>
                {/* Carbs portion */}
                <path
                  d="M 100 75 L 100 35 A 70 40 0 0 1 170 75 Z"
                  fill="var(--orange)"
                  opacity="0.25"
                />
                <path
                  d="M 100 75 L 100 35 A 70 40 0 0 1 170 75 Z"
                  fill="none"
                  stroke="var(--orange)"
                  strokeWidth="2.5"
                />
                <text x="145" y="88" fontSize="9" fill="var(--muted)" textAnchor="middle">
                  40%
                </text>
                <text x="145" y="100" fontSize="7" fill="var(--muted)" textAnchor="middle">
                  Carbs
                </text>
                {/* Fat portion */}
                <path
                  d="M 100 75 L 170 75 A 70 40 0 0 1 30 75 Z"
                  fill="var(--blue)"
                  opacity="0.25"
                />
                <path
                  d="M 100 75 L 170 75 A 70 40 0 0 1 30 75 Z"
                  fill="none"
                  stroke="var(--blue)"
                  strokeWidth="2.5"
                />
                <text x="55" y="88" fontSize="9" fill="var(--muted)" textAnchor="middle">
                  25%
                </text>
                <text x="55" y="100" fontSize="7" fill="var(--muted)" textAnchor="middle">
                  Fat
                </text>
                {/* Center label */}
                <text x="100" y="78" fontSize="9" fill="var(--muted)" textAnchor="middle" fontWeight="600">
                  Telugu Plate
                </text>
              </svg>
            </div>
          </div>

          {/* Carbs */}
          <div className="tile" style={{ borderLeft: '4px solid var(--orange)' }}>
            <div className="row between small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--orange)' }}>Carbohydrates</span>
              <span className="badge badge-vegetarian" style={{ fontSize: 10 }}>
                Energy
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="col" style={{ gap: 3 }}>
                <strong style={{ fontSize: 11 }}>What it does</strong>
                <p className="small muted">
                  Carbs are your body's preferred fuel — especially for workouts, walking,
                  and brain function. They break down into glucose, which powers your cells.
                </p>
                <strong style={{ fontSize: 11 }}>Complex vs Simple</strong>
                <p className="small muted">
                  <strong>Complex (better):</strong> brown rice, ragi, jowar, whole wheat roti,
                  oats, sweet potato — digest slowly, steady energy.<br />
                  <strong>Simple (limit):</strong> white rice, sugar, sweets, soda — spike blood
                  sugar, then crash.
                </p>
              </div>
              <div className="col" style={{ gap: 3 }}>
                <strong style={{ fontSize: 11 }}>Daily target</strong>
                <p className="small muted">~200 g per day (adjust based on activity).</p>
                <strong style={{ fontSize: 11 }}>Telugu food sources</strong>
                <p className="small muted">
                  Rice (parboiled/brown), roti, ragi mudde, jowar roti, pongal, upma,
                  idli, dosa, potatoes.
                </p>
              </div>
            </div>
          </div>

          {/* Fat */}
          <div className="tile" style={{ borderLeft: '4px solid var(--blue)' }}>
            <div className="row between small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--blue)' }}>Fat</span>
              <span className="badge badge-vegetarian" style={{ fontSize: 10 }}>
                Hormones & Absorption
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="col" style={{ gap: 3 }}>
                <strong style={{ fontSize: 11 }}>What it does</strong>
                <p className="small muted">
                  Fat makes hormones (including testosterone and estrogen), absorbs
                  fat-soluble vitamins (A, D, E, K), and cushions organs. It's also a
                  concentrated energy source.
                </p>
                <strong style={{ fontSize: 11 }}>Healthy vs Unhealthy</strong>
                <p className="small muted">
                  <strong>Healthy:</strong> measured groundnut oil, sesame oil, ghee (1–2 tsp),
                  nuts, seeds, avocado.<br />
                  <strong>Limit:</strong> vanaspati, reused deep-fry oil, excess butter.
                </p>
              </div>
              <div className="col" style={{ gap: 3 }}>
                <strong style={{ fontSize: 11 }}>Daily target</strong>
                <p className="small muted">~70 g per day (measured oil/ghee).</p>
                <strong style={{ fontSize: 11 }}>Telugu food sources</strong>
                <p className="small muted">
                  Groundnut oil, sesame (nuvvu) oil, coconut, peanuts, cashews, ghee.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className="row between"
        style={{ gap: 8, cursor: 'pointer', borderRadius: 8, marginTop: 4 }}
        onClick={() => setOpenMicro(!openMicro)}
      >
        <div className="row small" style={{ gap: 6 }}>
          <Info size={14} color="var(--purple)" />
          <strong style={{ fontSize: 13 }}>What are Micros?</strong>
        </div>
        <ChevronDown size={14} color="var(--muted)" />
      </div>

      {openMicro && (
        <div
          className="col"
          style={{ gap: 8, borderTop: '1px solid var(--border)', paddingTop: 8 }}
        >
          {/* Fiber */}
          <div className="tile" style={{ borderLeft: '4px solid var(--green)' }}>
            <div className="row between small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--green)' }}>Fiber</span>
              <span className="badge" style={{ fontSize: 10, background: 'var(--green-soft)', color: 'var(--green)' }}>
                Digestion
              </span>
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              Undigestible plant carb that keeps bowel movements regular, feeds good gut
              bacteria, slows sugar absorption, and helps you feel full. Target{' '}
              <strong>~25 g/day</strong>.
            </p>
            <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>
              Sources: leafy greens (keerai), beans, dal, oats, fruits with skin, vegetables.
            </div>
          </div>

          {/* Sugar */}
          <div className="tile" style={{ borderLeft: '4px solid var(--orange)' }}>
            <div className="row between small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--orange)' }}>Added Sugar</span>
              <span className="badge" style={{ fontSize: 10, background: 'var(--orange-soft)', color: 'var(--orange)' }}>
                Limit
              </span>
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              Empty calories that spike blood glucose and insulin, promoting fat storage and
              hunger crashes. Keep added sugar under <strong>~50 g/day</strong> (ideally less).
            </p>
            <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>
              Watch for: sugar in tea/coffee, sodas, sweets, packaged snacks, sauces.
            </div>
          </div>

          {/* Sodium */}
          <div className="tile" style={{ borderLeft: '4px solid var(--blue)' }}>
            <div className="row between small" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: 'var(--blue)' }}>Sodium</span>
              <span className="badge" style={{ fontSize: 10, background: 'var(--blue-soft)', color: 'var(--blue)' }}>
                Water Balance
              </span>
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              Needed for nerve signals and fluid balance, but excess causes water retention
              (scale weight jumps) and high blood pressure. Aim under <strong>2,300 mg/day</strong>.
            </p>
            <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>
              Watch for: pickles, papad, processed snacks, restaurant food, excess salt in
              cooking.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
