/**
 * Browser-local demo reward ledger for battle victories.
 *
 * This hook does not mint or transfer LIP tokens. A real on-chain reward flow
 * must be backed by a deployed claim contract and server-side eligibility checks.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export interface BattleReward {
  amount: number;
  eligible: boolean;
  reason?: string;
  timestamp: Date;
}

interface StoredReward {
  amount: number;
  timestamp: string;
}

const STORAGE_KEY = "lipRewards";
const REQUIREMENTS = {
  minLevel: 5,
  cooldownMs: 60 * 60 * 1000,
  baseReward: 100,
};

function readRewards(): StoredReward[] {
  if (typeof window === "undefined") return [];

  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];

    return raw.filter((entry): entry is StoredReward => {
      if (typeof entry !== "object" || entry === null) return false;
      const candidate = entry as Partial<StoredReward>;
      return (
        typeof candidate.amount === "number" &&
        Number.isFinite(candidate.amount) &&
        candidate.amount > 0 &&
        typeof candidate.timestamp === "string" &&
        Number.isFinite(Date.parse(candidate.timestamp))
      );
    });
  } catch {
    return [];
  }
}

export function useLIPRewards() {
  const [lastRewardTime, setLastRewardTime] = useState(0);
  const [totalRewardsEarned, setTotalRewardsEarned] = useState(0);
  const lastClaimRef = useRef(0);

  const loadRewardsFromStorage = useCallback(() => {
    const rewards = readRewards();
    const lastTimestamp = rewards.reduce(
      (latest, reward) => Math.max(latest, Date.parse(reward.timestamp)),
      0
    );
    lastClaimRef.current = lastTimestamp;
    setLastRewardTime(lastTimestamp);
    setTotalRewardsEarned(
      rewards.reduce((total, reward) => total + reward.amount, 0)
    );
  }, []);

  useEffect(() => {
    loadRewardsFromStorage();
  }, [loadRewardsFromStorage]);

  const calculateReward = useCallback(
    (playerLevel: number, opponentLevel: number, isVictory: boolean): BattleReward => {
      const now = Date.now();
      if (!isVictory) {
        return {
          amount: 0,
          eligible: false,
          reason: "Only victories grant demo points.",
          timestamp: new Date(now),
        };
      }
      if (playerLevel < REQUIREMENTS.minLevel) {
        return {
          amount: 0,
          eligible: false,
          reason: `Minimum level ${REQUIREMENTS.minLevel} required.`,
          timestamp: new Date(now),
        };
      }

      const mostRecent = Math.max(lastRewardTime, lastClaimRef.current);
      const remaining = REQUIREMENTS.cooldownMs - (now - mostRecent);
      if (mostRecent > 0 && remaining > 0) {
        return {
          amount: 0,
          eligible: false,
          reason: `Cooldown active. Next demo reward in ${Math.ceil(remaining / 60000)}m.`,
          timestamp: new Date(now),
        };
      }

      const levelDifference = Math.max(0, opponentLevel - playerLevel);
      const amount = Math.floor(
        REQUIREMENTS.baseReward * (1 + levelDifference * 0.1)
      );
      return { amount, eligible: true, timestamp: new Date(now) };
    },
    [lastRewardTime]
  );

  const claimReward = useCallback((reward: BattleReward): boolean => {
    if (
      !reward.eligible ||
      !Number.isFinite(reward.amount) ||
      reward.amount <= 0
    ) {
      return false;
    }

    const now = Date.now();
    const stored = readRewards();
    const lastStoredTime = stored.reduce(
      (latest, item) => Math.max(latest, Date.parse(item.timestamp)),
      0
    );
    const mostRecent = Math.max(lastClaimRef.current, lastStoredTime);

    // Re-check the cooldown at claim time to avoid a stale calculated reward.
    if (mostRecent > 0 && now - mostRecent < REQUIREMENTS.cooldownMs) {
      return false;
    }

    if (typeof window === "undefined") return false;

    const amount = Math.floor(reward.amount);
    const nextRewards = [
      ...stored,
      { amount, timestamp: new Date(now).toISOString() },
    ];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRewards));
    } catch {
      return false;
    }

    lastClaimRef.current = now;
    setLastRewardTime(now);
    setTotalRewardsEarned((total) => total + amount);
    return true;
  }, []);

  const getTimeUntilNextReward = useCallback((): number => {
    const mostRecent = Math.max(lastRewardTime, lastClaimRef.current);
    return Math.ceil(
      Math.max(0, REQUIREMENTS.cooldownMs - (Date.now() - mostRecent)) / 1000
    );
  }, [lastRewardTime]);

  return {
    calculateReward,
    claimReward,
    getTimeUntilNextReward,
    loadRewardsFromStorage,
    totalRewardsEarned,
    lastRewardTime,
    requirements: REQUIREMENTS,
  };
}
