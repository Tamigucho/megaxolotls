/**
 * 18 Elemental Types System for Megaxolotls
 * Categorized into: Chemical, Physical, and Additional types
 */

export type ElementalCategory = "chemical" | "physical" | "additional";

export type ElementalType18 =
  // Chemical types
  | "rubber"
  | "paper"
  | "salt"
  | "sugar"
  | "glass"
  | "soap"
  // Physical types
  | "sand"
  | "earth"
  | "water"
  | "fire"
  | "ice"
  | "normal"
  // Additional types
  | "electric"
  | "grass"
  | "psychic"
  | "dragon"
  | "fairy"
  | "shadow";

export interface ElementalTypeInfo {
  name: string;
  emoji: string;
  category: ElementalCategory;
  color: string;
  bgColor: string;
  hex: string;
}

export const ELEMENTAL_TYPES_18: Record<ElementalType18, ElementalTypeInfo> = {
  rubber: {
    name: "Rubber",
    emoji: "🛞",
    category: "chemical",
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/30 border-yellow-400",
    hex: "#fbbf24",
  },
  paper: {
    name: "Paper",
    emoji: "📄",
    category: "chemical",
    color: "text-amber-300",
    bgColor: "bg-amber-500/30 border-amber-400",
    hex: "#d97706",
  },
  salt: {
    name: "Salt",
    emoji: "🧂",
    category: "chemical",
    color: "text-white",
    bgColor: "bg-white/20 border-white",
    hex: "#ffffff",
  },
  sugar: {
    name: "Sugar",
    emoji: "🍬",
    category: "chemical",
    color: "text-pink-400",
    bgColor: "bg-pink-500/30 border-pink-400",
    hex: "#ec4899",
  },
  glass: {
    name: "Glass",
    emoji: "🔷",
    category: "chemical",
    color: "text-cyan-300",
    bgColor: "bg-cyan-500/30 border-cyan-400",
    hex: "#06b6d4",
  },
  soap: {
    name: "Soap",
    emoji: "🧼",
    category: "chemical",
    color: "text-cyan-100",
    bgColor: "bg-cyan-200/30 border-cyan-100",
    hex: "#dbeafe",
  },
  sand: {
    name: "Sand",
    emoji: "🏜️",
    category: "physical",
    color: "text-yellow-600",
    bgColor: "bg-yellow-600/30 border-yellow-500",
    hex: "#ca8a04",
  },
  earth: {
    name: "Earth",
    emoji: "🌍",
    category: "physical",
    color: "text-green-700",
    bgColor: "bg-green-700/30 border-green-600",
    hex: "#15803d",
  },
  water: {
    name: "Water",
    emoji: "💧",
    category: "physical",
    color: "text-blue-400",
    bgColor: "bg-blue-500/30 border-blue-400",
    hex: "#0ea5e9",
  },
  fire: {
    name: "Fire",
    emoji: "🔥",
    category: "physical",
    color: "text-red-400",
    bgColor: "bg-red-500/30 border-red-400",
    hex: "#ef4444",
  },
  ice: {
    name: "Ice",
    emoji: "❄️",
    category: "physical",
    color: "text-blue-200",
    bgColor: "bg-blue-300/30 border-blue-200",
    hex: "#bfdbfe",
  },
  normal: {
    name: "Normal",
    emoji: "⭕",
    category: "physical",
    color: "text-gray-200",
    bgColor: "bg-gray-300/20 border-gray-200",
    hex: "#d1d5db",
  },
  electric: {
    name: "Electric",
    emoji: "⚡",
    category: "additional",
    color: "text-yellow-300",
    bgColor: "bg-yellow-400/30 border-yellow-300",
    hex: "#fcd34d",
  },
  grass: {
    name: "Grass",
    emoji: "🌿",
    category: "additional",
    color: "text-green-400",
    bgColor: "bg-green-500/30 border-green-400",
    hex: "#22c55e",
  },
  psychic: {
    name: "Psychic",
    emoji: "🧠",
    category: "additional",
    color: "text-purple-400",
    bgColor: "bg-purple-500/30 border-purple-400",
    hex: "#a855f7",
  },
  dragon: {
    name: "Dragon",
    emoji: "🐉",
    category: "additional",
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/30 border-indigo-400",
    hex: "#6366f1",
  },
  fairy: {
    name: "Fairy",
    emoji: "✨",
    category: "additional",
    color: "text-pink-300",
    bgColor: "bg-pink-400/30 border-pink-300",
    hex: "#f472b6",
  },
  shadow: {
    name: "Shadow",
    emoji: "🌑",
    category: "additional",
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
) => ({
  ...neutralRow(),
  ...overrides,
});

export const TYPE_MATCHUPS_18: Record<
  ElementalType18,
  Record<ElementalType18, number>
> = {
  rubber: withOverrides({
    paper: 0.5,
    water: 2,
    fire: 0.5,
    electric: 0.5,
    soap: 0.5,
    normal: 2,
  }),
  paper: withOverrides({
    rubber: 2,
    sand: 2,
    grass: 2,
    fire: 0.5,
    soap: 0.5,
    normal: 0.5,
  }),
  salt: withOverrides({ sugar: 2, glass: 0.5, water: 2, soap: 2, earth: 0.5 }),
  sugar: withOverrides({
    salt: 0.5,
    fire: 2,
    ice: 0.5,
    psychic: 2,
    grass: 0.5,
  }),
  glass: withOverrides({ salt: 2, sand: 2, fire: 0.5, shadow: 2, soap: 0.5 }),
  soap: withOverrides({
    glass: 2,
    fairy: 2,
    ice: 2,
    fire: 0.5,
    water: 0.5,
    earth: 0.5,
  }),
  sand: withOverrides({
    paper: 0.5,
    glass: 0.5,
    fire: 2,
    electric: 2,
    grass: 0.5,
    normal: 2,
  }),
  earth: withOverrides({
    fire: 2,
    electric: 2,
    grass: 0.5,
    water: 1,
    normal: 0.5,
    soap: 2,
  }),
  water: withOverrides({
    rubber: 0.5,
    salt: 0.5,
    sand: 2,
    earth: 2,
    water: 0.5,
    fire: 2,
    grass: 0.5,
    dragon: 0.5,
    soap: 1.5,
  }),
  fire: withOverrides({
    rubber: 2,
    paper: 2,
    sugar: 0.5,
    water: 0.5,
    fire: 0.5,
    ice: 2,
    grass: 2,
    dragon: 0.5,
    soap: 2,
    normal: 1.5,
  }),
  ice: withOverrides({
    salt: 2,
    sugar: 2,
    sand: 2,
    earth: 2,
    water: 0.5,
    fire: 0.5,
    ice: 0.5,
    grass: 2,
    dragon: 2,
    normal: 2,
  }),
  normal: withOverrides({
    paper: 2,
    sand: 0.5,
    fire: 1.5,
    electric: 0.5,
    grass: 2,
    dragon: 2,
    soap: 0.5,
  }),
  electric: withOverrides({
    rubber: 0.5,
    sand: 0.5,
    water: 2,
    electric: 0.5,
    grass: 0.5,
    dragon: 0.5,
    soap: 2,
    normal: 2,
  }),
  grass: withOverrides({
    paper: 0.5,
    sand: 0.5,
    earth: 2,
    water: 2,
    fire: 0.5,
    grass: 0.5,
    dragon: 0.5,
    soap: 0.5,
  }),
  psychic: withOverrides({
    psychic: 0.5,
    fairy: 2,
    shadow: 0.5,
    sugar: 0.5,
    soap: 0.5,
  }),
  dragon: withOverrides({ dragon: 2, fairy: 0.5, normal: 1.5, ice: 0.5 }),
  fairy: withOverrides({
    fire: 0.5,
    psychic: 2,
    dragon: 2,
    shadow: 2,
    soap: 0.5,
  }),
  shadow: withOverrides({ glass: 0.5, psychic: 2, fairy: 0.5, shadow: 0.5 }),
};

export function getTypeInfo(type: ElementalType18): ElementalTypeInfo {
  return ELEMENTAL_TYPES_18[type];
}

export function getTypeEffectiveness(
  attackerType: ElementalType18,
  defenderType: ElementalType18
): number {
  return TYPE_MATCHUPS_18[attackerType]?.[defenderType] ?? 1;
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
