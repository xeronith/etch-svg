/**
 * Minimal ambient declarations so the library can offer an optional
 * Node-only `save()` helper without depending on @types/node.
 */
declare module "node:fs/promises" {
  export function writeFile(
    path: string,
    data: string | Uint8Array,
    encoding?: string,
  ): Promise<void>;
  export function mkdir(
    path: string,
    options?: { recursive?: boolean },
  ): Promise<string | undefined>;
}

declare module "node:path" {
  export function dirname(path: string): string;
}
