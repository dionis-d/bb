// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlacePicker, type PlacePickerGroup } from "./place-picker";

afterEach(() => {
  cleanup();
});

const GROUPS: PlacePickerGroup[] = [
  {
    key: "host_one",
    heading: "one",
    options: [
      { id: "env_a", name: "check-beta", suffix: "+1 folder" },
      { id: "machine:host_one", name: "one", menuName: "Home folder" },
    ],
  },
  {
    key: "host_two",
    heading: "two",
    options: [
      {
        id: "machine:host_two",
        name: "two",
        menuName: "Home folder",
        unavailableLabel: "Offline",
      },
    ],
  },
];

describe("PlacePicker", () => {
  it("writes its label outside the value, and lists places under their machine", async () => {
    const onChange = vi.fn();
    render(
      <PlacePicker
        label="Worktree"
        groups={GROUPS}
        value="env_a"
        onChange={onChange}
      />,
    );
    const button = screen.getByRole("button", { name: "Worktree" });
    expect(button.textContent).toBe("check-beta+1 folder");
    expect(button.parentElement?.textContent).toBe(
      "Worktreecheck-beta+1 folder",
    );

    fireEvent.keyDown(button, { key: "Enter" });
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "check-beta",
      "Home folder",
      "Home folderOffline",
    ]);
    expect(items[2]?.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(items[1] as HTMLElement);
    expect(onChange).toHaveBeenCalledWith("machine:host_one");
  });

  it("shows the value without a menu when there is nothing else to pick", () => {
    render(
      <PlacePicker
        label="Machine"
        groups={[
          {
            key: "host_one",
            heading: "one",
            options: [{ id: "machine:host_one", name: "one" }],
          },
        ]}
        value="machine:host_one"
        onChange={() => undefined}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("one")).toBeTruthy();
  });

  it("draws nothing for a value it does not list", () => {
    const { container } = render(
      <PlacePicker label="Worktree" groups={GROUPS} value="env_gone" />,
    );
    expect(container.textContent).toBe("");
  });
});
