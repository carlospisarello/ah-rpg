import { Box, CircularProgress, Alert, Container } from "@mui/material";
import { CharacterList } from "./components/CharacterList";
import { useReassignOrphanedCharacters } from "./hooks/useReassignOrphanedCharacters";
import { useAssignDefaultGroups } from "./hooks/useAssignDefaultGroups";
import { useGameState } from "./hooks/useGameState";

function App() {
  const { state, error, gameState } = useGameState();

  useReassignOrphanedCharacters(gameState, state === "ready");
  useAssignDefaultGroups(gameState, state === "ready");

  if (state === "loading") {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (state === "error") {
    return (
      <Container sx={{ py: 4, minWidth: "500px" }}>
        <Alert severity="error">Error: {error}</Alert>
      </Container>
    );
  }

  return <CharacterList gameState={gameState} />;
}

export default App;
