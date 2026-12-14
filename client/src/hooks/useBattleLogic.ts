import { useCallback, useState } from "react";
import type { Move } from "@shared/types";
import type { ElementalType } from "@shared/elementalTypes";
import {
  calculateMoveDamage,
  chooseAIMove,
  consumeMovePp,
  describeEffectiveness,
  getUsableBattleMoves,
} from "@/lib/battleEngine";

export interface BattleState {
  playerHP: number;
  playerEnergy: number;
  playerMaxHP: number;
  playerMaxEnergy: number;
  playerType: ElementalType;
  playerMoves: Move[];
  enemyHP: number;
  enemyEnergy: number;
  enemyMaxHP: number;
  enemyMaxEnergy: number;
  enemyType: ElementalType;
  enemyMoves: Move[];
  selectedMove: Move | null;
  enemySelectedMove: Move | null;
  lastPlayerDamage: number;
  lastEnemyDamage: number;
  lastPlayerRecoil: number;
  lastEnemyRecoil: number;
  battleLog: string[];
  isPlayerTurn: boolean;
  turnNumber: number;
  battleEnded: boolean;
  winner: "player" | "enemy" | "draw" | null;
}

export interface BattleSetup {
  playerMoves?: Move[];
  enemyMoves?: Move[];
  playerType?: ElementalType;
  enemyType?: ElementalType;
}

const MAX_HP = 100;
const MAX_ENERGY = 5;

function cloneMoves(moves: Move[]): Move[] {
  return moves.map((move) => ({
    ...move,
    currentPp: Math.max(0, Math.min(move.pp, move.currentPp ?? move.pp)),
  }));
}

function createInitialState(setup: Required<BattleSetup>): BattleState {
  return {
    playerHP: MAX_HP,
    playerEnergy: MAX_ENERGY,
    playerMaxHP: MAX_HP,
    playerMaxEnergy: MAX_ENERGY,
    playerType: setup.playerType,
    playerMoves: cloneMoves(setup.playerMoves),
    enemyHP: MAX_HP,
    enemyEnergy: MAX_ENERGY,
    enemyMaxHP: MAX_HP,
    enemyMaxEnergy: MAX_ENERGY,
    enemyType: setup.enemyType,
    enemyMoves: cloneMoves(setup.enemyMoves),
    selectedMove: null,
    enemySelectedMove: null,
    lastPlayerDamage: 0,
    lastEnemyDamage: 0,
    lastPlayerRecoil: 0,
    lastEnemyRecoil: 0,
    battleLog: ["Battle started!"],
    isPlayerTurn: true,
    turnNumber: 0,
    battleEnded: false,
    winner: null,
  };
}

