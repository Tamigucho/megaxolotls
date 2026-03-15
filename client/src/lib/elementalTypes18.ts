/**
 * Elemental type system for Megaxolotls/Petmals.
 *
 * NOTE: kept in this file name for backward compatibility,
 * but the roster is intentionally NOT limited to 18 anymore.
 */

export type ElementalCategory = "pokemon" | "custom";

/**
 * Base Pokémon 18 + custom Petmals additions + legacy aliases.
 */
export type ElementalType18 =
  // Pokémon canonical set
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy"
  // Petmals custom additions
  | "paper"
  | "rubber"
  | "soap"
  | "salt"
  | "sugar"
  // Legacy project aliases (kept to avoid regressions)
  | "sand"
  | "earth"
  | "glass"
  | "shadow";

export interface ElementalTypeInfo {
  name: string;
  emoji: string;
  category: ElementalCategory;
  /** Optional parent type (e.g. sand/earth are ground subtypes). */
  subtypeOf?: ElementalType18;
  color: string;
  bgColor: string;
  hex: string;
}

export const ELEMENTAL_TYPES_18: Record<ElementalType18, ElementalTypeInfo> = {
  normal: {
    name: "Normal",
    emoji: "⭕",
    category: "pokemon",
    color: "text-gray-200",
    bgColor: "bg-gray-300/20 border-gray-200",
    hex: "#d1d5db",
  },
  fire: {
    name: "Fire",
    emoji: "🔥",
    category: "pokemon",
    color: "text-red-400",
    bgColor: "bg-red-500/30 border-red-400",
    hex: "#ef4444",
  },
  water: {
    name: "Water",
    emoji: "💧",
    category: "pokemon",
    color: "text-blue-400",
    bgColor: "bg-blue-500/30 border-blue-400",
    hex: "#0ea5e9",
  },
  electric: {
    name: "Electric",
    emoji: "⚡",
    category: "pokemon",
    color: "text-yellow-300",
    bgColor: "bg-yellow-400/30 border-yellow-300",
    hex: "#fcd34d",
  },
  grass: {
    name: "Grass",
    emoji: "🌿",
    category: "pokemon",
    color: "text-green-400",
    bgColor: "bg-green-500/30 border-green-400",
    hex: "#22c55e",
  },
  ice: {
    name: "Ice",
    emoji: "❄️",
    category: "pokemon",
    color: "text-blue-200",
    bgColor: "bg-blue-300/30 border-blue-200",
    hex: "#bfdbfe",
  },
  fighting: {
    name: "Fighting",
    emoji: "🥊",
    category: "pokemon",
    color: "text-orange-400",
    bgColor: "bg-orange-500/30 border-orange-400",
    hex: "#fb923c",
  },
  poison: {
    name: "Poison",
    emoji: "☠️",
    category: "pokemon",
    color: "text-violet-400",
    bgColor: "bg-violet-500/30 border-violet-400",
    hex: "#a78bfa",
  },
  ground: {
    name: "Ground",
    emoji: "🟫",
    category: "pokemon",
    color: "text-amber-600",
    bgColor: "bg-amber-700/30 border-amber-500",
    hex: "#a16207",
  },
  flying: {
    name: "Flying",
    emoji: "🕊️",
    category: "pokemon",
    color: "text-sky-300",
    bgColor: "bg-sky-400/30 border-sky-300",
    hex: "#7dd3fc",
  },
  psychic: {
    name: "Psychic",
    emoji: "🧠",
    category: "pokemon",
    color: "text-purple-400",
    bgColor: "bg-purple-500/30 border-purple-400",
    hex: "#a855f7",
  },
  bug: {
    name: "Bug",
    emoji: "🐛",
    category: "pokemon",
    color: "text-lime-400",
    bgColor: "bg-lime-500/30 border-lime-400",
    hex: "#84cc16",
  },
  rock: {
    name: "Rock",
    emoji: "🪨",
    category: "pokemon",
    color: "text-stone-400",
    bgColor: "bg-stone-500/30 border-stone-400",
    hex: "#a8a29e",
  },
  ghost: {
    name: "Ghost",
    emoji: "👻",
    category: "pokemon",
    color: "text-indigo-300",
    bgColor: "bg-indigo-500/30 border-indigo-300",
    hex: "#a5b4fc",
  },
  dragon: {
    name: "Dragon",
    emoji: "🐉",
    category: "pokemon",
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/30 border-indigo-400",
    hex: "#6366f1",
  },
  dark: {
    name: "Dark",
    emoji: "🌑",
    category: "pokemon",
    color: "text-gray-500",
    bgColor: "bg-gray-700/30 border-gray-600",
    hex: "#4b5563",
  },
  steel: {
    name: "Steel",
    emoji: "⚙️",
    category: "pokemon",
    color: "text-slate-300",
    bgColor: "bg-slate-400/30 border-slate-300",
    hex: "#94a3b8",
  },
  fairy: {
    name: "Fairy",
    emoji: "✨",
    category: "pokemon",
    color: "text-pink-300",
    bgColor: "bg-pink-400/30 border-pink-300",
    hex: "#f472b6",
  },

  paper: {
    name: "Paper",
    emoji: "📄",
    category: "custom",
    color: "text-amber-300",
    bgColor: "bg-amber-500/30 border-amber-400",
    hex: "#d97706",
  },
  rubber: {
    name: "Rubber",
    emoji: "🛞",
    category: "custom",
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/30 border-yellow-400",
    hex: "#fbbf24",
  },
  soap: {
    name: "Soap",
    emoji: "🧼",
    category: "custom",
    color: "text-cyan-100",
    bgColor: "bg-cyan-200/30 border-cyan-100",
    hex: "#dbeafe",
  },
  salt: {
    name: "Salt",
    emoji: "🧂",
    category: "custom",
    color: "text-white",
    bgColor: "bg-white/20 border-white",
    hex: "#ffffff",
  },
  sugar: {
    name: "Sugar",
    emoji: "🍬",
    category: "custom",
    color: "text-pink-400",
    bgColor: "bg-pink-500/30 border-pink-400",
    hex: "#ec4899",
  },

  // Legacy aliases
  sand: {
    name: "Sand",
    emoji: "🏜️",
    category: "custom",
    subtypeOf: "ground",
    color: "text-yellow-600",
    bgColor: "bg-yellow-600/30 border-yellow-500",
    hex: "#ca8a04",
  },
  earth: {
    name: "Earth",
    emoji: "🌍",
    category: "custom",
    subtypeOf: "ground",
    color: "text-green-700",
    bgColor: "bg-green-700/30 border-green-600",
    hex: "#15803d",
  },
  glass: {
    name: "Glass",
    emoji: "🔷",
    category: "custom",
    color: "text-cyan-300",
    bgColor: "bg-cyan-500/30 border-cyan-400",
    hex: "#06b6d4",
  },
  shadow: {
    name: "Shadow",
    emoji: "🌑",
    category: "custom",
    color: "text-gray-500",
    bgColor: "bg-gray-700/30 border-gray-600",
    hex: "#4b5563",
  },
};

