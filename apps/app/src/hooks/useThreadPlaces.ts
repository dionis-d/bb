import { useCallback, useEffect, useMemo } from "react";
import { selectHosts, useHosts } from "@/hooks/queries/host-queries";
import { useSidebarNavigation } from "@/hooks/queries/sidebar-navigation-query";
import { useSystemConfig } from "@/hooks/queries/system-queries";
import {
  environmentPlace,
  machinePlace,
  projectFolderPlaces,
  resolveCurrentPlace,
  type Place,
  type PlaceProject,
} from "@/lib/places";
import {
  pickPlace,
  publishCurrentPlace,
  usePickedPlace,
} from "@/lib/place-store";
import {
  useThreadWorktrees,
  type ThreadWorktree,
} from "@/lib/thread-worktrees";

export interface ThreadPlaceSource {
  id: string;
  projectId: string;
  environmentId: string | null;
  workEnvironmentIds: readonly string[];
}

export interface ThreadPlaces {
  places: readonly Place[];
  current: Place | null;
  pick: (placeId: string) => void;
  worktrees: readonly ThreadWorktree[];
}

const NO_PLACES: readonly Place[] = [];

export function useThreadPlaces(
  thread: ThreadPlaceSource | undefined,
  options: { enabled: boolean },
): ThreadPlaces {
  const worktrees = useThreadWorktrees(thread, options);
  const hostless = thread !== undefined && thread.environmentId === null;
  const enabled = options.enabled && hostless;
  const hostsQuery = useHosts({ enabled });
  const navigation = useSidebarNavigation({ enabled });
  const primaryHostId =
    useSystemConfig({ enabled }).data?.primaryHostId ?? null;
  const threadId = thread?.id ?? null;
  const picked = usePickedPlace(hostless ? threadId : null);
  const projectId = thread?.projectId ?? null;
  const project = useMemo<PlaceProject | null>(() => {
    const data = navigation.data;
    if (data === undefined || projectId === null) return null;
    return (
      data.projects.find((candidate) => candidate.id === projectId) ??
      (data.personalProject.id === projectId ? data.personalProject : null)
    );
  }, [navigation.data, projectId]);
  const places = useMemo<readonly Place[]>(() => {
    if (!hostless) return NO_PLACES;
    const hosts = selectHosts(hostsQuery.data, "persistent");
    return [
      ...worktrees.map(environmentPlace),
      ...(project === null ? [] : projectFolderPlaces(project, hosts)),
      ...hosts.map(machinePlace),
    ];
  }, [hostless, hostsQuery.data, project, worktrees]);
  const current = useMemo(
    () => resolveCurrentPlace(places, picked, primaryHostId),
    [picked, places, primaryHostId],
  );
  useEffect(() => {
    if (threadId === null || !hostless) return;
    publishCurrentPlace(threadId, current);
  }, [current, hostless, threadId]);
  const pick = useCallback(
    (placeId: string) => {
      if (threadId !== null) pickPlace(threadId, placeId);
    },
    [threadId],
  );
  return { places, current, pick, worktrees };
}
