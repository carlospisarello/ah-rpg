import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from "@mui/material";
import type { Character, GroupIcons, GroupNames } from "../types";
import {
  getGroup,
  updateCounterData,
  updateGroupIcons,
  updateGroupNames,
} from "../utils/metadata";
import { deleteGroup } from "../utils/deleteGroup";
import { getAllGroups, UNASSIGNED_GROUP } from "../domain/groups";
import type { CharacterGroupInfo } from "../domain/groups";
import { getGroupIconKey, getGroupName } from "../utils/groupPresentation";
import { GroupNameField } from "./GroupNameField";
import type { GroupNameForm } from "./GroupNameField";
import {
  GroupIconField,
  GroupMembersField,
} from "./GroupFormFields";

interface GroupSettingsDialogProps {
  group: CharacterGroupInfo;
  characters: Character[];
  groupNames: GroupNames;
  groupIcons: GroupIcons;
  customGroups: number[];
  deletedGroups: number[];
  onClose: () => void;
}

export function GroupSettingsDialog({
  group,
  characters,
  groupNames,
  groupIcons,
  customGroups,
  deletedGroups,
  onClose,
}: GroupSettingsDialogProps) {
  const initialName = getGroupName(group, groupNames);
  const initialMemberIds = characters
    .filter((character) => getGroup(character) === group.id)
    .map((character) => character.id);

  const initialIconKey = getGroupIconKey(group, groupIcons) ?? "";
  const [iconKey, setIconKey] = useState(initialIconKey);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<GroupNameForm>({
    defaultValues: { name: initialName },
    mode: "onChange",
  });
  const [memberIds, setMemberIds] = useState(initialMemberIds);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const name = useWatch({ control, name: "name" });
  const trimmedName = name.trim();
  const hasNameChange = trimmedName !== initialName;
  const hasIconChange = iconKey !== initialIconKey;
  const hasMembershipChange =
    memberIds.length !== initialMemberIds.length ||
    memberIds.some((id) => !initialMemberIds.includes(id));
  const canAccept =
    (hasNameChange || hasIconChange || hasMembershipChange) &&
    isValid;

  const handleAccept = async ({ name }: GroupNameForm) => {
    const addedIds = memberIds.filter((id) => !initialMemberIds.includes(id));
    const removedIds = initialMemberIds.filter((id) => !memberIds.includes(id));

    try {
      if (hasNameChange) {
        await updateGroupNames({ ...groupNames, [group.id]: name.trim() });
      }
      if (hasIconChange) {
        await updateGroupIcons({ ...groupIcons, [group.id]: iconKey });
      }
      await Promise.all([
        ...addedIds.map((id) => updateCounterData(id, { group: group.id })),
        ...removedIds.map((id) =>
          updateCounterData(id, { group: UNASSIGNED_GROUP.id }),
        ),
      ]);
      onClose();
    } catch (err) {
      console.error("Failed to save group settings:", err);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteGroup(group.id);
      onClose();
    } catch (err) {
      console.error("Failed to delete group:", err);
      setDeleteError("Failed to delete group. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Group settings</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <GroupNameField control={control} />
          <GroupIconField
            labelId="group-icon-label"
            value={iconKey}
            onChange={setIconKey}
          />
          <GroupMembersField
            labelId="group-characters-label"
            characters={characters}
            memberIds={memberIds}
            onChange={setMemberIds}
            getSecondaryLabel={(character) => {
              const currentGroup = getAllGroups(
                customGroups,
                deletedGroups,
              ).find((candidate) => candidate.id === getGroup(character));
              return currentGroup && currentGroup.id !== group.id
                ? getGroupName(currentGroup, groupNames)
                : undefined;
            }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button
          color="error"
          onClick={() => setConfirmDelete(true)}
          sx={{ mr: "auto" }}
        >
          Delete group
        </Button>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSubmit(handleAccept)}
          disabled={!canAccept}
        >
          Accept
        </Button>
      </DialogActions>
      <Dialog
        open={confirmDelete}
        onClose={() => {
          if (!deleting) setConfirmDelete(false);
        }}
        aria-labelledby="delete-group-title"
        aria-describedby="delete-group-description"
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="delete-group-title">Delete group</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-group-description">
            Delete this group? This action can not be undone.
          </DialogContentText>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={deleting} onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleting}
            onClick={handleDelete}
          >
            Accept
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
}