const ALL_TYPES = Object.keys(ELEMENTAL_TYPES_18) as ElementalType18[];

const neutralRow = (): Record<ElementalType18, number> =>
  Object.fromEntries(ALL_TYPES.map(type => [type, 1])) as Record<
    ElementalType18,
    number
  >;

const withOverrides = (
  overrides: Partial<Record<ElementalType18, number>>
): Record<ElementalType18, number> => ({
  ...neutralRow(),
  ...overrides,
});

/**
 * Full square matrix for all supported types.
 * Base values are neutral (1) with targeted overrides.
 */
export const TYPE_MATCHUPS_18: Record<
  ElementalType18,
  Record<ElementalType18, number>
> = {
  normal: withOverrides({ rock: 0.5, ghost: 0, steel: 0.5 }),
  fire: withOverrides({
    grass: 2,
    ice: 2,
    bug: 2,
    steel: 2,
    fire: 0.5,
    water: 0.5,
    rock: 0.5,
    dragon: 0.5,
    soap: 2,
    paper: 2,
  }),
  water: withOverrides({
    fire: 2,
    ground: 2,
    rock: 2,
    water: 0.5,
    grass: 0.5,
    dragon: 0.5,
    sand: 2,
    earth: 2,
    soap: 1.5,
  }),
  electric: withOverrides({
    water: 2,
    flying: 2,
    electric: 0.5,
    grass: 0.5,
    dragon: 0.5,
    ground: 0,
    sand: 0,
    earth: 0,
    glass: 0,
    soap: 2,
  }),
  grass: withOverrides({
    water: 2,
    ground: 2,
    rock: 2,
    fire: 0.5,
    grass: 0.5,
    poison: 0.5,
    flying: 0.5,
    bug: 0.5,
    dragon: 0.5,
    steel: 0.5,
    sand: 0.5,
    earth: 2,
  }),
  ice: withOverrides({
    grass: 2,
    ground: 2,
    flying: 2,
    dragon: 2,
    fire: 0.5,
    water: 0.5,
    ice: 0.5,
    steel: 0.5,
  }),
  fighting: withOverrides({
    normal: 2,
    ice: 2,
    rock: 2,
    dark: 2,
    steel: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    fairy: 0.5,
    ghost: 0,
  }),
  poison: withOverrides({
    grass: 2,
    fairy: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
    sugar: 2,
  }),
  ground: withOverrides({
    fire: 2,
    electric: 2,
    poison: 2,
    rock: 2,
    steel: 2,
    grass: 0.5,
    bug: 0.5,
    flying: 0,
    sand: 2,
    earth: 2,
  }),
  flying: withOverrides({
    grass: 2,
    fighting: 2,
    bug: 2,
    electric: 0.5,
    rock: 0.5,
    steel: 0.5,
  }),
  psychic: withOverrides({
    fighting: 2,
    poison: 2,
    psychic: 0.5,
    steel: 0.5,
    dark: 0,
    sugar: 2,
  }),
  bug: withOverrides({
    grass: 2,
    psychic: 2,
    dark: 2,
    fire: 0.5,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    ghost: 0.5,
    steel: 0.5,
    fairy: 0.5,
    paper: 2,
  }),
  rock: withOverrides({
    fire: 2,
    ice: 2,
    flying: 2,
    bug: 2,
    fighting: 0.5,
    ground: 0.5,
    steel: 0.5,
  }),
  ghost: withOverrides({ psychic: 2, ghost: 2, dark: 0.5, normal: 0 }),
  dragon: withOverrides({ dragon: 2, steel: 0.5, fairy: 0 }),
  dark: withOverrides({
    psychic: 2,
    ghost: 2,
    fighting: 0.5,
    dark: 0.5,
    fairy: 0.5,
    shadow: 2,
  }),
  steel: withOverrides({
    ice: 2,
    rock: 2,
    fairy: 2,
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    steel: 0.5,
    soap: 0.5,
  }),
  fairy: withOverrides({
    fighting: 2,
    dragon: 2,
    dark: 2,
    fire: 0.5,
    poison: 0.5,
    steel: 0.5,
    shadow: 2,
  }),

  paper: withOverrides({
    rubber: 2,
    sand: 2,
    earth: 1.5,
    fire: 0.5,
    bug: 0.5,
    steel: 0.5,
  }),
  rubber: withOverrides({ electric: 0.5, water: 2, fire: 0.5, rock: 1.5 }),
  soap: withOverrides({
    ground: 2,
    rock: 2,
    steel: 2,
    fire: 0.5,
    water: 0.5,
    paper: 0.5,
  }),
  salt: withOverrides({ sugar: 2, water: 2, ice: 2, ground: 0.5 }),
  sugar: withOverrides({ salt: 0.5, fire: 2, psychic: 2, poison: 0.5 }),

  sand: withOverrides({
    fire: 2,
    electric: 2,
    bug: 1.5,
    water: 0.5,
    grass: 0.5,
    soap: 0.5,
  }),
  earth: withOverrides({
    fire: 2,
    electric: 2,
    steel: 2,
    water: 1,
    grass: 0.5,
  }),
  glass: withOverrides({
    fairy: 2,
    psychic: 1.5,
    fighting: 0.5,
    steel: 0.5,
    rock: 0.5,
  }),
  shadow: withOverrides({ psychic: 2, fairy: 0.5, dark: 0.5, ghost: 1.5 }),
};

