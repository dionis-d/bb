import { describe, expect, it } from "vitest";
import { makeHost } from "@bb/test-helpers/domain-fixtures";
import {
  environmentPlace,
  machinePlace,
  placeFileSearchSelection,
  placePickerGroups,
  placeTerminalTarget,
  projectFolderPlaces,
  resolveCurrentPlace,
  type Place,
} from "./places";
import type { ThreadWorktree } from "./thread-worktrees";

const ONE = makeHost({ id: "host_one", name: "one", status: "connected" });
const TWO = makeHost({ id: "host_two", name: "two", status: "connected" });
const OFF = makeHost({ id: "host_off", name: "off", status: "disconnected" });

function worktree(overrides: Partial<ThreadWorktree> & { id: string }) {
  return environmentPlace({
    hostId: "host_one",
    machineName: "one",
    name: overrides.id,
    label: "Worktree",
    extraFolderCount: 0,
    path: `/work/${overrides.id}`,
    tag: overrides.id,
    unavailableLabel: null,
    ...overrides,
  });
}

const PROJECT = {
  id: "proj_app",
  name: "app",
  sources: [
    {
      id: "src_one",
      projectId: "proj_app",
      isDefault: true,
      createdAt: 0,
      updatedAt: 0,
      type: "local_path" as const,
      hostId: "host_two",
      path: "/src/app",
    },
    {
      id: "src_gone",
      projectId: "proj_app",
      isDefault: false,
      createdAt: 0,
      updatedAt: 0,
      type: "local_path" as const,
      hostId: "host_missing",
      path: "/gone",
    },
  ],
};

describe("resolveCurrentPlace", () => {
  const folders = projectFolderPlaces(PROJECT, [ONE, TWO]);
  const machines = [OFF, ONE, TWO].map(machinePlace);

  it("keeps the picked place while it can be used", () => {
    const places = [worktree({ id: "env_a" }), ...folders, ...machines];
    expect(
      resolveCurrentPlace(places, "machine:host_two", "host_one")?.id,
    ).toBe("machine:host_two");
    expect(
      resolveCurrentPlace(places, "machine:host_off", "host_one")?.id,
    ).toBe("env_a");
  });

  it("falls back to a usable worktree, then the project's folder, then the server's machine", () => {
    expect(
      resolveCurrentPlace(
        [
          worktree({ id: "env_down", unavailableLabel: "Offline" }),
          worktree({ id: "env_up" }),
          ...folders,
          ...machines,
        ],
        null,
        "host_one",
      )?.id,
    ).toBe("env_up");
    expect(
      resolveCurrentPlace([...folders, ...machines], null, "host_one")?.id,
    ).toBe("project:proj_app:host_two");
    expect(resolveCurrentPlace(machines, null, "host_two")?.id).toBe(
      "machine:host_two",
    );
    expect(resolveCurrentPlace(machines, null, null)?.id).toBe(
      "machine:host_one",
    );
    expect(resolveCurrentPlace([machinePlace(OFF)], null, null)).toBeNull();
  });
});

describe("projectFolderPlaces", () => {
  it("has one folder for each machine the project is on that bb knows", () => {
    expect(projectFolderPlaces(PROJECT, [ONE, TWO])).toEqual([
      {
        kind: "project-folder",
        id: "project:proj_app:host_two",
        projectId: "proj_app",
        hostId: "host_two",
        machineName: "two",
        name: "app",
        label: "Folder",
        path: "/src/app",
        unavailableLabel: null,
      },
    ]);
  });
});

describe("placePickerGroups", () => {
  it("groups places under their machine, worktrees first, and says what each is", () => {
    const places: Place[] = [
      worktree({ id: "env_a", extraFolderCount: 2 }),
      ...projectFolderPlaces(PROJECT, [ONE, TWO]),
      machinePlace(ONE),
      machinePlace(TWO),
    ];
    expect(placePickerGroups(places)).toEqual([
      {
        key: "host_one",
        heading: "one",
        options: [
          {
            id: "env_a",
            name: "env_a",
            title: "/work/env_a",
            suffix: "+2 folders",
            unavailableLabel: null,
          },
          {
            id: "machine:host_one",
            name: "one",
            menuName: "Home folder",
            unavailableLabel: null,
          },
        ],
      },
      {
        key: "host_two",
        heading: "two",
        options: [
          {
            id: "project:proj_app:host_two",
            name: "app",
            title: "/src/app",
            detail: "Project",
            unavailableLabel: null,
          },
          {
            id: "machine:host_two",
            name: "two",
            menuName: "Home folder",
            unavailableLabel: null,
          },
        ],
      },
    ]);
  });
});

describe("placeTerminalTarget", () => {
  it("opens in the worktree, in the project's folder, or in the machine's home folder", () => {
    expect(placeTerminalTarget(worktree({ id: "env_a" }))).toEqual({
      environmentId: "env_a",
    });
    const [folder] = projectFolderPlaces(PROJECT, [TWO]);
    expect(placeTerminalTarget(folder ?? null)).toEqual({
      hostId: "host_two",
      cwd: "/src/app",
    });
    expect(placeTerminalTarget(machinePlace(ONE))).toEqual({
      hostId: "host_one",
    });
    expect(placeTerminalTarget(null)).toEqual({});
  });
});

describe("placeFileSearchSelection", () => {
  it("opens a file found in the project's folder as a file on its machine", () => {
    const [folder] = projectFolderPlaces(PROJECT, [TWO]);
    expect(
      placeFileSearchSelection(
        { source: "workspace", path: "src/a.ts" },
        folder ?? null,
      ),
    ).toEqual({ source: "host", path: "/src/app/src/a.ts" });
    expect(
      placeFileSearchSelection({ source: "workspace", path: "src/a.ts" }, null),
    ).toEqual({ source: "workspace", path: "src/a.ts" });
  });
});
