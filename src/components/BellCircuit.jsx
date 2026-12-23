import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSeen } from '../lib/useSeen.js';

const SHOTS = 1000;

// The first circuit most people meet in Qiskit: a Hadamard gate, a CNOT, then measure both
// qubits. They always agree, so only 00 and 11 come up, about half the time each. The counts are
// drawn here in the browser, one coin flip per shot.
// The wires run off both edges of the screen; the gates keep their size and only the gaps change.
export function Circuit() {
  const gate = (x, y, inner) => <svg x={x} y={y} overflow="visible"><g transform="translate(-32 -32)">{inner}</g></svg>;
  const meter = <><rect width="64" height="64" className="bell-hole" /><path d="M13 45a19 19 0 0 1 38 0M32 45L46 19" /></>;
  return (
    <svg className="circuit" height="190" role="img" aria-label="Quantum circuit with two qubits: a Hadamard gate, a CNOT gate, then both are measured" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="0" x2="100%" y1="50" y2="50" /><line x1="0" x2="100%" y1="140" y2="140" />
      {gate('21%', 50, <><rect width="64" height="64" fill="currentColor" /><text x="32" y="45" textAnchor="middle" stroke="none" className="bell-gate" fontSize="38" fontWeight="700">H</text></>)}
      <line x1="50%" x2="50%" y1="50" y2="162" /><circle cx="50%" cy="50" r="8" fill="currentColor" />
      {gate('50%', 140, <><circle cx="32" cy="32" r="22" className="bell-hole" /><path d="M10 32H54M32 10V54" /></>)}
      {gate('79%', 50, meter)}{gate('79%', 140, meter)}
    </svg>
  );
}

export default function BellCircuit() {
  const reduce = useReducedMotion();
  const [zeros, setZeros] = useState(0);
  const [done, setDone] = useState(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const run = () => {
    cancelAnimationFrame(raf.current);
    let n = 0, z = 0;
    const start = performance.now();
    // About a second for the thousand runs, however fast the screen is.
    const tick = () => {
      const goal = reduce ? SHOTS : Math.min(SHOTS, Math.ceil(performance.now() - start) + 1);
      for (; n < goal; n++) if (Math.random() < 0.5) z++;
      setZeros(z); setDone(n);
      if (n < SHOTS) raf.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const box = useSeen(run, 0.4);
  const bars = [['00', zeros], ['01', 0], ['10', 0], ['11', done - zeros]];
  return (
    <figure ref={box} className="bell">
      <dl>
        {bars.map(([name, n]) => (
          <div key={name}><dd>{n}<span style={{ height: (n / 600) * 72 }} /></dd><dt>{name}</dt></div>
        ))}
      </dl>
      <figcaption>This is a Bell pair, the hello world of Qiskit. In 1,000 runs the two qubits always agree.</figcaption>
      <button type="button" className="solid" onClick={run} disabled={done < SHOTS}>Run it again</button>
      <p className="sr-only" aria-live="polite">{done === SHOTS ? `00 came up ${zeros} times and 11 came up ${SHOTS - zeros} times` : ''}</p>
    </figure>
  );
}
