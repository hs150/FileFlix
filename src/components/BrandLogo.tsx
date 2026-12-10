interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export function BrandLogo({
  variant = 'light',
  size = 'md',
  showTagline = false,
}: BrandLogoProps) {
  const iconPx = size === 'sm' ? 24 : 32;
  const fileInk = variant === 'dark' ? 'text-white' : 'text-[#0B2226]';
  const flixAccent = variant === 'dark' ? 'text-[#F59E0B]' : 'text-[#D9531E]';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/fileflix-symbol.svg"
        alt="FileFlix FF symbol"
        width={iconPx}
        height={iconPx}
        decoding="sync"
        className="shrink-0 block"
      />
      <span className="inline-flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight ${fileInk}`}>
          File<span className={flixAccent}>Flix</span>
        </span>
        {showTagline && (
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted mt-0.5">
            Local File Studio
          </span>
        )}
      </span>
    </span>
  );
}
