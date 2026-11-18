export interface CharacterGroupInfo {
  id: number;
  defaultName: string;
  defaultIconKey?: string;
}

/** Reserved for characters that are no longer assigned to an active group. */
export const UNASSIGNED_GROUP_ID = 5;

export const CHARACTER_GROUPS: CharacterGroupInfo[] = [
  { id: 1, defaultName: "Investigators", defaultIconKey: "clue" },
  { id: 2, defaultName: "Enemies", defaultIconKey: "doom" },
];

export const UNASSIGNED_GROUP: CharacterGroupInfo = {
  id: UNASSIGNED_GROUP_ID,
  defaultName: "Unassigned",
};

/** The default groups plus the ones created by the GM, in id order. */
export function getCharacterGroups(
  customGroups: number[],
  deletedGroups: number[] = [],
): CharacterGroupInfo[] {
  return [
    ...CHARACTER_GROUPS.filter(
      (group) => !deletedGroups.includes(group.id),
    ),
    ...customGroups.map((id) => ({ id, defaultName: `Group ${id}` })),
  ];
}

export function getAllGroups(
  customGroups: number[],
  deletedGroups: number[] = [],
): CharacterGroupInfo[] {
  return [
    ...getCharacterGroups(customGroups, deletedGroups),
    UNASSIGNED_GROUP,
  ];
}

/** New groups receive monotonically increasing ids, including deleted ids. */
export function getNextGroupId(
  customGroups: number[],
  deletedGroups: number[] = [],
): number {
  return Math.max(UNASSIGNED_GROUP_ID, ...customGroups, ...deletedGroups) + 1;
}
