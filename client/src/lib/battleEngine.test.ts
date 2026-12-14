import { describe, expect, it } from "vitest";
import type { Move } from "@shared/types";
import { ELEMENTAL_TYPE_IDS } from "@shared/elementalTypes";
import { ELEMENTAL_TYPES_18, TYPE_MATCHUPS_18 } from "@/lib/elementalTypes18";
import {
  calculateMoveDamage,
  chooseAIMove,
  consumeMovePp,
  getUsableBattleMoves,
} from "@/lib/battleEngine";
import { STRUGGLE_MOVE } from "@/lib/mockMoves";

function makeMove(overrides: Partial<Move> = {}): Move {
  return {
    id: "water-pulse",
    name: "Water Pulse",
    type: "special",
    elementalType: "water",
    power: 50,
    accuracy: 100,
    pp: 3,
    currentPp: 3,
    description: "A water attack.",
    damage: 10,
    energyCost: 2,
    ...overrides,
  };
}

describe("elemental type registry", () => {
  it("keeps metadata and every matchup row aligned with the shared 27-type contract", () => {
    expect(ELEMENTAL_TYPE_IDS).toHaveLength(27);
    expect(Object.keys(ELEMENTAL_TYPES_18).sort()).toEqual([...ELEMENTAL_TYPE_IDS].sort());
    expect(Object.keys(TYPE_MATCHUPS_18).sort()).toEqual([...ELEMENTAL_TYPE_IDS].sort());

    for (const type of ELEMENTAL_TYPE_IDS) {
      expect(Object.keys(TYPE_MATCHUPS_18[type]).sort()).toEqual([...ELEMENTAL_TYPE_IDS].sort());
    }
  });
});

describe("battle move resolution", () => {
  it("uses move element for effectiveness and creature element for STAB", () => {
    const result = calculateMoveDamage(makeMove(), "water", "fire");
    expect(result.attackType).toBe("water");
    expect(result.effectiveness).toBe(2);
    expect(result.stab).toBe(1.5);
    expect(result.damage).toBe(30);
  });

  it("does not award STAB when creature and move elements differ", () => {
    const result = calculateMoveDamage(makeMove(), "fire", "fire");
    expect(result.stab).toBe(1);
    expect(result.damage).toBe(20);
  });

  it("uses Normal when a move has no explicit element", () => {
    const result = calculateMoveDamage(makeMove({ elementalType: undefined }), "water", "ghost");
    expect(result.attackType).toBe("normal");
    expect(result.effectiveness).toBe(0);
    expect(result.damage).toBe(0);
  });

  it("does not deal direct damage for status moves", () => {
    const result = calculateMoveDamage(makeMove({ type: "status", damage: 0 }), "water", "fire");
    expect(result.damage).toBe(0);
  });

  it("filters AI choices by remaining PP and energy", () => {
    const expensive = makeMove({ id: "expensive", energyCost: 5 });
    const empty = makeMove({ id: "empty", currentPp: 0, energyCost: 0 });
    const affordable = makeMove({ id: "affordable", energyCost: 1 });
    expect(getUsableBattleMoves([expensive, empty, affordable], 1).map(move => move.id))
      .toEqual(["affordable"]);
    expect(chooseAIMove([expensive, affordable], 1, () => 0).id).toBe("affordable");
  });

  it("uses Struggle when no regular move is available", () => {
    expect(getUsableBattleMoves([makeMove({ energyCost: 4 })], 1)).toEqual([STRUGGLE_MOVE]);
    expect(chooseAIMove([], 5).id).toBe("struggle");
  });

  it("consumes PP from the move that was used", () => {
    const move = makeMove();
    expect(consumeMovePp([move], move)[0].currentPp).toBe(2);
    expect(consumeMovePp([STRUGGLE_MOVE], STRUGGLE_MOVE)[0].currentPp).toBe(999);
  });
});
