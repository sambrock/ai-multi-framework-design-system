# Hackday Component Library

## Architecture

Turborepo monorepo with a **context-driven** multi-framework component library.

```
figma/context/{ComponentName}.json   ← framework-agnostic design spec (from Figma)
packages/react/                      ← React components (generated from context)
packages/svelte/                     ← Svelte components (future)
packages/qt/                         ← Qt/QML components (future)
packages/blazor/                     ← Blazor components (future)
```

### Workflow

1. **`/create-context <figma-url>`** — Extracts design intent from Figma into `figma/context/{ComponentName}.json`
2. **`/create-react <ComponentName>`** — Reads the context file and generates a React component in `packages/react/`
3. **`/create-svelte <ComponentName>`** — Reads the context file and generates a Svelte component in `packages/svelte/`
4. **`/create-qt <ComponentName>`** — Reads the context file and generates a Qt/QML component in `packages/qt/`
5. **`/create-blazor <ComponentName>`** — Reads the context file and generates a Blazor component in `packages/blazor/`

Context files are the single source of truth. Framework packages are generated from them.

## Package Manager

Use `bun` (v1.3.10). Do not use npm, yarn, or pnpm.

## Commands

- `bun run format` - Format all files with Prettier
- `bun run storybook` - Start Storybook dev server (from packages/react)
- `bun run test` - Run tests

## Blueprint Format

Blueprints live in `blueprints/{ComponentName}.json`. They capture the design contract — variants, props, tokens, slots, states — without any framework-specific code.

```json
{
  "name": "Button",
  "description": "Primary action button",
  "figmaUrl": "https://figma.com/design/...",
  "element": "button",
  "variants": {
    "variant": {
      "type": "enum",
      "values": ["primary", "secondary", "ghost"],
      "default": "primary"
    },
    "size": {
      "type": "enum",
      "values": ["sm", "md", "lg"],
      "default": "md"
    }
  },
  "slots": ["icon", "default"],
  "states": ["hover", "active", "disabled", "focus-visible"],
  "tokens": {
    "primary": { "bg": "var(--color-primary)", "text": "var(--color-primary-foreground)" },
    "secondary": { "bg": "var(--color-secondary)", "text": "var(--color-secondary-foreground)" }
  },
  "styles": {
    "sm": { "height": "2rem", "paddingX": "0.75rem", "fontSize": "0.875rem" },
    "md": { "height": "2.5rem", "paddingX": "1rem", "fontSize": "1rem" },
    "lg": { "height": "3rem", "paddingX": "1.5rem", "fontSize": "1.125rem" }
  },
  "accessibility": {
    "role": "button",
    "focusable": true
  }
}
```

## React Component Conventions (`packages/react/`)

### File Structure

Every component lives in `packages/react/src/components/{ComponentName}/` with:
- `{ComponentName}.tsx` - Component implementation
- `{ComponentName}.stories.tsx` - Storybook stories (CSF3 format)
- `{ComponentName}.test.tsx` - Tests using Vitest + Testing Library
- `index.ts` - Re-export

### Component Rules

- IMPORTANT: All components must accept a `className` prop and merge it using `cn()`
- IMPORTANT: Use `React.forwardRef` for all components that render DOM elements
- IMPORTANT: Never hardcode colors — use CSS custom properties (design tokens)
- Use TypeScript interfaces for props (named `{ComponentName}Props`)
- Export both the component and its props type
- Add JSDoc comment with `@example` on every exported component

### Variant Definitions

Use `cva` (class-variance-authority) for component variants:

```tsx
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva("inline-flex items-center justify-center", {
  variants: {
    variant: {
      primary: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-secondary-foreground",
    },
    size: {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-base",
      lg: "h-12 px-6 text-lg",
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "md",
  },
});
```

### Accessible Primitives

Use **Base UI** (`@base-ui-components/react`) for interactive component behavior (dialogs, menus, popovers, etc.). Base UI provides unstyled, accessible primitives — style them with Tailwind.

### Barrel Exports

Every component must be re-exported from `packages/react/src/index.ts`:
```ts
export * from './components/{ComponentName}'
```

## Styling

- **Tailwind CSS v4** for utility classes
- Use `cn()` utility (from `packages/react/src/lib/utils.ts`) to merge class names
- Prefer Tailwind utility classes over custom CSS
- Design tokens are CSS custom properties defined in `packages/react/src/styles/globals.css`

## Figma MCP Integration

- Treat Figma MCP output (React + Tailwind) as design intent — adapt to project conventions
- Always fetch both `get_design_context` and `get_screenshot` before implementing
- Use localhost asset URLs from Figma MCP directly, do not replace with placeholders
- Map Figma colors to CSS custom properties, not raw hex values
- Map Figma spacing to Tailwind spacing scale
