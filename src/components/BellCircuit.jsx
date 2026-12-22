import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play } from 'lucide-react';

const SHOTS = 1000;

// The first circuit most people meet in Qiskit: a Hadamard gate, a CNOT, then measure both
// qubits. They always agree, so only 00 and 11 come up, about half the time each. The counts are
// drawn here in the browser, one coin flip per shot.
export default function BellCircuit({ className = '' }) {
  const reduce = useReducedMotion();
  const [zeros, setZeros] = useState(null);
  const [done, setDone] = useState(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const run = () => {
    cancelAnimationFrame(raf.current);
    let n = 0, z = 0;
    const flip = (k) => { for (let i = 0; i < k && n < SHOTS; i++, n++) if (Math.random() < 0.5) z++; };
    const tick = () => {
      flip(reduce ? SHOTS : 16);
      setZeros(z); setDone(n);
      if (n < SHOTS) raf.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const bars = [['00', zeros ?? 0], ['01', 0], ['10', 0], ['11', done - (zeros ?? 0)]];
  const busy = done > 0 && done < SHOTS;
  return (
    <div className={`flex flex-col justify-between bg-[#0f62fe] p-6 text-white sm:p-8 ${className}`}>
      <svg viewBox="0 0 560 200" className="w-full" role="img" aria-label="Quantum circuit with two qubits: a Hadamard gate, a CNOT gate, then both are measured"
        fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M70 55H540M70 145H540" />
        <g stroke="none" fill="currentColor" className="font-mono" fontSize="22"><text x="8" y="62">|0⟩</text><text x="8" y="152">|0⟩</text></g>
        <rect x="130" y="25" width="60" height="60" rx="6" fill="#fff" />
        <text x="160" y="66" textAnchor="middle" stroke="none" fill="#0f62fe" fontSize="32" fontWeight="700">H</text>
        <path d="M290 55V167" /><circle cx="290" cy="55" r="9" fill="currentColor" /><circle cx="290" cy="145" r="22" fill="#0f62fe" /><path d="M268 145H312M290 123V167" />
        {[55, 145].map((y) => (
          <g key={y}>
            <rect x="400" y={y - 30} width="60" height="60" rx="6" fill="#0f62fe" />
            <path d={`M412 ${y + 12}a18 18 0 0 1 36 0M430 ${y + 12}L443 ${y - 12}`} />
          </g>
        ))}
      </svg>

      <div className="mt-6 flex items-end justify-between gap-6">
        <dl className="grid flex-1 grid-cols-4 gap-2 sm:gap-4">
          {bars.map(([name, n]) => (
            <div key={name} className="flex flex-col">
              <dd className="flex h-20 flex-col justify-end">
                <span className="font-mono text-[13px] tabular-nums">{done ? n : ''}</span>
                <span className="mt-1 block bg-white" style={{ height: Math.max(3, (n / SHOTS) * 88) }} />
              </dd>
              <dt className="mt-1.5 font-mono text-[13px]">{name}</dt>
            </div>
          ))}
        </dl>
        <button type="button" onClick={run} disabled={busy}
          className="btn-step inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-[15px] font-bold text-[#0f62fe] outline-offset-4 focus-visible:outline-white disabled:cursor-default">
          <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />{done ? 'Run again' : 'Run it'}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{done === SHOTS ? `00 came up ${zeros} times and 11 came up ${SHOTS - zeros} times` : ''}</p>
    </div>
  );
}
