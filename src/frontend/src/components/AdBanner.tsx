interface AdBannerProps {
  className?: string;
}

export default function AdBanner({ className = "" }: AdBannerProps) {
  return (
    <div
      className={`border-2 border-dashed border-border bg-muted rounded-lg flex items-center justify-center py-6 px-4 ${className}`}
    >
      <p className="text-xs text-muted-foreground font-medium tracking-widest uppercase">
        Advertisement
      </p>
    </div>
  );
}
