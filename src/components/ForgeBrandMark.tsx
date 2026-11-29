/** Decorative shared mark. Adjacent brand text supplies the accessible name. */
export function ForgeBrandMark({className='h-8 w-8',animate=false}:{className?:string;animate?:boolean}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 128 128" width="34" height="34" className={`forge-brand-mark ${animate?'forge-brand-intro':''} ${className}`} data-testid="forge-brand-mark">
      <path className="forge-metal-upper" fill="var(--brand-ink)" d="M64 9 110 35 110 55 77 36 46 54 46 76 20 91 20 35Z" />
      <path className="forge-metal-lower" fill="var(--brand-trace)" d="M64 119 18 93 18 73 51 92 82 74 82 52 108 37 108 93Z" />
    </svg>
  );
}
