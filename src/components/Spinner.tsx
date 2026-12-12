export default function Spinner({
  className = 'h-5 w-5',
  ring = 'border-white/20 border-t-white',
}: {
  className?: string;
  ring?: string;
}) {
  return (
    <div
      className={`${className} ${ring} animate-spin rounded-full border-2`}
      aria-label="Loading"
    />
  );
}
