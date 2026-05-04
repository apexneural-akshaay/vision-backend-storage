import {
  TabGroup,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from "@headlessui/react";
import { cn } from "../cn";
import type { ReactNode } from "react";

export interface TabItem {
  label: string;
  icon?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  defaultIndex?: number;
  onChange?: (index: number) => void;
  className?: string;
}

export function Tabs({ items, defaultIndex = 0, onChange, className }: TabsProps) {
  return (
    <TabGroup defaultIndex={defaultIndex} onChange={onChange} className={className}>
      <TabList className="flex gap-0 border-b border-border">
        {items.map((item, i) => (
          <Tab
            key={i}
            disabled={item.disabled}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors outline-none",
              "border-transparent text-text-muted hover:text-text-secondary",
              "data-[selected]:border-accent data-[selected]:text-accent",
              "disabled:pointer-events-none disabled:opacity-40",
            )}
          >
            {item.icon}
            {item.label}
          </Tab>
        ))}
      </TabList>
      <TabPanels className="mt-4">
        {items.map((item, i) => (
          <TabPanel key={i} className="outline-none">
            {item.content}
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  );
}
