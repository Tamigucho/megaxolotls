import type { Move } from "@shared/types";
import type { ElementalType } from "@shared/elementalTypes";
import { STRUGGLE_MOVE, getAvailableBattleMoves } from "@/lib/mockMoves";
import { getTypeEffectiveness } from "@/lib/elementalTypes18";

export interface MoveDamageResult {
  damage: number;
  attackType: ElementalType;
  effectiveness: number;
  stab: number;
}

/** Missing move types are explicitly neutral/Normal, not an implicit Shadow attack. */
export function getMoveElementalType(move: Move): ElementalType {
  return move.elementalType ?? "normal";
}

export function getUsableBattleMoves(moves: Move[], energy: number): Move[] {
  return getAvailableBattleMoves(moves, energy);
}

/** Choose only a move with PP and energy available; never index an empty array. */
export function chooseAIMove(
  moves: Move[],
  energy: number,
  random: () => number = Math.random
): Move {
  const candidates = getUsableBattleMoves(moves, energy);
  const index = Math.min(
    candidates.length - 1,
    Math.max(0, Math.floor(random() * candidates.length))
  );
  return candidates[index] ?? STRUGGLE_MOVE;
}

/** Consume one PP from the selected move. Struggle intentionally has unlimited PP. */
export function consumeMovePp(moves: Move[], usedMove: Move): Move[] {
  if (usedMove.id === STRUGGLE_MOVE.id) return moves;

  return moves.map((move) =>
    move.id === usedMove.id
      ? { ...move, currentPp: Math.max(0, (move.currentPp ?? move.pp) - 1) }
      : move
  );
}

/** Effectiveness uses the move element; STAB uses the creature's own element. */
export function calculateMoveDamage(
  move: Move,
  attackerType: ElementalType,
  defenderType: ElementalType
): MoveDamageResult {
  const attackType = getMoveElementalType(move);
  const effectiveness = getTypeEffectiveness(attackType, defenderType);
  const stab = attackerType === attackType ? 1.5 : 1;
  const baseDamage =
    move.type === "status"
      ? 0
      : Math.max(0, Number.isFinite(move.damage) ? move.damage : move.power);

  return {
    damage: Math.max(0, Math.round(baseDamage * effectiveness * stab)),
    attackType,
    effectiveness,
    stab,
  };
}

export function describeEffectiveness(multiplier: number): string {
  if (multiplier === 0) return "No effect.";
  if (multiplier > 1) return "Super effective!";
  if (multiplier < 1) return "Not very effective.";
  return "No type advantage.";
}
