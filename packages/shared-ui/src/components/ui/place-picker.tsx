import type { ReactNode } from "react";
import { CHROME_SECTION_LABEL_CLASS } from "./chrome-style-tokens";
import { COARSE_POINTER_ICON_SIZE_CLASS } from "./coarse-pointer-sizing";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Icon } from "./icon";
import { OPTION_MENU_CONTENT_CLASS_NAME } from "./option-display";
import { cn } from "../../lib/utils";

export interface PlacePickerOption {
  id: string;
  name: string;
  menuName?: string;
  title?: string;
  suffix?: string;
  detail?: ReactNode;
  unavailableLabel?: string | null;
}

export interface PlacePickerGroup {
  key: string;
  heading: string | null;
  options: readonly PlacePickerOption[];
}

export interface PlacePickerProps {
  label: string;
  groups: readonly PlacePickerGroup[];
  value: string;
  onChange?: (id: string) => void;
  className?: string;
}

const VALUE_CLASS_NAME =
  "flex h-6 min-w-0 max-w-full items-center gap-1 rounded px-1.5 text-xs text-muted-foreground";

function findOption(
  groups: readonly PlacePickerGroup[],
  value: string,
): PlacePickerOption | null {
  for (const group of groups) {
    const option = group.options.find((candidate) => candidate.id === value);
    if (option !== undefined) return option;
  }
  return null;
}

function countOptions(groups: readonly PlacePickerGroup[]): number {
  return groups.reduce((total, group) => total + group.options.length, 0);
}

function PlaceValue({ option }: { option: PlacePickerOption }) {
  return (
    <>
      <span
        data-place-name=""
        className="min-w-0 truncate"
        title={option.title}
      >
        {option.name}
      </span>
      {option.suffix === undefined ? null : (
        <span className="shrink-0 text-muted-foreground/70">
          {option.suffix}
        </span>
      )}
    </>
  );
}

export function PlacePicker({
  label,
  groups,
  value,
  onChange,
  className,
}: PlacePickerProps) {
  const selected = findOption(groups, value);
  if (selected === null) return null;
  const pickable = onChange !== undefined && countOptions(groups) > 1;
  return (
    <div
      data-place-picker=""
      className={cn("flex min-w-0 items-center gap-1 px-2", className)}
    >
      <span className={cn(CHROME_SECTION_LABEL_CLASS, "shrink-0")}>
        {label}
      </span>
      {pickable ? (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={label}
              className={cn(
                VALUE_CLASS_NAME,
                "shrink-0 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:text-foreground",
              )}
            >
              <PlaceValue option={selected} />
              <Icon name="ChevronDown" className="size-3 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className={cn(OPTION_MENU_CONTENT_CLASS_NAME, "min-w-44")}
            mobileTitle={label}
          >
            {groups.map((group) =>
              group.options.length === 0 ? null : (
                <DropdownMenuGroup key={group.key}>
                  {group.heading === null ? null : (
                    <DropdownMenuLabel>{group.heading}</DropdownMenuLabel>
                  )}
                  {group.options.map((option) => {
                    const unavailable = option.unavailableLabel ?? null;
                    return (
                      <DropdownMenuItem
                        key={option.id}
                        disabled={unavailable !== null}
                        onSelect={() => onChange(option.id)}
                        title={option.title}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="min-w-0 truncate">
                          {option.menuName ?? option.name}
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                          {unavailable ?? option.detail ?? null}
                          {unavailable === null ? (
                            <Icon
                              name="Check"
                              className={cn(
                                COARSE_POINTER_ICON_SIZE_CLASS,
                                "shrink-0 text-foreground",
                                option.id === selected.id
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                          ) : null}
                        </span>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>
              ),
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className={VALUE_CLASS_NAME}>
          <PlaceValue option={selected} />
        </div>
      )}
    </div>
  );
}
