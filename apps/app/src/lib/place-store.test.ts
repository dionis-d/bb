// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { makeHost } from "@bb/test-helpers/domain-fixtures";
import {
  pickPlace,
  publishCurrentPlace,
  readPickedPlace,
  resetPickedPlacesForTest,
  useCurrentPlace,
  usePickedPlace,
} from "./place-store";
import { machinePlace } from "./places";

afterEach(() => {
  resetPickedPlacesForTest();
});

describe("the place store", () => {
  it("keeps each thread's pick apart and tells its readers when it changes", () => {
    const { result } = renderHook(() => usePickedPlace("thr_a"));
    expect(result.current).toBeNull();
    act(() => pickPlace("thr_a", "machine:host_one"));
    act(() => pickPlace("thr_b", "machine:host_two"));
    expect(result.current).toBe("machine:host_one");
    expect(readPickedPlace("thr_b")).toBe("machine:host_two");
  });

  it("shares the place a thread resolved to with every reader, and forgets it when it has none", () => {
    const place = machinePlace(
      makeHost({ id: "host_one", name: "one", status: "connected" }),
    );
    const { result } = renderHook(() => useCurrentPlace("thr_a"));
    expect(result.current).toBeNull();
    act(() => publishCurrentPlace("thr_a", place));
    expect(result.current).toEqual(place);
    act(() => publishCurrentPlace("thr_a", null));
    expect(result.current).toBeNull();
  });
});