export function getTypeInfo(type: ElementalType18): ElementalTypeInfo {
  return ELEMENTAL_TYPES_18[type];
}

export function getTypeEffectiveness(
  attackerType: ElementalType18,
  defenderType: ElementalType18
): number {
  const normalizedAttacker =
    getTypeInfo(attackerType).subtypeOf ?? attackerType;
  const normalizedDefender =
    getTypeInfo(defenderType).subtypeOf ?? defenderType;

  const exact = TYPE_MATCHUPS_18[attackerType]?.[defenderType];
  if (exact !== undefined) {
    return exact;
  }

  const normalized =
    TYPE_MATCHUPS_18[normalizedAttacker]?.[normalizedDefender] ?? 1;
  return normalized;
}

export interface BattleTypeContext {
  attackType: ElementalType18;
  /** Attack from emitted element (projectile/aura/spell). */
  attackerExternalType?: ElementalType18;
  /** Attack from bodily contact (bite/claw/skin). */
  attackerBodilyType?: ElementalType18;
  /** Defender outer/skin element. */
  defenderBodilyType?: ElementalType18;
  /** Defender active aura/shield element. */
  defenderExternalType?: ElementalType18;
}

/**
 * Context-aware effectiveness: supports external vs bodily interactions.
 * Returns multiplicative result (e.g. 2 * 0.5 = 1).
 */
export function getContextualTypeEffectiveness({
  attackType,
  attackerExternalType,
  attackerBodilyType,
  defenderBodilyType,
  defenderExternalType,
}: BattleTypeContext): number {
  let multiplier = 1;

  if (defenderBodilyType) {
    multiplier *= getTypeEffectiveness(attackType, defenderBodilyType);
  }
  if (defenderExternalType) {
    multiplier *= getTypeEffectiveness(attackType, defenderExternalType);
  }

  if (attackerExternalType && attackerExternalType === attackType) {
    multiplier *= 1.1;
  }
  if (attackerBodilyType && attackerBodilyType === attackType) {
    multiplier *= 1.1;
  }

  return multiplier;
}

export function getTypesByCategory(
  category: ElementalCategory
): ElementalType18[] {
  return (
    Object.entries(ELEMENTAL_TYPES_18) as [ElementalType18, ElementalTypeInfo][]
  )
    .filter(([, info]) => info.category === category)
    .map(([type]) => type);
}
