import type { ComponentType } from "react";
import type { SvgIconProps } from "@mui/material";
import type { CharacterGroupInfo } from "../domain/groups";
import type { GroupIcons, GroupNames } from "../types";
import { ClueIcon } from "../components/icons/Clue";
import { DamageIcon } from "../components/icons/Damage";
import { DiceIcon } from "../components/icons/Dice";
import { DoomIcon } from "../components/icons/Doom";
import { GateIcon } from "../components/icons/Gate";
import { HorrorIcon } from "../components/icons/Horror";
import { InvisibleIcon } from "../components/icons/Invisible";
import { ReckoningIcon } from "../components/icons/Reckoning";
import { ResetIcon } from "../components/icons/Reset";
import { VisibleIcon } from "../components/icons/Visible";

export const GROUP_ICONS: Record<
  string,
  { label: string; Icon: ComponentType<SvgIconProps> }
> = {
  clue: { label: "Clue", Icon: ClueIcon },
  damage: { label: "Damage", Icon: DamageIcon },
  dice: { label: "Dice", Icon: DiceIcon },
  doom: { label: "Doom", Icon: DoomIcon },
  gate: { label: "Gate", Icon: GateIcon },
  horror: { label: "Horror", Icon: HorrorIcon },
  invisible: { label: "Invisible", Icon: InvisibleIcon },
  reckoning: { label: "Reckoning", Icon: ReckoningIcon },
  reset: { label: "Reset", Icon: ResetIcon },
  visible: { label: "Visible", Icon: VisibleIcon },
};

export function getGroupIconKey(
  group: CharacterGroupInfo,
  groupIcons: GroupIcons,
): string | undefined {
  const customIcon = groupIcons[group.id];
  return customIcon && GROUP_ICONS[customIcon]
    ? customIcon
    : group.defaultIconKey;
}

export function getGroupIcon(
  group: CharacterGroupInfo,
  groupIcons: GroupIcons,
): ComponentType<SvgIconProps> | undefined {
  const key = getGroupIconKey(group, groupIcons);
  return key ? GROUP_ICONS[key].Icon : undefined;
}

export function getGroupName(
  group: CharacterGroupInfo,
  groupNames: GroupNames,
): string {
  return groupNames[group.id]?.trim() || group.defaultName;
}
