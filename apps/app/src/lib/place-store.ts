import { useSyncExternalStore } from "react";
import type { Place } from "@/lib/places";

const pickedByContext = new Map<string, string>();
const currentByContext = new Map<string, Place>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function pickPlace(contextId: string, placeId: string): void {
  if (pickedByContext.get(contextId) === placeId) return;
  pickedByContext.set(contextId, placeId);
  for (const listener of listeners) listener();
}

export function readPickedPlace(contextId: string): string | null {
  return pickedByContext.get(contextId) ?? null;
}

export function usePickedPlace(contextId: string | null): string | null {
  return useSyncExternalStore(subscribe, () =>
    contextId === null ? null : (pickedByContext.get(contextId) ?? null),
  );
}

function notify(): void {
  for (const listener of listeners) listener();
}

function samePlace(left: Place | undefined, right: Place | null): boolean {
  if (left === undefined || right === null)
    return left === undefined && right === null;
  return JSON.stringify(left) === JSON.stringify(right);
}

export function publishCurrentPlace(
  contextId: string,
  place: Place | null,
): void {
  if (samePlace(currentByContext.get(contextId), place)) return;
  if (place === null) currentByContext.delete(contextId);
  else currentByContext.set(contextId, place);
  notify();
}

export function useCurrentPlace(contextId: string | null): Place | null {
  return useSyncExternalStore(subscribe, () =>
    contextId === null ? null : (currentByContext.get(contextId) ?? null),
  );
}

export function resetPickedPlacesForTest(): void {
  pickedByContext.clear();
  currentByContext.clear();
  for (const listener of listeners) listener();
}
