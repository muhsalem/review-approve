import logoIcon from "@/assets/mawa-logo-icon.png";

export function BrandLogo({ compact = false, large = false }: { compact?: boolean; large?: boolean }) {
  return (
    <span className={`inline-flex items-center ${large ? "flex-col gap-5 text-center" : "gap-2.5"}`}>
      <img src={logoIcon} alt="" width={large ? 132 : 40} height={large ? 124 : 38} className={`brand-logo-tone shrink-0 object-contain ${large ? "h-28 w-32 sm:h-36 sm:w-40" : "h-9 w-10"}`} />
      <span className="flex min-w-0 flex-col">
        <span className={`font-black leading-tight text-primary ${large ? "text-3xl sm:text-4xl" : "text-base sm:text-xl"}`}>مؤسسة مَأوَى</span>
        {!compact && <span className={`mt-1 font-medium text-muted-foreground ${large ? "text-sm" : "hidden text-[10px] sm:block"}`}>منصة الإسكان الإنساني</span>}
      </span>
    </span>
  );
}