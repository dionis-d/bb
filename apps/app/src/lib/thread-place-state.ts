import { useCallback, useMemo } from "react";
import type {
  ExperimentalThreadPlace,
  ExperimentalThreadPlaceState,
} from "@get-bb/plugin-sdk";
import { pickPlace, useCurrentPlace } from "@/lib/place-store";
import type { Place } from "@/lib/places";

function toPluginPlace(place: Place): ExperimentalThreadPlace {
  return {
    id: place.id,
    kind: place.kind,
    environmentId: place.kind === "environment" ? place.environmentId : null,
    hostId: place.hostId,
    name: place.name,
    label: place.label,
  };
}

export function useThreadPlaceState(
  threadId: string,
): ExperimentalThreadPlaceState {
  const current = useCurrentPlace(threadId);
  const pick = useCallback(
    (placeId: string) => pickPlace(threadId, placeId),
    [threadId],
  );
  const place = useMemo(
    () => (current === null ? null : toPluginPlace(current)),
    [current],
  );
  return useMemo(() => ({ place, pick }), [place, pick]);
}
