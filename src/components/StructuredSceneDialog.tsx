import { useState } from "react";
import {
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  Stack,
  Typography,
} from "@mui/material";
import type { Character, GroupIcons, GroupNames } from "../types";
import { getGroup, isCharacterVisible } from "../utils/metadata";
import { getCharacterGroups } from "../domain/groups";
import { getGroupIcon, getGroupName } from "../utils/groupPresentation";

interface StructuredSceneDialogProps {
  characters: Character[];
  groupNames: GroupNames;
  groupIcons: GroupIcons;
  customGroups: number[];
  deletedGroups: number[];
  onAccept: (selectedIds: number[]) => void;
  onCancel: () => void;
}

const ordinal = (position: number) => {
  const remainder = position % 100;
  if (remainder >= 11 && remainder <= 13) return `${position}th`;
  if (position % 10 === 1) return `${position}st`;
  if (position % 10 === 2) return `${position}nd`;
  if (position % 10 === 3) return `${position}rd`;
  return `${position}th`;
};

export function StructuredSceneDialog({
  characters,
  groupNames,
  groupIcons,
  customGroups,
  deletedGroups,
  onAccept,
  onCancel,
}: StructuredSceneDialogProps) {
  const groups = getCharacterGroups(customGroups, deletedGroups);
  const [selected, setSelected] = useState<number[]>([]);

  const toggle = (id: number) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  const selectedGroups = selected.flatMap((id) => {
    const group = groups.find((candidate) => candidate.id === id);
    return group ? [group] : [];
  });

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="xs">
      <DialogTitle>Start structured scene</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Select groups in the order they should take their turns.
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
          <Button
            size="small"
            onClick={() => setSelected(groups.map((g) => g.id))}
          >
            Select all
          </Button>
          <Button size="small" onClick={() => setSelected([])}>
            Deselect all
          </Button>
        </Stack>
        <FormGroup>
          {groups.map((group) => {
            const { id } = group;
            const Icon = getGroupIcon(group, groupIcons);
            const groupCharacters = characters.filter(
              (character) => getGroup(character) === id,
            );
            const hiddenCount = groupCharacters.filter(
              (character) => !isCharacterVisible(character),
            ).length;
            const selectionIndex = selected.indexOf(id);
            return (
              <FormControlLabel
                key={id}
                control={
                  <Checkbox
                    checked={selected.includes(id)}
                    onChange={() => toggle(id)}
                  />
                }
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    {selectionIndex >= 0 && (
                      <Chip
                        size="small"
                        color="primary"
                        label={ordinal(selectionIndex + 1)}
                        aria-label={`${ordinal(selectionIndex + 1)} turn`}
                      />
                    )}
                    {Icon && <Icon />}
                    <Typography>
                      {getGroupName(group, groupNames)} (
                      {groupCharacters.length - hiddenCount}
                      {!!hiddenCount && `, ${hiddenCount} hidden`})
                    </Typography>
                  </Stack>
                }
              />
            );
          })}
        </FormGroup>
        {selectedGroups.length > 0 && (
          <Stack
            spacing={1}
            sx={{
              mt: 2,
              p: 1.5,
              border: 1,
              borderColor: "primary.main",
              borderRadius: 1,
            }}
            aria-label="Turn order preview"
          >
            <Typography variant="subtitle2">Turn order</Typography>
            {selectedGroups.map((group, index) => {
              const Icon = getGroupIcon(group, groupIcons);
              return (
                <Stack
                  key={group.id}
                  direction="row"
                  spacing={1}
                  alignItems="center"
                >
                  <Chip
                    size="small"
                    color="primary"
                    label={ordinal(index + 1)}
                  />
                  {Icon && <Icon />}
                  <Typography>{getGroupName(group, groupNames)}</Typography>
                </Stack>
              );
            })}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          variant="contained"
          disabled={selected.length === 0}
          onClick={() => onAccept(selected)}
        >
          Accept
        </Button>
      </DialogActions>
    </Dialog>
  );
}
