export const FORGE_BRAND_PATHS=Object.freeze({outer:'M64 8 116 64 64 120 12 64Z M64 31 34 64 64 97 94 64Z',core:'M64 42 86 64 64 86 42 64Z'});

/** Decorative shared mark. Adjacent brand text supplies the accessible name. */
export function ForgeBrandMark({className='h-8 w-8',animate=false}:{className?:string;animate?:boolean}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 128 128" width="34" height="34" className={`forge-brand-mark ${animate?'forge-brand-intro':''} ${className}`} data-testid="forge-brand-mark">
      <path className="forge-abstract-outer" fill="var(--brand-ink)" fillRule="evenodd" d={FORGE_BRAND_PATHS.outer} />
      <path className="forge-abstract-core" fill="var(--brand-trace)" d={FORGE_BRAND_PATHS.core} />
    </svg>
  );
}
