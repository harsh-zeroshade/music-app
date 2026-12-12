const HEIGHTS = [42, 68, 55, 90, 38, 74, 60, 96, 48, 82, 58, 70, 40, 88, 52, 76, 64, 94, 44, 72, 56, 84, 50, 66, 62, 86, 46, 78];

export default function BeatWave({
  playing,
  bars = 24,
  className = '',
}: {
  playing: boolean;
  bars?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-end gap-[2px] ${className}`} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="beat-bar w-[3px] rounded-full bg-sp-green"
          style={{
            height: `${HEIGHTS[i % HEIGHTS.length]}%`,
            animationDelay: `${(i % 7) * 0.13}s`,
            animationDuration: `${0.9 + (i % 5) * 0.14}s`,
            animationPlayState: playing ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  );
}
