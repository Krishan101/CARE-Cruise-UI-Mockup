// A faint nautical chart grid with latitude and longitude ticks. Background layer for the hero.
export function ChartGrid({ className }: { className?: string }) {
  const lats = [27, 25, 23, 21, 19];
  const lons = [88, 86, 84, 82, 80, 78];
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <g stroke="var(--color-harbor-line)" strokeWidth="1" opacity="0.35">
        {lats.map((_, i) => <line key={`a${i}`} x1="0" x2="1200" y1={80 + i * 140} y2={80 + i * 140} />)}
        {lons.map((_, i) => <line key={`o${i}`} y1="0" y2="700" x1={60 + i * 216} x2={60 + i * 216} />)}
      </g>
      <g fill="var(--color-mist)" opacity="0.45" fontFamily="var(--font-mono)" fontSize="11">
        {lats.map((l, i) => <text key={`la${i}`} x="1188" y={76 + i * 140} textAnchor="end">{l}°N</text>)}
        {lons.map((l, i) => <text key={`lo${i}`} x={64 + i * 216} y="692">{l}°W</text>)}
      </g>
    </svg>
  );
}
