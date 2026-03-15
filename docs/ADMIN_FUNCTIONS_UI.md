# Admin Functions — UI / Operational Guide

This project currently has gameplay/demo UI screens (Dashboard, Stadium, etc.) but **does not yet include a dedicated admin panel** for on-chain admin actions.

## Current UI status

- `/stadium` is player-facing (queue, rating mocks, leaderboard UI).
- No web page currently exposes direct contract-owner actions such as:
  - adding attacks,
  - adding DNA templates,
  - changing dex addresses,
  - item registry administration.

## How admin operations are expected today

Admin/deployer should execute contract-owner calls via:
- scripts,
- block explorer write-contract,
- wallet-connected dev console,
- or a future admin UI.

## Suggested admin UI backlog

1. **Dex Wiring Panel**
   - `AxolotlNFT.setAttacksDex(...)`
   - `AxolotlNFT.setAxolotlDex(...)`

2. **AttacksDex Panel**
   - add/deactivate attack templates
   - preview learnability filters

3. **AxolotlDex Panel**
   - add/deactivate DNA templates
   - trigger mask builder (wild/breeding/sale/battle)
   - chance % helper and validations

4. **Items Admin Panel**
   - `PetItemsDex.addItem/updateItem/deactivateItem`
   - `PetItems.setURI`

5. **Teams Arbitration Panel**
   - `PetTeams.recordBattle(...)`

## Reliability recommendations for future admin UI

- Verify connected wallet is current contract owner before enabling actions.
- Use simulation/`callStatic` before write operations when possible.
- Add transaction receipts + event parsing in UI feedback.
- Add role/environment warnings (testnet vs mainnet).
- Keep dangerous actions (deactivate, dex-pointer switch) behind confirmations.

