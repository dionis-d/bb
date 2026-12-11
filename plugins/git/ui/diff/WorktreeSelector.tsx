import { createContext, useContext, useMemo, type ReactNode } from "react";
import { PlacePicker, type PlacePickerGroup } from "@bb/shared-ui/place-picker";
import { cn } from "@bb/shared-ui/lib/utils";
import {
  WorktreeState,
  spansMachines,
  worktreeTitle,
  type Worktree,
  type WorktreeTallies,
} from "../worktrees.js";
import { DIFF_TOOLBAR_CHROME_CLASS } from "./panel-chrome.js";

const ToolbarLeadingContext = createContext<ReactNode>(null);

export const DiffToolbarLeadingProvider = ToolbarLeadingContext.Provider;

export function useDiffToolbarLeading(): ReactNode {
  return useContext(ToolbarLeadingContext);
}

export function DiffToolbarLeadingRow() {
  const leading = useDiffToolbarLeading();
  if (leading === null) return null;
  return (
    <div className={cn(DIFF_TOOLBAR_CHROME_CLASS, "px-4 pt-3")}>{leading}</div>
  );
}

function worktreeGroups(
  worktrees: readonly Worktree[],
  tallies: WorktreeTallies,
): PlacePickerGroup[] {
  const byMachine = spansMachines(worktrees);
  const groups = new Map<
    string,
    { heading: string | null; items: Worktree[] }
  >();
  for (const worktree of worktrees) {
    const key = byMachine ? (worktree.host?.id ?? "") : "";
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, {
        heading: byMachine ? (worktree.host?.name ?? null) : null,
        items: [worktree],
      });
    } else {
      group.items.push(worktree);
    }
  }
  return [...groups.entries()].map(([key, group]) => ({
    key,
    heading: group.heading,
    options: group.items.map((worktree) => ({
      id: worktree.id,
      name: worktree.label,
      title: worktreeTitle(worktree),
      detail: (
        <WorktreeState
          worktree={worktree}
          tally={tallies.get(worktree.id)}
          showFiles
        />
      ),
    })),
  }));
}

export function WorktreeSelector({
  worktrees,
  tallies,
  value,
  onChange,
}: {
  worktrees: readonly Worktree[];
  tallies: WorktreeTallies;
  value: Worktree;
  onChange: (environmentId: string) => void;
}) {
  const groups = useMemo(
    () => worktreeGroups(worktrees, tallies),
    [tallies, worktrees],
  );
  return (
    <PlacePicker
      label={value.kindLabel}
      groups={groups}
      value={value.id}
      onChange={onChange}
      className="px-0"
    />
  );
}
