import logoMark from "@/assets/gajanana-ganesha-mark.png.asset.json";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <img
        src={logoMark.url}
        alt=""
        width={705}
        height={338}
        loading="eager"
        className="h-9 w-auto shrink-0 sm:h-10"
      />
      <div className="leading-none">
        <span className="block font-display text-xl font-bold tracking-[0.14em] text-primary sm:text-2xl">
          GAJANANA
        </span>
        {!compact && (
          <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:block">
            A World of Trusted Brands
          </span>
        )}
      </div>
    </div>
  );
}
