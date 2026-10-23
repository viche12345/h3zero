import type { BaseDraft, SamplingProfileId, SeedChoice } from "../types";

export const SAMPLING_PROFILE_IDS: readonly SamplingProfileId[] = ["turbo_4", "turbo_8", "spectrum_20", "spectrum", "base_20", "base"];
export const MAX_SEED = Number.MAX_SAFE_INTEGER;

export function isSamplingProfileId(value: unknown): value is SamplingProfileId {
  return SAMPLING_PROFILE_IDS.includes(value as SamplingProfileId);
}

export function samplingProfileId(
  draft: Pick<BaseDraft, "samplingProfile" | "turbo">,
): SamplingProfileId {
  if (isSamplingProfileId(draft.samplingProfile)) return draft.samplingProfile;
  return draft.turbo === false ? "spectrum" : "turbo_4";
}

export function isSeed(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function seedChoice(draft: Pick<BaseDraft, "seed">): SeedChoice {
  return isSeed(draft.seed) ? draft.seed : "random";
}

/** Give each member of a fixed-seed batch its own consecutive seed. */
export function batchSeed(seed: SeedChoice, index: number): SeedChoice {
  return seed === "random" ? seed : (seed + index) % (MAX_SEED + 1);
}

export function randomSeed(): number {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2));
  return (high & 0x1fffff) * 2 ** 32 + low;
}

export function isTurboProfile(profile: SamplingProfileId): boolean {
  return profile === "turbo_4" || profile === "turbo_8";
}

export function profileLabel(profile: SamplingProfileId): string {
  if (profile === "turbo_4") return "4-step";
  if (profile === "turbo_8") return "8-step";
  if (profile === "spectrum_20") return "Spectrum 20";
  if (profile === "spectrum") return "Spectrum 30";
  if (profile === "base_20") return "Base 20";
  return "Base 30";
}
