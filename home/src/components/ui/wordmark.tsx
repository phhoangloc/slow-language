/** The text logo "slow language." with a coral full stop (design: Newsreader 500, -0.02em, lowercase). */
export function Wordmark({ className }: { className?: string }) {
  const classes = [
    "font-serif text-[22px] font-medium leading-none tracking-[-0.02em] text-body",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={classes}>
      slow language<span className="text-accent">.</span>
    </span>
  );
}
