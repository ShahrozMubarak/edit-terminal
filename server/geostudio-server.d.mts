import type http from 'node:http';

export function isValidProjectId(id: unknown): boolean;
export function resolveSafeSubpath(rootDir: string, subPath: string): string;
export function createGeoStudioServer(options?: {
  rootDir?: string;
  autoStartQueue?: boolean;
}): http.Server;
