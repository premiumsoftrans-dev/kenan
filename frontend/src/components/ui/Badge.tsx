import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
  variant = "default",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "accent" | "outline";
}) {
  const styles = {
    default: "bg-primary/15 text-primary-dark dark:text-primary-light",
    accent: "bg-accent/15 text-accent",
    outline: "border border-[var(--color-border)] text-[var(--color-muted)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
