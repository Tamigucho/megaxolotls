/**
 * @deprecated Import the shared type contract and elementalTypes18 module instead.
 * This adapter deliberately delegates to the canonical 27-type matrix so older
 * component imports cannot silently fall back to the obsolete six-type rules.
 */
import {
  ELEMENTAL_TYPES_18,
  getTypeEffectiveness,
} from "@/lib/elementalTypes18";
import type { ElementalType18 } from "@/lib/elementalTypes18";
import { ELEMENTAL_TYPE_IDS } from "@shared/elementalTypes";

export type ElementalType = ElementalType18;

export interface TypeMatchup {
  superEffective: ElementalType[];
  notVeryEffective: ElementalType[];
  neutral: ElementalType[];
}

export const TYPE_MATCHUPS = Object.fromEntries(
  ELEMENTAL_TYPE_IDS.map((attackType) => [
    attackType,
    {
      superEffective: ELEMENTAL_TYPE_IDS.filter(
        (defendType) => getTypeEffectiveness(attackType, defendType) > 1
      ),
      notVeryEffective: ELEMENTAL_TYPE_IDS.filter(
        (defendType) => {
          const multiplier = getTypeEffectiveness(attackType, defendType);
          return multiplier > 0 && multiplier < 1;
        }
      ),
      neutral: ELEMENTAL_TYPE_IDS.filter(
        (defendType) => getTypeEffectiveness(attackType, defendType) === 1
      ),
    },
  ])
) as Record<ElementalType, TypeMatchup>;

export function calculateTypeEffectiveness(
  attackType: ElementalType,
  defendType: ElementalType
): number {
  return getTypeEffectiveness(attackType, defendType);
}

export function calculateSTAB(
  axolotlType: ElementalType,
  attackType: ElementalType
): number {
  return axolotlType === attackType ? 1.5 : 1;
}

export function calculateFinalDamage(
  baseDamage: number,
  attackerType: ElementalType,
  attackType: ElementalType,
  defenderType: ElementalType
): number {
  const damage =
    baseDamage *
    calculateTypeEffectiveness(attackType, defenderType) *
    calculateSTAB(attackerType, attackType);
  return Math.max(0, Math.round(damage));
}

export function getTypeMatchupDescription(
  attackType: ElementalType,
  defendType: ElementalType
): string {
  const multiplier = calculateTypeEffectiveness(attackType, defendType);
  if (multiplier === 0) return "No effect.";
  if (multiplier > 1) return "💥 Super Effective!";
  if (multiplier < 1) return "🛡️ Not Very Effective";
  return "⚔️ Neutral";
}

export const TYPE_EMOJIS: Record<ElementalType, string> =
  Object.fromEntries(
    ELEMENTAL_TYPE_IDS.map((type) => [type, ELEMENTAL_TYPES_18[type].emoji])
  ) as Record<ElementalType, string>;

export const TYPE_COLORS: Record<ElementalType, string> =
  Object.fromEntries(
    ELEMENTAL_TYPE_IDS.map((type) => [type, ELEMENTAL_TYPES_18[type].bgColor])
  ) as Record<ElementalType, string>;
