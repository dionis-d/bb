import { getRelativeHostPath } from "@bb/domain";
import { listEnvironmentsLinkedToThread } from "@bb/db";
import type { AppDeps } from "../../types.js";
import {
  assertUsableHostId,
  requirePrimaryHostId,
} from "../hosts/primary-host.js";
import {
  requireEnvironment,
  requirePublicThread,
} from "../lib/entity-lookup.js";

interface ResolveThreadFileHostIdArgs {
  threadId: string;
  hostId: string | undefined;
  absolutePath: string;
}

function holdsPath(rootPath: string | null, absolutePath: string): boolean {
  if (rootPath === null) return false;
  return (
    getRelativeHostPath({ rootPath, candidatePath: absolutePath }) !== null
  );
}

export function resolveThreadFileHostId(
  deps: Pick<AppDeps, "config" | "db" | "hub">,
  args: ResolveThreadFileHostIdArgs,
): string {
  const thread = requirePublicThread(deps.db, args.threadId);
  if (args.hostId !== undefined) {
    assertUsableHostId(deps, { hostId: args.hostId });
    return args.hostId;
  }
  if (thread.environmentId) {
    return requireEnvironment(deps.db, thread.environmentId).hostId;
  }
  const holder = listEnvironmentsLinkedToThread(deps.db, thread.id).find(
    (environment) =>
      holdsPath(environment.path, args.absolutePath) ||
      environment.additionalPaths.some((extra) =>
        holdsPath(extra.path, args.absolutePath),
      ),
  );
  return holder?.hostId ?? requirePrimaryHostId(deps);
}
