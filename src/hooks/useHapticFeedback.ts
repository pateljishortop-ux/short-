import { useCallback, useEffect, useRef } from 'react';

export type HapticPattern = 'tap' | 'roll' | 'land' | 'six' | 'capture' | 'win';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 12,
  roll: [18, 28, 24],
  land: 16,
  six: [24, 34, 42],
  capture: [36, 28, 52],
  win: [35, 35, 35, 35, 85],
};

let globalHapticsEnabled = true;

export function isHapticSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function setGlobalHapticsEnabled(enabled: boolean): void {
  globalHapticsEnabled = enabled;
}

export function triggerHaptic(kind: HapticPattern = 'tap'): boolean {
  if (!globalHapticsEnabled || !isHapticSupported()) return false;
  try {
    return navigator.vibrate(PATTERNS[kind]);
  } catch {
    return false;
  }
}

export interface UseHapticFeedbackOptions {
  enabled: boolean;
  diceRolling?: boolean;
  diceText?: string;
  isHumanTurn?: boolean;
}

export function useHapticFeedback({
  enabled,
  diceRolling = false,
  diceText = '-',
  isHumanTurn = true,
}: UseHapticFeedbackOptions) {
  const prevRollingRef = useRef<boolean>(diceRolling);
  const lastManualRollAtRef = useRef<number>(0);

  useEffect(() => {
    setGlobalHapticsEnabled(enabled);
  }, [enabled]);

  const vibrate = useCallback(
    (kind: HapticPattern = 'tap') => {
      if (!enabled) return false;
      return triggerHaptic(kind);
    },
    [enabled],
  );

  const vibrateTap = useCallback(() => vibrate('tap'), [vibrate]);

  const vibrateDiceRoll = useCallback(() => {
    lastManualRollAtRef.current = Date.now();
    return vibrate('roll');
  }, [vibrate]);

  const vibrateDiceLand = useCallback(
    (value?: number) => vibrate(value === 6 ? 'six' : 'land'),
    [vibrate],
  );

  const vibrateCapture = useCallback(() => vibrate('capture'), [vibrate]);
  const vibrateWin = useCallback(() => vibrate('win'), [vibrate]);

  // Automatically trigger tactile vibration on dice roll start / land transitions
  useEffect(() => {
    const wasRolling = prevRollingRef.current;
    prevRollingRef.current = diceRolling;

    if (!enabled || !isHumanTurn) return;

    if (!wasRolling && diceRolling) {
      // Avoid double-buzzing if manual Roll button already vibrated within 180ms
      if (Date.now() - lastManualRollAtRef.current > 180) {
        triggerHaptic('roll');
      }
    } else if (wasRolling && !diceRolling) {
      const rolledNum = Number(diceText);
      if (rolledNum >= 1 && rolledNum <= 6) {
        triggerHaptic(rolledNum === 6 ? 'six' : 'land');
      }
    }
  }, [enabled, diceRolling, diceText, isHumanTurn]);

  return {
    supported: isHapticSupported(),
    enabled,
    vibrate,
    vibrateTap,
    vibrateDiceRoll,
    vibrateDiceLand,
    vibrateCapture,
    vibrateWin,
  };
}
