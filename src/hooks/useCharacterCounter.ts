import { useCallback, useEffect, useState } from "react";
import type { Character, CounterData } from "../types";
import {
  getCounterData,
  updateCounterData,
  withUnassignedOwner,
} from "../utils/metadata";

/**
 * Keeps a character's Owlbear metadata and local counter snapshot in sync.
 * An update reaches the local state only after the SDK write has succeeded.
 */
export function useCharacterCounter(character: Character) {
  const [counterData, setCounterData] = useState<CounterData | null>(null);

  const applyUpdates = useCallback(
    async (updates: Partial<CounterData>) => {
      await updateCounterData(character.id, updates);
      setCounterData((previous) =>
        previous ? { ...previous, ...withUnassignedOwner(updates) } : previous,
      );
    },
    [character.id],
  );

  useEffect(() => {
    let active = true;
    void getCounterData(character).then((nextCounterData) => {
      if (active) setCounterData(nextCounterData);
    });
    return () => {
      active = false;
    };
  }, [character]);

  useEffect(() => {
    if (!counterData || character.visible || !counterData.visible) return;
    // Defer the SDK write until after the effect commit.
    void Promise.resolve().then(() =>
      applyUpdates({ visible: false, wasVisible: true }),
    );
  }, [character.visible, counterData, applyUpdates]);

  return { counterData, applyUpdates };
}
