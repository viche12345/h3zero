import type { ResolutionId } from "../types";

export const MIN_SHORT_EDGE = 480;
export const MAX_SHORT_EDGE = 768;
export const SHORT_EDGE_STEP = 32;
export const DEFAULT_RESOLUTION: ResolutionId = "480p";

export function shortEdge(resolution: ResolutionId): number {
  return Number(resolution.slice(0, -1));
}

export function resolutionId(edge: number): ResolutionId {
  return `${edge}p`;
}

export function isResolutionId(value: unknown): value is ResolutionId {
  if (typeof value !== "string" || !/^\d+p$/.test(value)) return false;
  const edge = shortEdge(value as ResolutionId);
  return edge >= MIN_SHORT_EDGE && edge <= MAX_SHORT_EDGE && (edge - MIN_SHORT_EDGE) % SHORT_EDGE_STEP === 0;
}

export function resolutionChoice(value: unknown): ResolutionId {
  return isResolutionId(value) ? value : DEFAULT_RESOLUTION;
}