export function useBattleLogic(setup: BattleSetup = {}) {
  const playerMoves = setup.playerMoves ?? [];
  const enemyMoves = setup.enemyMoves ?? playerMoves;
  const playerType = setup.playerType ?? "water";
  const enemyType = setup.enemyType ?? "fire";

  const normalizedSetup: Required<BattleSetup> = {
    playerMoves,
    enemyMoves,
    playerType,
    enemyType,
  };

  const [state, setState] = useState<BattleState>(() =>
    createInitialState(normalizedSetup)
  );

  const selectMove = useCallback((requestedMove: Move) => {
    setState((previous) => {
      if (
        previous.battleEnded ||
        previous.playerHP <= 0 ||
        previous.enemyHP <= 0
      ) {
        return previous;
      }

      const playerMove = getUsableBattleMoves(
        previous.playerMoves,
        previous.playerEnergy
      ).find((candidate) => candidate.id === requestedMove.id);

      if (!playerMove) {
        const reason =
          requestedMove.currentPp <= 0
            ? "has no PP left"
            : "is unavailable with the current energy";
        return {
          ...previous,
          battleLog: [
            ...previous.battleLog,
            `${requestedMove.name} ${reason}.`,
          ],
        };
      }

      const aiMove = chooseAIMove(previous.enemyMoves, previous.enemyEnergy);
      const playerAttack = calculateMoveDamage(
        playerMove,
        previous.playerType,
        previous.enemyType
      );
      const enemyAttack = calculateMoveDamage(
        aiMove,
        previous.enemyType,
        previous.playerType
      );

      const playerMovesAfterUse = consumeMovePp(previous.playerMoves, playerMove);
      const enemyMovesAfterUse = consumeMovePp(previous.enemyMoves, aiMove);

      // Struggle's existing move description promises 50% recoil.
      const playerRecoil =
        playerMove.id === "struggle" ? Math.ceil(playerAttack.damage * 0.5) : 0;
      const enemyRecoil =
        aiMove.id === "struggle" ? Math.ceil(enemyAttack.damage * 0.5) : 0;

      const newEnemyHP = Math.max(
        0,
        previous.enemyHP - playerAttack.damage - enemyRecoil
      );
      const newPlayerHP = Math.max(
        0,
        previous.playerHP - enemyAttack.damage - playerRecoil
      );

      const playerEnergy = Math.min(
        previous.playerMaxEnergy,
        Math.max(0, previous.playerEnergy - playerMove.energyCost) + 1
      );
      const enemyEnergy = Math.min(
        previous.enemyMaxEnergy,
        Math.max(0, previous.enemyEnergy - aiMove.energyCost) + 1
      );

      const winner =
        newEnemyHP <= 0 && newPlayerHP <= 0
          ? "draw"
          : newEnemyHP <= 0
            ? "player"
            : newPlayerHP <= 0
              ? "enemy"
              : null;

      const battleLog = [
        ...previous.battleLog,
        `You used ${playerMove.name} (${playerAttack.attackType})! Dealt ${playerAttack.damage} damage. ${describeEffectiveness(playerAttack.effectiveness)}`,
        `Enemy used ${aiMove.name} (${enemyAttack.attackType})! Dealt ${enemyAttack.damage} damage. ${describeEffectiveness(enemyAttack.effectiveness)}`,
      ];

      if (playerRecoil > 0) {
        battleLog.push(`You took ${playerRecoil} recoil damage from Struggle.`);
      }
      if (enemyRecoil > 0) {
        battleLog.push(`Enemy took ${enemyRecoil} recoil damage from Struggle.`);
      }
      if (winner === "player") battleLog.push("Victory! Enemy defeated!");
      if (winner === "enemy") battleLog.push("Defeat! You were defeated!");
      if (winner === "draw") battleLog.push("Draw! Both Axolotls fainted!");

      const consumedPlayerMove =
        playerMovesAfterUse.find((move) => move.id === playerMove.id) ?? playerMove;
      const consumedEnemyMove =
        enemyMovesAfterUse.find((move) => move.id === aiMove.id) ?? aiMove;

      return {
        ...previous,
        playerHP: newPlayerHP,
        playerEnergy,
        playerMoves: playerMovesAfterUse,
        enemyHP: newEnemyHP,
        enemyEnergy,
        enemyMoves: enemyMovesAfterUse,
        selectedMove: { ...consumedPlayerMove },
        enemySelectedMove: { ...consumedEnemyMove },
        lastPlayerDamage: playerAttack.damage,
        lastEnemyDamage: enemyAttack.damage,
        lastPlayerRecoil: playerRecoil,
        lastEnemyRecoil: enemyRecoil,
        battleLog,
        turnNumber: previous.turnNumber + 1,
        battleEnded: winner !== null,
        winner,
      };
    });
  }, []);

  const resetBattle = useCallback(() => {
    setState(createInitialState(normalizedSetup));
  }, [playerMoves, enemyMoves, playerType, enemyType]);

  return {
    state,
    selectMove,
    resetBattle,
    availableMoves: getUsableBattleMoves(state.playerMoves, state.playerEnergy),
    playerType,
    enemyType,
  };
}
