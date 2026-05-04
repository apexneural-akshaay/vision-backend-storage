import { useEffect, useRef, useState } from 'react';
import { Building2, Check, ChevronDown } from 'lucide-react';
import { useSessionStore, ROLE_LABELS } from '@vision/auth';

/**
 * Topbar dropdown for branch users with multiple branch assignments.
 * Selecting a branch updates `activeBranchId`, which the API client
 * sends as `X-Active-Branch` on every request and the BranchGuard uses
 * to resolve the user's role for that branch.
 */
export function BranchSwitcher() {
  const session = useSessionStore((s) => s.session);
  const activeBranchId = useSessionStore((s) => s.activeBranchId);
  const setActiveBranch = useSessionStore((s) => s.setActiveBranch);

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  if (!session || session.user.user_type !== 'branch') return null;
  const assignments = session.user.assignments ?? [];
  if (assignments.length === 0) return null;

  const active = assignments.find((a) => a.branch_id === activeBranchId) ?? assignments[0];

  const handleSelect = (branchId: string) => {
    setActiveBranch(branchId);
    setOpen(false);
    // Force a soft reload so any cached page data refetches with the new
    // X-Active-Branch header. (Most pages also re-render via store subscription.)
    window.location.reload();
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
      >
        <Building2 size={14} />
        <span className="max-w-[140px] truncate font-medium">
          {active.branch_name ?? active.branch_id.slice(0, 8)}
        </span>
        <span className="hidden rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 md:inline">
          {ROLE_LABELS[active.role]}
        </span>
        <ChevronDown size={12} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-elevated dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="border-b border-gray-200 px-3 py-2 text-2xs uppercase tracking-wide text-gray-500 dark:border-gray-800">
            Switch branch
          </div>
          <ul className="max-h-72 overflow-y-auto py-1">
            {assignments.map((a) => {
              const isActive = a.branch_id === active.branch_id;
              return (
                <li key={a.branch_id}>
                  <button
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSelect(a.branch_id)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium text-gray-900 dark:text-gray-50">
                        {a.branch_name ?? a.branch_id.slice(0, 8)}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {ROLE_LABELS[a.role]}
                      </span>
                    </div>
                    {isActive && <Check size={14} className="text-brand-600" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
