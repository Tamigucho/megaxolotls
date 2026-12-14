import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Move } from "@shared/types";
import { useBattleLogic } from "@/hooks/useBattleLogic";
import { MoveCardDetail } from "./MoveCardDetail";
import { DamagePopup, ImpactEffect, ParticleEffect } from "./ParticleEffect";
import { getTypeInfo } from "@/lib/elementalTypes18";
import type { ElementalType18 } from "@/lib/elementalTypes18";
import { useLIPRewards } from "@/hooks/useLIPRewards";

interface BattleArenaProps {
  availableMoves: Move[];
  enemyAvailableMoves?: Move[];
  playerType?: ElementalType18;
  enemyType?: ElementalType18;
  playerLevel?: number;
  enemyLevel?: number;
  onBattleEnd?: (winner: "player" | "enemy" | "draw" | null) => void;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  availableMoves,
  enemyAvailableMoves,
  playerType = "water",
  enemyType = "fire",
  playerLevel = 5,
  enemyLevel = 5,
  onBattleEnd,
}) => {
  const {
    state,
    selectMove,
    resetBattle,
    availableMoves: usablePlayerMoves,
  } = useBattleLogic({
    playerMoves: availableMoves,
    enemyMoves: enemyAvailableMoves ?? availableMoves,
    playerType,
    enemyType,
  });
  const {
    calculateReward,
    claimReward,
    getTimeUntilNextReward,
    totalRewardsEarned,
  } = useLIPRewards();
  const [rewardMessage, setRewardMessage] = useState<string | null>(null);
  const [selectedMoveDetail, setSelectedMoveDetail] = useState<Move | null>(
    null
  );
  const [particleBursts, setParticleBursts] = useState<
    Array<{ id: string; x: number; y: number; type: ElementalType18 }>
  >([]);
  const [impactEffects, setImpactEffects] = useState<Array<{ id: string; x: number; y: number }>>([]);
  const [damagePopups, setDamagePopups] = useState<
    Array<{
      id: string;
      x: number;
      y: number;
      damage: number;
      color: string;
      isCritical: boolean;
    }>
  >([]);
  const previousStateRef = useRef(state);
  const battleEndReportedRef = useRef(false);
  const arenaRef = useRef<HTMLDivElement>(null);
  const playerTypeInfo = getTypeInfo(playerType);
  const enemyTypeInfo = getTypeInfo(enemyType);

  const toParticleType = (move?: Move | null): ElementalType18 =>
    move?.elementalType ?? "normal";

  const getArenaPoint = (xRatio: number, yRatio: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) {
      return { x: window.innerWidth * xRatio, y: window.innerHeight * yRatio };
    }
    return {
      x: rect.left + rect.width * xRatio,
      y: rect.top + rect.height * yRatio,
    };
  };

  useEffect(() => {
    if (
      state.turnNumber !== previousStateRef.current.turnNumber &&
      state.selectedMove
    ) {
      const playerDamage = state.lastPlayerDamage;
      const enemyDamage = state.lastEnemyDamage;
      const turnId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      if (playerDamage > 0) {
        const playerType = toParticleType(state.selectedMove);
        const playerPoint = getArenaPoint(0.74, 0.38);
        setParticleBursts(prev => [
          ...prev,
          {
            id: `${turnId}-player`,
            x: playerPoint.x,
            y: playerPoint.y,
            type: playerType,
          },
        ]);
        setDamagePopups(prev => [
          ...prev,
          {
            id: `${turnId}-player`,
            x: playerPoint.x - 24,
            y: playerPoint.y - 48,
            damage: playerDamage,
            color: getTypeInfo(playerType).hex,
            isCritical: false,
          },
        ]);
        setImpactEffects(prev => [...prev, { id: `${turnId}-player-impact`, x: playerPoint.x, y: playerPoint.y }]);
      }

      if (enemyDamage > 0) {
        const enemyType = toParticleType(state.enemySelectedMove);
        const enemyPoint = getArenaPoint(0.26, 0.38);
        setParticleBursts(prev => [
          ...prev,
          {
            id: `${turnId}-enemy`,
            x: enemyPoint.x,
            y: enemyPoint.y,
            type: enemyType,
          },
        ]);
        setDamagePopups(prev => [
          ...prev,
          {
            id: `${turnId}-enemy`,
            x: enemyPoint.x - 24,
            y: enemyPoint.y - 48,
            damage: enemyDamage,
            color: getTypeInfo(enemyType).hex,
            isCritical: false,
          },
        ]);
        setImpactEffects(prev => [...prev, { id: `${turnId}-enemy-impact`, x: enemyPoint.x, y: enemyPoint.y }]);
      }
    }

    previousStateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!state.battleEnded) {
      battleEndReportedRef.current = false;
      setRewardMessage(null);
      return;
    }
    if (battleEndReportedRef.current) return;

    battleEndReportedRef.current = true;
    onBattleEnd?.(state.winner ?? "draw");

    if (state.winner === "player") {
      const reward = calculateReward(playerLevel, enemyLevel, true);
      if (claimReward(reward)) {
        setRewardMessage(`You earned ${reward.amount} demo LIP points!`);
      } else {
        setRewardMessage(reward.reason ?? "The eligible demo reward could not be saved in this browser.");
      }
    } else {
      setRewardMessage("No demo LIP points are granted for this result.");
    }
  }, [state.battleEnded, state.winner, onBattleEnd, playerLevel, enemyLevel, calculateReward, claimReward]);

  const handleMoveClick = (move: Move) => {
    if (!state.battleEnded) selectMove(move);
  };

  const handleReset = () => {
    setParticleBursts([]);
    setDamagePopups([]);
    setImpactEffects([]);
    setRewardMessage(null);
    resetBattle();
  };

  // Calculate bar widths
  const playerHPPercent = (state.playerHP / state.playerMaxHP) * 100;
  const enemyHPPercent = (state.enemyHP / state.enemyMaxHP) * 100;
  const playerEnergyPercent =
    (state.playerEnergy / state.playerMaxEnergy) * 100;
  const enemyEnergyPercent = (state.enemyEnergy / state.enemyMaxEnergy) * 100;

  return (
    <div className="w-full">
      {/* Battle Arena */}
      <div
        ref={arenaRef}
        className="relative mb-8 p-6 bg-black/40 border border-neon-cyan/30 rounded-lg backdrop-blur"
      >
        {particleBursts.map(burst => (
          <ParticleEffect
            key={burst.id}
            type={burst.type}
            x={burst.x}
            y={burst.y}
            onComplete={() =>
              setParticleBursts(prev =>
                prev.filter(item => item.id !== burst.id)
              )
            }
          />
        ))}

        {impactEffects.map(effect => (
          <ImpactEffect
            key={effect.id}
            x={effect.x}
            y={effect.y}
            type="hit"
            onComplete={() =>
              setImpactEffects(prev => prev.filter(item => item.id !== effect.id))
            }
          />
        ))}

        {damagePopups.map(popup => (
          <DamagePopup
            key={popup.id}
            damage={popup.damage}
            x={popup.x}
            y={popup.y}
            color={popup.color}
            isCritical={popup.isCritical}
            onComplete={() =>
              setDamagePopups(prev => prev.filter(item => item.id !== popup.id))
            }
          />
        ))}
        {/* Players Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
          {/* Player */}
          <div>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-neon-cyan font-bold text-lg">
                  Your Axolotl
                </h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${playerTypeInfo.bgColor} ${playerTypeInfo.color}`}>
                  {playerTypeInfo.emoji} {playerTypeInfo.name}
                </span>
              </div>
              <p className="text-gray-400 text-sm">Axolol (Level {playerLevel})</p>
              {/* Player Axolotl Image */}
              <div className="mt-3 rounded overflow-hidden border border-neon-cyan/30 h-40 bg-black/60">
                <img
                  src="https://bi.fbcd.co/posts/axolotl-drawing-final-result-63bdad49f098a088673675.jpg"
                  alt="Your Axolotl"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* HP Bar */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-400">HP</span>
                <span className="text-sm text-neon-cyan font-bold">
                  {Math.ceil(state.playerHP)} / {state.playerMaxHP}
                </span>
              </div>
              <div className="w-full h-6 bg-gray-800 rounded border border-neon-cyan/30 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-green-500 to-neon-cyan"
                  initial={{ width: "100%" }}
                  animate={{ width: `${playerHPPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Energy Bar */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-400">Energy</span>
                <span className="text-sm text-neon-pink font-bold">
                  {state.playerEnergy} / {state.playerMaxEnergy}
                </span>
              </div>
              <div className="w-full h-4 bg-gray-800 rounded border border-neon-pink/30 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-500 to-neon-pink"
                  initial={{ width: "100%" }}
                  animate={{ width: `${playerEnergyPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </div>

          {/* Enemy */}
          <div>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-neon-pink font-bold text-lg">
                  Enemy Axolotl
                </h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${enemyTypeInfo.bgColor} ${enemyTypeInfo.color}`}>
                  {enemyTypeInfo.emoji} {enemyTypeInfo.name}
                </span>
              </div>
              <p className="text-gray-400 text-sm">Axolol (Level {enemyLevel})</p>
              {/* Enemy Axolotl Image */}
              <div className="mt-3 rounded overflow-hidden border border-neon-pink/30 h-40 bg-black/60">
                <img
                  src="https://www.emilydrawing.com/wp-content/uploads/2024/09/How-To-Draw-an-Axolotl-Steps-10.jpg"
                  alt="Enemy Axolotl"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* HP Bar */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-400">HP</span>
                <span className="text-sm text-neon-pink font-bold">
                  {Math.ceil(state.enemyHP)} / {state.enemyMaxHP}
                </span>
              </div>
              <div className="w-full h-6 bg-gray-800 rounded border border-neon-pink/30 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-red-500 to-neon-pink"
                  initial={{ width: "100%" }}
                  animate={{ width: `${enemyHPPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Energy Bar */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-400">Energy</span>
                <span className="text-sm text-neon-green font-bold">
                  {state.enemyEnergy} / {state.enemyMaxEnergy}
                </span>
              </div>
              <div className="w-full h-4 bg-gray-800 rounded border border-neon-green/30 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-500 to-neon-green"
                  initial={{ width: "100%" }}
                  animate={{ width: `${enemyEnergyPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Battle Log */}
        <div className="mb-6 p-4 bg-black/60 rounded border border-neon-cyan/20 h-32 overflow-y-auto">
          <div className="space-y-2">
            {state.battleLog.map((log, idx) => (
              <motion.p
                key={idx}
                className="text-sm text-gray-300"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                {log}
              </motion.p>
            ))}
          </div>
        </div>

        {/* Move Selection */}
        {!state.battleEnded && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {usablePlayerMoves.map((move) => {
              const moveTypeInfo = getTypeInfo(move.elementalType ?? "normal");
              return (
                <div key={move.id} className="relative">
                  <motion.button
                    onClick={() => handleMoveClick(move)}
                    disabled={state.playerEnergy < move.energyCost || move.currentPp <= 0}
                    className="w-full p-3 rounded border border-neon-cyan/30 bg-black/40 hover:border-neon-pink/50 hover:bg-black/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                  <div className="text-sm font-bold text-neon-cyan mb-1">
                    {move.name}
                  </div>
                    <div className="text-xs text-gray-300 mb-1">
                      {moveTypeInfo.emoji} {moveTypeInfo.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      DMG: {move.damage}
                    </div>
                    <div className="text-xs text-neon-pink">
                      Cost: {move.energyCost} energy
                    </div>
                    <div className="text-xs text-gray-400">
                      PP: {move.currentPp}/{move.pp}
                    </div>
                  </motion.button>
                  <button
                    onClick={() => setSelectedMoveDetail(move)}
                    className="absolute top-1 right-1 w-5 h-5 bg-neon-cyan/20 hover:bg-neon-cyan/40 rounded text-xs text-neon-cyan font-bold transition-all"
                  >
                    ?
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Move Detail Modal */}
        {selectedMoveDetail && (
          <MoveCardDetail
            move={selectedMoveDetail}
            onClose={() => setSelectedMoveDetail(null)}
          />
        )}

        {/* Battle End */}
        {state.battleEnded && (
          <motion.div
            className="text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h2
              className={`text-3xl font-bold mb-4 ${
                state.winner === "player"
                  ? "text-neon-green"
                  : state.winner === "enemy"
                    ? "text-neon-pink"
                    : "text-yellow-400"
              }`}
            >
              {state.winner === "player"
                ? "🎉 VICTORY!"
                : state.winner === "enemy"
                  ? "💀 DEFEAT!"
                  : "🤝 DRAW!"}
            </h2>
            {rewardMessage && (
              <div className="mb-4 text-sm text-gray-200">
                <p>{rewardMessage}</p>
                <p className="mt-1 text-xs text-gray-400">Demo points are stored only in this browser. They are not on-chain LIP tokens.</p>
                <p className="mt-1 text-xs text-gray-400">Local demo balance: {totalRewardsEarned} points.</p>
                <p className="mt-1 text-xs text-gray-400">
                  Next demo reward: {getTimeUntilNextReward() === 0
                    ? "available now"
                    : `${Math.ceil(getTimeUntilNextReward() / 60)} minutes`}
                </p>
              </div>
            )}
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-neon-cyan text-black font-bold rounded hover:bg-neon-green transition-all"
            >
              New Battle
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
