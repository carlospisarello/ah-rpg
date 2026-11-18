import { useEffect, useState } from "react";
import OBR, { isImage, type Item } from "@owlbear-rodeo/sdk";
import type { Character, GameState } from "../types";
import { getGroupIcons, getGroupNames, getScene } from "../utils/metadata";

export type PluginState = "loading" | "ready" | "error";

const INITIAL_GAME_STATE: GameState = {
  currentPlayer: null,
  players: [],
  characters: [],
  groupNames: {},
  groupIcons: {},
  scene: {
    active: false,
    round: 1,
    turnGroup: null,
    roundGroups: [],
    groupOrder: [],
    customGroups: [],
    deletedGroups: [],
  },
  isGM: false,
};

const toCharacters = (items: Item[]): Character[] =>
  items
    .filter((item) => item.layer === "CHARACTER")
    .map((item) => ({
      id: item.id,
      name: item.name,
      itemText: isImage(item) ? item.text.plainText : "",
      imageUrl: isImage(item) ? item.image.url : "",
      visible: item.visible,
      metadata: item.metadata,
    }));

async function loadGameState(): Promise<GameState> {
  const id = await OBR.player.getId();
  const name = await OBR.player.getName();
  const metadata = await OBR.player.getMetadata();
  const players = await OBR.party.getPlayers();
  const isGM = (await OBR.player.getRole()) === "GM";
  const characters = toCharacters(await OBR.scene.items.getItems());
  const sceneMetadata = await OBR.scene.getMetadata();

  return {
    currentPlayer: { id, name, metadata },
    players,
    characters,
    groupNames: getGroupNames(sceneMetadata),
    groupIcons: getGroupIcons(sceneMetadata),
    scene: getScene(sceneMetadata),
    isGM,
  };
}

/**
 * Owns all Owlbear subscriptions and returns a consistent scene snapshot.
 * Generation checks prevent an earlier scene load from overwriting a newer one.
 */
export function useGameState() {
  const [state, setState] = useState<PluginState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);

  useEffect(() => {
    let active = true;
    let generation = 0;
    let readyChanges = 0;
    let unsubscribeReady: (() => void) | undefined;
    let unsubscribeData: Array<() => void> = [];

    const clearDataSubscriptions = () => {
      unsubscribeData.forEach((unsubscribe) => unsubscribe());
      unsubscribeData = [];
    };

    const reportError = (err: unknown) => {
      console.error("Failed to initialize plugin:", err);
      setError(
        err instanceof Error ? err.message : "Failed to initialize plugin",
      );
      setState("error");
    };

    const handleSceneReady = (isSceneReady: boolean) => {
      const currentGeneration = ++generation;
      clearDataSubscriptions();
      setState("loading");
      if (!isSceneReady) return;

      let loaded = false;
      let latestCharacters: GameState["characters"] | undefined;
      let latestPlayers: GameState["players"] | undefined;
      let latestMetadata:
        | Awaited<ReturnType<typeof OBR.scene.getMetadata>>
        | undefined;

      const initialize = async () => {
        try {
          // Owlbear can emit changes while the initial snapshot is in flight.
          unsubscribeData.push(
            OBR.scene.items.onChange((items) => {
              if (!active || currentGeneration !== generation) return;
              const characters = toCharacters(items);
              latestCharacters = characters;
              if (loaded) {
                setGameState((previous) => ({ ...previous, characters }));
              }
            }),
          );
          unsubscribeData.push(
            OBR.party.onChange((players) => {
              if (!active || currentGeneration !== generation) return;
              latestPlayers = players;
              if (loaded) {
                setGameState((previous) => ({ ...previous, players }));
              }
            }),
          );
          unsubscribeData.push(
            OBR.scene.onMetadataChange((metadata) => {
              if (!active || currentGeneration !== generation) return;
              latestMetadata = metadata;
              if (loaded) {
                setGameState((previous) => ({
                  ...previous,
                  groupNames: getGroupNames(metadata),
                  groupIcons: getGroupIcons(metadata),
                  scene: getScene(metadata),
                }));
              }
            }),
          );

          const initialState = await loadGameState();
          if (!active || currentGeneration !== generation) return;
          loaded = true;
          setGameState({
            ...initialState,
            characters: latestCharacters ?? initialState.characters,
            players: latestPlayers ?? initialState.players,
            ...(latestMetadata && {
              groupNames: getGroupNames(latestMetadata),
              groupIcons: getGroupIcons(latestMetadata),
              scene: getScene(latestMetadata),
            }),
          });
          setState("ready");
        } catch (err) {
          if (!active || currentGeneration !== generation) return;
          clearDataSubscriptions();
          reportError(err);
        }
      };

      void initialize();
    };

    OBR.onReady(() => {
      if (!active) return;
      try {
        unsubscribeReady = OBR.scene.onReadyChange((isSceneReady) => {
          readyChanges++;
          handleSceneReady(isSceneReady);
        });
        const changesAtQuery = readyChanges;
        void OBR.scene.isReady().then(
          (isSceneReady) => {
            if (active && readyChanges === changesAtQuery) {
              handleSceneReady(isSceneReady);
            }
          },
          (err: unknown) => {
            if (active && readyChanges === changesAtQuery) reportError(err);
          },
        );
      } catch (err) {
        if (active) reportError(err);
      }
    });

    return () => {
      active = false;
      generation++;
      unsubscribeReady?.();
      clearDataSubscriptions();
    };
  }, []);

  return { state, error, gameState };
}
