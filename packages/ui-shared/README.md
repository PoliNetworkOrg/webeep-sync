# ui-shared

What the desktop and mobile apps have in common: for now, the draft [core interface](src/core.ts) and a mock of it. Hooks,
strings and design tokens will come here too. It can't import React DOM, React Native, Expo or Tauri, and CI checks that.

```ts
import { createMockCore } from "@webeep-sync/ui-shared";

const core = createMockCore({ latencyMs: 300, downloadMs: 3000 });
const courses = await core.courses();
core.setFailure("offline"); // refreshes and downloads fail until setFailure(null)
```

The mock has invented courses with files in every [state](../../docs/product/item-states.md), a folder with 2,000 files, an
empty course and a file that never downloads. Add what you need in [mock-data.ts](src/mock-data.ts).

To use it in a prototype, give the prototype a `package.json` with
`"dependencies": { "@webeep-sync/ui-shared": "workspace:*" }`, and run `pnpm install`. The package is plain TypeScript, with
no build step, so an Expo app also needs `"allowImportingTsExtensions": true` in the `compilerOptions` of its
`tsconfig.json`. Vite's templates already have it.

Before you push, `pnpm fix` formats the code and `mise run check` runs what CI runs.
