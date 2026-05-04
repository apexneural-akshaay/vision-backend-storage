export const VegaTypingIndicator = () => (
  <div className="flex items-center gap-1 px-1 py-0.5">
    {[0, 1, 2].map(i => (
      <span
        key={i}
        className="h-1.5 w-1.5 rounded-full bg-violet-400"
        style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
      />
    ))}
    <span className="ml-1.5 text-xs text-violet-400">Analysing your data…</span>
  </div>
)
