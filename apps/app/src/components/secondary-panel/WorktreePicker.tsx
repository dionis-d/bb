import { useMemo } from "react";
import { OptionDisplay } from "@bb/shared-ui/option-display";
import { OptionPicker, type PickerOption } from "@bb/shared-ui/option-picker";
import type { ThreadWorktree } from "@/lib/thread-worktrees";

interface WorktreePickerProps {
  onChange: (worktreeId: string) => void;
  selectedId: string | null;
  worktrees: readonly ThreadWorktree[];
}

const CONTROL_CLASS_NAME = "h-8 max-w-full px-1.5 text-xs";

export function worktreeLabel(worktree: ThreadWorktree): string {
  return worktree.machineName === null
    ? worktree.name
    : `${worktree.name} · ${worktree.machineName}`;
}

export function WorktreePicker({
  onChange,
  selectedId,
  worktrees,
}: WorktreePickerProps) {
  const options = useMemo<readonly PickerOption<string>[]>(
    () =>
      worktrees.map((worktree) => ({
        value: worktree.id,
        label: worktreeLabel(worktree),
        compactLabel: worktree.name,
        ...(worktree.path === null ? {} : { description: worktree.path }),
        ...(worktree.unavailableLabel === null
          ? {}
          : { disabled: true, disabledReason: worktree.unavailableLabel }),
      })),
    [worktrees],
  );
  const selected =
    worktrees.find((worktree) => worktree.id === selectedId) ?? worktrees[0];
  if (selected === undefined) return null;
  return (
    <div
      data-new-tab-worktree-picker=""
      className="flex min-w-0 max-w-[50%] shrink items-center"
    >
      {worktrees.length === 1 ? (
        <OptionDisplay
          label="Worktree"
          value={
            <span title={selected.path ?? undefined}>
              {worktreeLabel(selected)}
            </span>
          }
          compactValue={
            <span title={selected.path ?? undefined}>{selected.name}</span>
          }
          className={CONTROL_CLASS_NAME}
        />
      ) : (
        <OptionPicker
          align="end"
          label="Worktree"
          value={selected.id}
          options={options}
          onChange={onChange}
          muted
          className={CONTROL_CLASS_NAME}
          contentClassName="max-w-96"
        />
      )}
    </div>
  );
}
