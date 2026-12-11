import type { Host, PlaceLabel, ProjectSource } from "@bb/domain";
import { joinHostPath } from "@bb/domain";
import type { PlacePickerGroup } from "@bb/shared-ui/place-picker";
import { hostUnavailableLabel } from "@/lib/environment-availability";
import type { FileSearchSelection } from "@/components/secondary-panel/useThreadFileTabs";
import type { ThreadWorktree } from "@/lib/thread-worktrees";

interface PlaceBase {
  id: string;
  hostId: string;
  machineName: string | null;
  name: string;
  label: PlaceLabel;
  unavailableLabel: string | null;
}

export interface EnvironmentPlace extends PlaceBase {
  kind: "environment";
  environmentId: string;
  path: string | null;
  extraFolderCount: number;
}

export interface ProjectFolderPlace extends PlaceBase {
  kind: "project-folder";
  projectId: string;
  path: string;
}

export interface MachinePlace extends PlaceBase {
  kind: "machine";
  path: null;
}

export type Place = EnvironmentPlace | ProjectFolderPlace | MachinePlace;

export interface PlaceProject {
  id: string;
  name: string;
  sources: readonly ProjectSource[];
}

export function environmentPlace(worktree: ThreadWorktree): EnvironmentPlace {
  return {
    kind: "environment",
    id: worktree.id,
    environmentId: worktree.id,
    hostId: worktree.hostId,
    machineName: worktree.machineName,
    name: worktree.name,
    label: worktree.label,
    path: worktree.path,
    extraFolderCount: worktree.extraFolderCount,
    unavailableLabel: worktree.unavailableLabel,
  };
}

export function projectFolderPlaces(
  project: PlaceProject,
  hosts: readonly Host[],
): ProjectFolderPlace[] {
  return project.sources.flatMap((source): ProjectFolderPlace[] => {
    const host = hosts.find((candidate) => candidate.id === source.hostId);
    if (host === undefined) return [];
    return [
      {
        kind: "project-folder",
        id: `project:${project.id}:${source.hostId}`,
        projectId: project.id,
        hostId: source.hostId,
        machineName: host.name,
        name: project.name,
        label: "Folder",
        path: source.path,
        unavailableLabel: hostUnavailableLabel(host),
      },
    ];
  });
}

export function machinePlace(host: Host): MachinePlace {
  return {
    kind: "machine",
    id: `machine:${host.id}`,
    hostId: host.id,
    machineName: host.name,
    name: host.name,
    label: "Machine",
    path: null,
    unavailableLabel: hostUnavailableLabel(host),
  };
}

function isUsable(place: Place): boolean {
  return place.unavailableLabel === null;
}

function firstUsable(
  places: readonly Place[],
  kind: Place["kind"],
  primaryHostId: string | null,
): Place | null {
  const usable = places.filter(
    (place) => place.kind === kind && isUsable(place),
  );
  return (
    usable.find((place) => place.hostId === primaryHostId) ?? usable[0] ?? null
  );
}

export function resolveCurrentPlace(
  places: readonly Place[],
  pickedId: string | null,
  primaryHostId: string | null,
): Place | null {
  const picked = places.find((place) => place.id === pickedId);
  if (picked !== undefined && isUsable(picked)) return picked;
  return (
    places.find((place) => place.kind === "environment" && isUsable(place)) ??
    firstUsable(places, "project-folder", primaryHostId) ??
    firstUsable(places, "machine", primaryHostId)
  );
}

function folderCountSuffix(count: number): string | undefined {
  if (count === 0) return undefined;
  return count === 1 ? "+1 folder" : `+${count} folders`;
}

const KIND_ORDER: Record<Place["kind"], number> = {
  environment: 0,
  "project-folder": 1,
  machine: 2,
};

export function placePickerGroups(
  places: readonly Place[],
): PlacePickerGroup[] {
  const groups = new Map<string, { heading: string | null; places: Place[] }>();
  for (const place of places) {
    const group = groups.get(place.hostId);
    if (group === undefined) {
      groups.set(place.hostId, {
        heading: place.machineName,
        places: [place],
      });
    } else {
      group.places.push(place);
    }
  }
  return [...groups.entries()].map(([hostId, group]) => ({
    key: hostId,
    heading: group.heading,
    options: [...group.places]
      .sort((left, right) => KIND_ORDER[left.kind] - KIND_ORDER[right.kind])
      .map((place) => ({
        id: place.id,
        name: place.name,
        ...(place.kind === "machine" ? { menuName: "Home folder" } : {}),
        ...(place.path === null ? {} : { title: place.path }),
        ...(place.kind === "environment"
          ? { suffix: folderCountSuffix(place.extraFolderCount) }
          : {}),
        ...(place.kind === "project-folder" ? { detail: "Project" } : {}),
        unavailableLabel: place.unavailableLabel,
      })),
  }));
}

export type PlaceTerminalTarget =
  | { environmentId: string }
  | { hostId: string; cwd?: string }
  | Record<string, never>;

export function placeTerminalTarget(place: Place | null): PlaceTerminalTarget {
  if (place === null) return {};
  switch (place.kind) {
    case "environment":
      return { environmentId: place.environmentId };
    case "project-folder":
      return { hostId: place.hostId, cwd: place.path };
    case "machine":
      return { hostId: place.hostId };
  }
}

export function placeFileSearchSelection(
  selection: FileSearchSelection,
  projectFolder: ProjectFolderPlace | null,
): FileSearchSelection {
  if (projectFolder === null || selection.source !== "workspace") {
    return selection;
  }
  const path = joinHostPath({
    rootPath: projectFolder.path,
    relativePath: selection.path,
  });
  return path === null ? selection : { source: "host", path };
}
