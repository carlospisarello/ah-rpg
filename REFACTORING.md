# React and Owlbear refactoring guide

## Goal

This refactor improves readability, type safety, component boundaries, and
long-term scalability without changing the extension's visible behavior or
persisted Owlbear metadata format.

## Architecture

### Application lifecycle

`src/App.tsx` is a rendering shell. `useGameState` owns Owlbear readiness,
initial snapshots, scene subscriptions, and cleanup. This keeps SDK lifecycle
code away from React presentation code.

The hook's generation guard is intentional. A scene can become ready, stop,
and become ready again while an earlier SDK request is still pending. Only the
latest generation may commit state. Changes emitted during initial loading are
also retained and applied over the completed snapshot.

### Domain and presentation boundaries

Group ids, default groups, deletion history, and group id allocation live in
`src/domain/groups.ts`. React-independent scene transitions consume this
domain module instead of importing a component module.

Group labels and icon components live in `src/utils/groupPresentation.ts`.
This separates persisted domain data from MUI/SVG presentation and keeps the
`CharacterGroup` component compatible with React Fast Refresh.

### Character state

`useCharacterCounter` encapsulates counter loading, SDK writes, local
mirroring, and the visibility synchronization rule. A local counter update is
applied only after its Owlbear metadata write succeeds.

The group creation and settings dialogs share `GroupIconField`,
`GroupMembersField`, and `GroupNameField`. They retain the existing validation,
selection, and save semantics while avoiding duplicated form markup.

### Types and accessibility

Custom SVG icons accept MUI's `SvgIconProps` instead of `any`. Counter and
assignment controls expose stable accessible labels without changing their
click behavior or visual layout. The application root now reports a missing
HTML mount element explicitly instead of relying on a non-null assertion.

## Behavior and metadata invariants

- Metadata keys and their existing values are unchanged.
- Group ids are never reused, including ids belonging to deleted groups.
- Unassigned characters remain in the reserved unassigned group and belong to
  the GM.
- Only the GM client performs shared orphan-reassignment and default-group
  writes.
- Scene readiness transitions always clear obsolete item, party, and metadata
  subscriptions.
- A character hidden in Owlbear has its counter hidden using the existing
  `counterVisible` and `counterWasVisible` fields.
- Scene turn changes continue to refill only the groups required by the
  existing structured-scene rules.
- UI labels, dialog flow, validation limits, drag-and-drop ordering, and dice
  row sizes are unchanged.

## Validation

Use Node.js 26, as pinned in `.nvmrc`.

```sh
nvm use
npm run typecheck
npm run lint
npm test
npm run build
```

The regression suite covers Owlbear startup races and cleanup, character-name
layout, dice row behavior, group deletion, orphan assignment, and group-name
validation.
