import { cn } from "@/lib/utils";
// The logo ships with the site so it loads wherever the app is hosted.
const LOGO = `${import.meta.env.BASE_URL}capital-group-logo.svg`;

export function Wordmark({ light, className, showName = true, credit }: { light?: boolean; className?: string; showName?: boolean; credit?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <span className="shrink-0 rounded-sm bg-card p-1.5">
        <img src={LOGO} alt="Capital Group logo" width={1280} height={1161} className={cn("w-auto object-contain", light ? "h-12 sm:h-14" : "h-9")} />
      </span>
      <div className="min-w-0">
        {showName && (
          <span className={cn("block font-display text-lg font-semibold", light ? "text-navy-foreground" : "text-primary")}>MAP Journey Simulator</span>
        )}
        <span className={cn("eyebrow hidden sm:block", light ? "text-navy-foreground/70" : "text-muted-foreground")}>Capital Group · Marketing Activation</span>
        {credit && (
          <span className={cn("eyebrow mt-1 block", light ? "text-navy-foreground/70" : "text-muted-foreground")}>{credit}</span>
        )}
      </div>
    </div>
  );
}
