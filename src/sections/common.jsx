// Shared layout pieces: every section uses the same edges and the same heading style.
export const WRAP = 'mx-auto w-full max-w-[1240px] px-5 sm:px-8';

export function Section({ id, label, children, className = '' }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`flex min-h-svh flex-col justify-center py-24 ${className}`}>
      <div className={WRAP}>{children}</div>
    </section>
  );
}

// Section heading: a small index number in mono, then the heading, with an optional
// italic serif half for the second sentence.
export function Heading({ id, index, children, soft }) {
  return (
    <header className="mb-10 grid gap-3 border-t border-line pt-5 sm:mb-14 sm:grid-cols-12">
      <p className="font-mono text-[12px] text-muted sm:col-span-2">{index}</p>
      <h2 id={`${id}-h`} className="font-display text-[clamp(34px,5.4vw,72px)] font-extrabold leading-[.95] tracking-[-0.035em] sm:col-span-10">
        {children}
        {soft && <span className="font-serif font-normal italic tracking-normal text-muted"> {soft}</span>}
      </h2>
    </header>
  );
}
