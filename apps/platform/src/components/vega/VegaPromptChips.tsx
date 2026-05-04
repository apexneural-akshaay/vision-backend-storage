interface VegaPromptChipsProps {
  chips: string[]
  onSelect: (chip: string) => void
}

export const VegaPromptChips = ({ chips, onSelect }: VegaPromptChipsProps) => (
  <div className="flex flex-wrap gap-1.5">
    {chips.map(chip => (
      <button
        key={chip}
        type="button"
        onClick={() => onSelect(chip)}
        className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700 transition-colors hover:bg-violet-100 cursor-pointer dark:border-violet-800/50 dark:bg-violet-950/30 dark:text-violet-300 dark:hover:bg-violet-900/40"
      >
        {chip}
      </button>
    ))}
  </div>
)
