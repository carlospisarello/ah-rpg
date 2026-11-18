# AH-RPG Dice

An Owlbear Rodeo extension for managing AH-RPG characters, dice, assignments,
groups, and structured scenes.

## Development

This repository uses Node.js 26.

```sh
nvm use
npm install
npm run dev
```

## Validation

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

## Group editing

Group creation and settings use React Hook Form for validation. Names are
required, trimmed before saving, and limited to 20 characters. Existing names
over the limit must be shortened before group settings can be saved.

See [REFACTORING.md](./REFACTORING.md) for the React and Owlbear architectural
boundaries and behavior-preservation invariants.
