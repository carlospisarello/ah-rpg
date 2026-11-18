import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from "@mui/material";
import type { Character, GroupIcons, GroupNames, SceneState } from "../types";
import {
  getGroup,
  updateCounterData,
  updateGroupIcons,
  updateGroupNames,
  updateScene,
} from "../utils/metadata";
import { addGroupToScene } from "../utils/structuredScene";
import { getAllGroups } from "../domain/groups";
import { GROUP_ICONS, getGroupName } from "../utils/groupPresentation";
import { GroupNameField } from "./GroupNameField";
import type { GroupNameForm } from "./GroupNameField";
import {
  GroupIconField,
  GroupMembersField,
} from "./GroupFormFields";

interface CreateGroupDialogProps {
  characters: Character[];
  groupNames: GroupNames;
  groupIcons: GroupIcons;
  customGroups: number[];
  nextGroupId: number;
  scene: SceneState;
  onClose: () => void;
}

export function CreateGroupDialog({
  characters,
  groupNames,
  groupIcons,
  customGroups,
  nextGroupId,
  scene,
  onClose,
}: CreateGroupDialogProps) {
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<GroupNameForm>({
    defaultValues: { name: "" },
    mode: "onChange",
  });
  const [iconKey, setIconKey] = useState(Object.keys(GROUP_ICONS)[0]);
  const [memberIds, setMemberIds] = useState<string[]>([]);

  const allGroups = getAllGroups(customGroups, scene.deletedGroups);

  const handleAccept = async ({ name }: GroupNameForm) => {
    try {
      await updateGroupNames({ ...groupNames, [nextGroupId]: name.trim() });
      await updateGroupIcons({ ...groupIcons, [nextGroupId]: iconKey });
      await updateScene(addGroupToScene(scene, nextGroupId));
      await Promise.all(
        memberIds.map((id) => updateCounterData(id, { group: nextGroupId })),
      );
      onClose();
    } catch (err) {
      console.error("Failed to create the group:", err);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Create group</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <GroupNameField control={control} autoFocus />
          <GroupIconField
            labelId="new-group-icon-label"
            value={iconKey}
            onChange={setIconKey}
          />
          <GroupMembersField
            labelId="new-group-characters-label"
            characters={characters}
            memberIds={memberIds}
            onChange={setMemberIds}
            getSecondaryLabel={(character) => {
              const currentGroup = allGroups.find(
                (group) => group.id === getGroup(character),
              );
              return currentGroup
                ? getGroupName(currentGroup, groupNames)
                : undefined;
            }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSubmit(handleAccept)}
          disabled={!isValid}
        >
          Accept
        </Button>
      </DialogActions>
    </Dialog>
  );
}
