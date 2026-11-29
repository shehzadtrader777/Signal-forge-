/** Decorative shared mark. Adjacent brand text supplies the accessible name. */
export function ForgeBrandMark({className='h-8 w-8'}:{className?:string}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 128 128" width="34" height="34" className={`forge-brand-mark ${className}`} data-testid="forge-brand-mark">
      <path className="forge-brand-surface" d="M64 5 111 32v64l-47 27-47-27V32Z" />
      <path className="forge-brand-rim" fill="none" strokeWidth="7" strokeLinejoin="round" d="M64 9 107 34v60l-43 25-43-25V34Z" />
      <path className="forge-brand-ink" fill="none" strokeWidth="10" strokeLinecap="square" strokeLinejoin="miter" d="M83 42H49l-10 11 10 11h29L89 75 77 87H43" />
      <path className="forge-brand-trace" fill="none" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" d="m34 93 18-18 13 7 26-32m-12 0h12v12" />
    </svg>
  );
}
