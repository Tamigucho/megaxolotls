# Admin Functions — Smart Contracts

This document lists the current admin/deployer capabilities across contracts, their purpose, and operational notes.

## Ownership model

All admin controls below depend on OpenZeppelin `Ownable`.
- Deployer starts as owner.
- Ownership can be transferred with the standard `transferOwnership(...)` flow.
- After transfer, only the new owner can call `onlyOwner` functions.

---

## `AxolotlNFT.sol`

### Admin functions

1. `setAttacksDex(address newDex)`
   - **Access:** `onlyOwner`
   - **Purpose:** points NFT contract to central `AttacksDex` registry.
   - **Safety:** rejects zero address; emits `AttacksDexUpdated`.

2. `setAxolotlDex(address newDex)`
   - **Access:** `onlyOwner`
   - **Purpose:** points NFT contract to `AxolotlDex` DNA template registry.
   - **Safety:** rejects zero address; emits `AxolotlDexUpdated`.

### Operational admin notes

- New DNA templates added in `AxolotlDex` are **lazy-applied** to existing NFTs via touchpoints (sale transfer, battle, breeding, wild encounter touch methods), avoiding forced global migration gas spikes.
- Evolution type loadouts are configurable by token owner/approved operator (`configureEvolutionTypeLoadout`) and are not global-admin-only.

### Related touchpoints (not `onlyOwner`)

- `touchForBattle(tokenId)`
- `touchForBreeding(tokenId)`
- `touchForWildEncounter(tokenId)`

These are used to trigger lazy DNA sync from `AxolotlDex` and are authorization-gated per token.

---

## `AttacksDex.sol`

Central attack registry used by NFT/specimen contracts.

### Admin functions

1. `addAttack(name, attackType, minMorphStage, allowedBodilyTypes, allowedExternalTypes)`
   - **Access:** `onlyOwner`
   - **Purpose:** create a new attack template (append-only ID).
   - **Behavior:** sets active by default; stores stage/type learnability constraints.

2. `setAttackActive(attackId, active)`
   - **Access:** `onlyOwner`
   - **Purpose:** soft deprecate/reactivate an attack.

### Read/interop functions

- `canLearnAttack(...)` used by `AxolotlNFT`.
- `getAttackName(...)` used for event/UI friendliness.

---

## `AxolotlDex.sol`

Admin registry for DNA/general attributes by species/evolution line.

### Admin functions

1. `addDNAAttribute(key, name, description, species, evolutionLineId, minMorphStage, chanceBps, triggerMask)`
   - **Access:** `onlyOwner`
   - **Purpose:** add a template for DNA/general attribute rollout.
   - **Controls:** supports chance %, trigger bitmask, species scope, evolution-line scope.

2. `setDNAAttributeActive(attributeId, active)`
   - **Access:** `onlyOwner`
   - **Purpose:** deactivate/reactivate template.

### Trigger model (bitmask)

- `TRIGGER_WILD` (1)
- `TRIGGER_BREEDING` (2)
- `TRIGGER_SALE` (4)
- `TRIGGER_BATTLE` (8)

---

## `PetItemsDex.sol`

### Admin functions

1. `addItem(...)` — register item metadata and supply cap.
2. `updateItem(...)` — edit metadata.
3. `deactivateItem(itemId)` — stop future creation.
4. `incrementSupply(itemId)` — increments minted supply counter.

All are `onlyOwner`.

---

## `PetItems.sol`

### Admin functions

1. `setPetItemsDex(address _petItemsDexAddress)`
   - links item token contract with item registry.
2. `setURI(string _newUri)`
   - updates ERC-1155 metadata URI.

Both are `onlyOwner`.

---

## `PetTeams.sol`

### Admin function

1. `recordBattle(teamId, won)`
   - **Access:** `onlyOwner`
   - **Purpose:** authoritative team W/L tracking.

---

## About adding species and elemental types

### Attacks
- Fully supported on-chain through `AttacksDex.addAttack(...)`.

### DNA attributes per species/evolution line
- Fully supported on-chain through `AxolotlDex.addDNAAttribute(...)`.

### Species
- Currently represented as enum in `AxolotlNFT` and therefore **not dynamically extensible at runtime**.
- To add new enum species values, contract upgrade/redeploy is required.

### Elemental type list
- Contract elemental types are currently enum-based (`ElementType`) in `AxolotlNFT`/`AttacksDex` and are also **not dynamically extensible at runtime**.
- To add entirely new element IDs, contract upgrade/redeploy is required.

