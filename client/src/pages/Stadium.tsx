import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Flame, Shield, Swords, Trophy, Users } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

interface RankedPlayer {
  id: string;
  name: string;
  rating: number;
  wins: number;
  losses: number;
  streak: number;
}

interface BattleHistoryItem {
  id: string;
  opponent: string;
  result: "win" | "loss";
  ratingDelta: number;
  mode: "ranked" | "casual";
  at: string;
}

const LEADERBOARD: RankedPlayer[] = [
  { id: "p1", name: "AquaZen", rating: 1842, wins: 48, losses: 12, streak: 6 },
  { id: "p2", name: "LavaBite", rating: 1760, wins: 42, losses: 18, streak: 2 },
  { id: "p3", name: "MossCore", rating: 1698, wins: 36, losses: 20, streak: 3 },
  { id: "p4", name: "VoltTail", rating: 1634, wins: 29, losses: 22, streak: 1 },
  {
    id: "p5",
    name: "ShadowGill",
    rating: 1580,
    wins: 31,
    losses: 27,
    streak: 4,
  },
];

const HISTORY: BattleHistoryItem[] = [
  {
    id: "h1",
    opponent: "LavaBite",
    result: "win",
    ratingDelta: 14,
    mode: "ranked",
    at: "2026-03-14 21:10",
  },
  {
    id: "h2",
    opponent: "AquaZen",
    result: "loss",
    ratingDelta: -8,
    mode: "ranked",
    at: "2026-03-14 20:43",
  },
  {
    id: "h3",
    opponent: "DevBot-07",
    result: "win",
    ratingDelta: 0,
    mode: "casual",
    at: "2026-03-14 19:55",
  },
];

function getRankName(rating: number): string {
  if (rating >= 1800) return "Master";
  if (rating >= 1600) return "Diamond";
  if (rating >= 1400) return "Gold";
  if (rating >= 1200) return "Silver";
  return "Bronze";
}

export default function Stadium() {
  const [, navigate] = useLocation();
  const [isQueueing, setIsQueueing] = useState(false);
  const [mode, setMode] = useState<"ranked" | "casual">("ranked");
  const [myRating, setMyRating] = useState(1520);
  const rankedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const myRank = useMemo(() => getRankName(myRating), [myRating]);

  const handleMatchmaking = () => {
    if (isQueueing) {
      if (rankedTimerRef.current) {
        clearTimeout(rankedTimerRef.current);
        rankedTimerRef.current = null;
      }
      setIsQueueing(false);
      return;
    }

    setIsQueueing(true);
    if (mode === "ranked") {
      rankedTimerRef.current = setTimeout(() => {
        setMyRating(r => Math.max(1000, r + (Math.random() > 0.5 ? 9 : -6)));
        setIsQueueing(false);
        rankedTimerRef.current = null;
      }, 1800);
    }
  };

  useEffect(() => {
    return () => {
      if (rankedTimerRef.current) {
        clearTimeout(rankedTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-black/80 text-white p-4 sm:p-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-neon-cyan hover:text-neon-pink transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-red-400 to-neon-pink bg-clip-text text-transparent">
              Stadium
            </h1>
            <p className="text-gray-400">
              Ranked matchmaking, ELO rating, battle history and leaderboard.
            </p>
          </div>
          <div className="rounded-lg border border-neon-cyan/30 bg-black/40 px-4 py-3">
            <p className="text-xs text-gray-400">CURRENT RATING</p>
            <p className="text-2xl font-bold text-neon-cyan">{myRating}</p>
            <p className="text-sm text-neon-pink">{myRank}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="rounded-lg border border-neon-cyan/20 bg-black/40 p-4 lg:col-span-2">
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                onClick={() => setMode("ranked")}
                className={`px-3 py-2 rounded text-sm ${mode === "ranked" ? "bg-neon-pink/30 border border-neon-pink" : "bg-black/50 border border-white/10"}`}
              >
                Ranked (ELO)
              </button>
              <button
                onClick={() => setMode("casual")}
                className={`px-3 py-2 rounded text-sm ${mode === "casual" ? "bg-neon-cyan/30 border border-neon-cyan" : "bg-black/50 border border-white/10"}`}
              >
                Casual
              </button>
            </div>

            <motion.button
              onClick={handleMatchmaking}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-lg p-4 bg-gradient-to-r from-red-500/30 to-neon-pink/30 border border-red-300/30"
            >
              <div className="flex items-center justify-center gap-2 text-lg font-bold">
                <Swords className="w-5 h-5" />
                {isQueueing
                  ? "Searching opponent..."
                  : `Start ${mode === "ranked" ? "Ranked" : "Casual"} Match`}
              </div>
              <p className="text-xs text-gray-300 mt-1">
                Estimated wait: 10-25s
              </p>
            </motion.button>
          </div>

          <div className="rounded-lg border border-neon-pink/20 bg-black/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-neon-pink font-semibold">
              <Flame className="w-4 h-4" /> Queue Health
            </div>
            <p className="text-sm text-gray-300">Players online: 248</p>
            <p className="text-sm text-gray-300">Avg queue: 14s</p>
            <p className="text-sm text-gray-300">Best region: BR South</p>
          </div>
        </div>

        <div className="rounded-lg border border-yellow-400/30 bg-yellow-500/10 p-4 mb-6">
          <p className="text-sm text-yellow-200 font-semibold mb-1">
            Contract Conformance Status
          </p>
          <p className="text-xs text-yellow-100/80">
            Esta tela de Stadium ainda é demo/mock para matchmaking, rating e
            histórico. Os fluxos on-chain ativos hoje estão nos contratos
            AxolotlNFT, AttacksDex e AxolotlDex (veja a tela /contracts para os
            exemplos de integração).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-neon-cyan/20 bg-black/40 p-4">
            <h2 className="font-bold text-neon-cyan mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4" /> Battle History
            </h2>
            <div className="space-y-2">
              {HISTORY.map(item => (
                <div
                  key={item.id}
                  className="rounded border border-white/10 p-3 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">vs {item.opponent}</p>
                    <p className="text-xs text-gray-400">
                      {item.at} • {item.mode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={
                        item.result === "win"
                          ? "text-green-400"
                          : "text-red-400"
                      }
                    >
                      {item.result.toUpperCase()}
                    </p>
                    <p
                      className={
                        item.ratingDelta >= 0
                          ? "text-neon-cyan"
                          : "text-red-300"
                      }
                    >
                      {item.ratingDelta >= 0
                        ? `+${item.ratingDelta}`
                        : item.ratingDelta}{" "}
                      ELO
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-neon-pink/20 bg-black/40 p-4">
            <h2 className="font-bold text-neon-pink mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4" /> Leaderboard
            </h2>
            <div className="space-y-2">
              {LEADERBOARD.map((player, i) => (
                <div
                  key={player.id}
                  className="rounded border border-white/10 p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-black/60 border border-neon-cyan/40 flex items-center justify-center text-xs">
                      #{i + 1}
                    </div>
                    <div>
                      <p className="font-semibold flex items-center gap-2">
                        <Users className="w-3 h-3" /> {player.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {player.wins}W / {player.losses}L •{" "}
                        {getRankName(player.rating)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-neon-cyan">{player.rating}</p>
                    <p className="text-xs text-neon-pink">
                      {player.streak} streak
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
