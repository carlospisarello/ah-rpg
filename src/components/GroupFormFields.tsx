import {
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Stack,
} from "@mui/material";
import type { Character } from "../types";
import { GROUP_ICONS } from "../utils/groupPresentation";

interface GroupIconFieldProps {
  labelId: string;
  value: string;
  onChange: (value: string) => void;
}

export function GroupIconField({
  labelId,
  value,
  onChange,
}: GroupIconFieldProps) {
  return (
    <FormControl fullWidth>
      <InputLabel id={labelId}>Icon</InputLabel>
      <Select
        labelId={labelId}
        label="Icon"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {Object.entries(GROUP_ICONS).map(([key, { label, Icon }]) => (
          <MenuItem key={key} value={key}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Icon />
              <span>{label}</span>
            </Stack>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

interface GroupMembersFieldProps {
  labelId: string;
  characters: Character[];
  memberIds: string[];
  onChange: (memberIds: string[]) => void;
  getSecondaryLabel: (character: Character) => string | undefined;
}

export function GroupMembersField({
  labelId,
  characters,
  memberIds,
  onChange,
  getSecondaryLabel,
}: GroupMembersFieldProps) {
  return (
    <FormControl fullWidth>
      <InputLabel id={labelId}>Characters</InputLabel>
      <Select
        labelId={labelId}
        label="Characters"
        multiple
        value={memberIds}
        onChange={(event) => {
          const value = event.target.value;
          onChange(typeof value === "string" ? value.split(",") : value);
        }}
        renderValue={(selected) => `${selected.length} selected`}
      >
        {characters.map((character) => (
          <MenuItem key={character.id} value={character.id}>
            <Checkbox checked={memberIds.includes(character.id)} />
            <ListItemText
              primary={character.name}
              secondary={getSecondaryLabel(character)}
            />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
