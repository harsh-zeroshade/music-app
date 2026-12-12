export default function EqBars({ className = '' }: { className?: string }) {
  return (
    <span className={`flex h-3 items-end gap-[2px] ${className}`} aria-hidden>
      <span className="eq-bar w-[3px] rounded-sm bg-sp-green shadow-[0_0_6px_rgba(207,15,71,0.8)]" style={{ animationDelay: '0ms' }} />
      <span className="eq-bar w-[3px] rounded-sm bg-sp-green shadow-[0_0_6px_rgba(207,15,71,0.8)]" style={{ animationDelay: '160ms' }} />
      <span className="eq-bar w-[3px] rounded-sm bg-sp-green shadow-[0_0_6px_rgba(207,15,71,0.8)]" style={{ animationDelay: '320ms' }} />
    </span>
  );
}
