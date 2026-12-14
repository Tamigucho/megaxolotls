/**
 * Particle Effect Component for Attack Animations
 */

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ElementalType18, getTypeInfo } from "@/lib/elementalTypes18";

interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface ParticleEffectProps {
  type: ElementalType18;
  x: number;
  y: number;
  count?: number;
  duration?: number;
  onComplete?: () => void;
}

export const ParticleEffect: React.FC<ParticleEffectProps> = ({
  type,
  x,
  y,
  count = 12,
  duration = 1000,
  onComplete,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const onCompleteRef = useRef(onComplete);
  const typeInfo = getTypeInfo(type);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // Generate particles
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const speed = 3 + Math.random() * 2;
      return {
        id: `particle-${i}`,
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
      };
    });
    setParticles(newParticles);

    // Cleanup timer
    const timer = setTimeout(() => {
      setParticles([]);
      onCompleteRef.current?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [type, x, y, count, duration]);

  const particleColor = typeInfo.hex;

  return (
    <div className="fixed pointer-events-none">
      {particles.map(particle => (
        <motion.div
          key={particle.id}
          className="absolute w-2 h-2 rounded-full"
          style={{
            backgroundColor: particleColor,
            left: particle.x,
            top: particle.y,
            boxShadow: `0 0 8px ${particleColor}`,
          }}
          animate={{
            x: particle.vx * 50,
            y: particle.vy * 50 + 50,
            opacity: 0,
            scale: 0,
          }}
          transition={{
            duration: duration / 1000,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
};

interface DamagePopupProps {
  damage: number;
  isCritical?: boolean;
  x: number;
  y: number;
  color?: string;
  onComplete?: () => void;
}

export const DamagePopup: React.FC<DamagePopupProps> = ({
  damage,
  isCritical = false,
  x,
  y,
  color,
  onComplete,
}) => {
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  useEffect(() => {
    const timer = setTimeout(() => onCompleteRef.current?.(), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      className={`fixed font-bold text-lg pointer-events-none ${
        isCritical ? "text-yellow-300" : ""
      }`}
      style={{
        left: x,
        top: y,
        color: isCritical ? undefined : (color ?? "#f87171"),
      }}
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 0, y: -60, scale: 1.5 }}
      transition={{ duration: 1.5, ease: "easeOut" }}
    >
      {isCritical && "⚡ "}
      {damage}
      {isCritical && " CRITICAL!"}
    </motion.div>
  );
};

interface ImpactEffectProps {
  x: number;
  y: number;
  type?: "hit" | "heal" | "critical";
  onComplete?: () => void;
}

export const ImpactEffect: React.FC<ImpactEffectProps> = ({
  x,
  y,
  type = "hit",
  onComplete,
}) => {
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  useEffect(() => {
    const timer = setTimeout(() => onCompleteRef.current?.(), 600);
    return () => clearTimeout(timer);
  }, []);

  const colors = {
    hit: "#ef4444",
    heal: "#22c55e",
    critical: "#fbbf24",
  };

  return (
    <motion.div
      className="fixed pointer-events-none rounded-full"
      style={{
        left: x,
        top: y,
        width: 40,
        height: 40,
        border: `3px solid ${colors[type]}`,
      }}
      initial={{ scale: 0, opacity: 1 }}
      animate={{ scale: 2, opacity: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    />
  );
};
