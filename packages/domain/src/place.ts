export type PlaceKind = "environment" | "project-folder" | "machine";

export type PlaceLabel = "Worktree" | "Folder" | "Machine";

export interface NamedEnvironment {
  id: string;
  name: string | null;
  branchName: string | null;
  path: string | null;
  isWorktree: boolean;
}

const MANAGED_BRANCH_SUFFIX = /-(?:thr|env)_[a-z0-9]{10}$/u;

function lastPathSegment(path: string): string | null {
  const segments = path.split(/[\\/]+/u).filter((segment) => segment !== "");
  return segments.at(-1) ?? null;
}

export function shortBranchName(branch: string | null): string | null {
  if (!branch) return null;
  if (!MANAGED_BRANCH_SUFFIX.test(branch)) return branch;
  const slug = branch.replace(MANAGED_BRANCH_SUFFIX, "");
  return slug.slice(slug.lastIndexOf("/") + 1) || branch;
}

export function environmentPlaceName(environment: NamedEnvironment): string {
  return (
    environment.name?.trim() ||
    shortBranchName(environment.branchName) ||
    (environment.path === null ? null : lastPathSegment(environment.path)) ||
    environment.id
  );
}

export function environmentPlaceLabel(
  environment: Pick<NamedEnvironment, "isWorktree">,
): PlaceLabel {
  return environment.isWorktree ? "Worktree" : "Folder";
}

export function placeKindLabel(
  kind: PlaceKind,
  environment?: Pick<NamedEnvironment, "isWorktree">,
): PlaceLabel {
  if (kind === "machine") return "Machine";
  if (kind === "project-folder") return "Folder";
  return environment === undefined
    ? "Worktree"
    : environmentPlaceLabel(environment);
}
