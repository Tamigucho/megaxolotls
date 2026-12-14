/**
 * Shared elemental type contract.
 *
 * The first 18 entries are canonical Pokémon types. Custom Petmals types and
 * legacy aliases remain supported to avoid silently invalidating existing data.
 */
export const ELEMENTAL_TYPE_IDS = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
  "paper",
  "rubber",
  "soap",
  "salt",
  "sugar",
  "sand",
  "earth",
  "glass",
  "shadow",
] as const;

export type ElementalType = (typeof ELEMENTAL_TYPE_IDS)[number];
