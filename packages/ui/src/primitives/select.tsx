import { Fragment } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from "@headlessui/react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "../cn";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = "Select...",
  disabled,
  className,
}: SelectProps) {
  const selected = options.find((o) => o.value === value);

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      <div className={cn("relative", className)}>
        <ListboxButton
          className={cn(
            "flex h-9 w-full cursor-pointer items-center justify-between rounded-input border border-border bg-surface-0 px-3 text-sm transition-colors",
            "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20",
            "disabled:pointer-events-none disabled:opacity-50",
          )}
        >
          <span className={selected ? "text-text-primary" : "text-text-muted"}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown size={14} className="text-text-muted" />
        </ListboxButton>

        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-input border border-border bg-surface-2 py-1 shadow-dropdown focus:outline-none">
            {options.map((opt) => (
              <ListboxOption
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className={cn(
                  "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm transition-colors",
                  "data-[focus]:bg-surface-3 data-[selected]:text-accent",
                  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
                )}
              >
                {({ selected: isSel }) => (
                  <>
                    <span className="flex-1">{opt.label}</span>
                    {isSel && <Check size={14} className="text-accent" />}
                  </>
                )}
              </ListboxOption>
            ))}
          </ListboxOptions>
        </Transition>
      </div>
    </Listbox>
  );
}
