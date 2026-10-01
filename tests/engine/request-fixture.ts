// Test-only helpers for requests: a request built from what it needs, with the depth and printed Mastery that need sets.
// None of this is part of the engine's public interface.

import type { Need, Request, RequestBonus, RequestPart, RequestType, ScandalIdentifier } from "../../src/engine";
import { makeRequest } from "../../src/engine/request";

export interface RequestOptions {
  readonly bonus?: RequestBonus;
  readonly scandal?: ScandalIdentifier;
}

// A request of this type for these parts, or for a need naming no act; it pays a reroll unless another bonus is given.
export function aRequest(
  type: RequestType,
  need: readonly RequestPart[] | Need,
  { bonus = { kind: "rerolls", count: 1 }, scandal }: RequestOptions = {},
): Request {
  return makeRequest({
    type,
    need: "kind" in need ? need : { kind: "parts", parts: need },
    bonus,
    ...(type === "scandal" ? { scandal: scandal ?? "withdrawn" } : {}),
  });
}

export const pair: RequestPart = { kind: "kind", count: 2 };
export const straight: RequestPart = { kind: "straight" };
export const high: RequestPart = { kind: "high" };
