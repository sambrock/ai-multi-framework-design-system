---
name: create-react
description: Generates a React component in packages/react/ from a figma/context/{ComponentName}.json file. Use when user says "create react component", "generate react from context", or runs /create-react <ComponentName>.
---

# Create React Component from Context

Generate a fully typed, accessible React component from a framework-agnostic context file.

## Input

Component name provided as: $ARGUMENTS

## Steps

### 1. Read the Context File

Read `figma/context/{ComponentName}.json`.

If it doesn't exist, tell the user to run `/create-context` first and stop.

### 2. Read Existing Infrastructure

Read these files before generating anything:
- `packages/react/src/styles/globals.css` — available design tokens
- `packages/react/src/index.ts` — current barrel exports
- `packages/react/src/lib/utils.ts` — confirm `cn()` is available

### 3. Determine Component Type

Based on the context's `element` and `accessibility.role`, decide whether to use:
- **Base UI primitive** (`@base-ui-components/react`) — for interactive components (dialog, menu, popover, select, checkbox, radio, switch, slider, tooltip)
- **Native HTML element** — for everything else (`button`, `a`, `input`, `div`, etc.)

### 4. Generate Component Files

Create `packages/react/src/components/{ComponentName}/` with four files:

---

#### `{ComponentName}.tsx`

Rules:
- IMPORTANT: Use `React.forwardRef` — wrap the component so refs are forwarded to the underlying DOM element
- IMPORTANT: Use `cva` from `class-variance-authority` for variant logic
- IMPORTANT: Accept a `className` prop and merge it last with `cn()`
- IMPORTANT: Never hardcode colors — use `var(--color-*)` CSS custom properties from the context tokens
- IMPORTANT: Export both the component and its props type
- Add a JSDoc comment with `@example` showing the most common usage
- Name the props interface `{ComponentName}Props`
- Extend from the native element's HTML attributes (e.g., `React.ButtonHTMLAttributes<HTMLButtonElement>`)
- Map context `variants` to `cva` variants; map context `styles` to Tailwind utility classes
- Map context `tokens` to Tailwind arbitrary values using the CSS variables (e.g., `bg-[var(--color-primary)]`)
- Implement all `states` from context as Tailwind state variants (`hover:`, `active:`, `disabled:`, `focus-visible:`)
- Add `aria-*` attributes from `accessibility.ariaAttributes` if present
- If `slots` includes `"icon"`, accept an `icon` prop of type `React.ReactNode`

Structure:
```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const {componentName}Variants = cva(
  // base classes
  "",
  {
    variants: { /* from context.variants */ },
    defaultVariants: { /* from context.variants[*].default */ },
  }
);

export interface {ComponentName}Props
  extends React.{Element}HTMLAttributes<HTML{Element}Element>,
    VariantProps<typeof {componentName}Variants> {
  // extra props from slots (e.g., icon?: React.ReactNode)
}

/**
 * {context.description}
 *
 * @example
 * <{ComponentName} variant="primary" size="md">Click me</{ComponentName}>
 */
export const {ComponentName} = React.forwardRef<
  HTML{Element}Element,
  {ComponentName}Props
>(({ className, variant, size, ...props }, ref) => {
  return (
    <{element}
      ref={ref}
      className={cn({componentName}Variants({ variant, size }), className)}
      {...props}
    />
  );
});

{ComponentName}.displayName = "{ComponentName}";
```

---

#### `{ComponentName}.stories.tsx`

- Use CSF3 format (`satisfies Meta<typeof {ComponentName}>`)
- Set `title` to `"Components/{ComponentName}"`
- Include a `Default` story showing the default variant
- Include one story per variant value from context
- Include a `AllSizes` story if the component has a `size` variant
- Include a `Disabled` story if `"disabled"` is in context `states`
- Use `args` for props; avoid inline JSX prop duplication

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { {ComponentName} } from "./{ComponentName}";

const meta = {
  title: "Components/{ComponentName}",
  component: {ComponentName},
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof {ComponentName}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: "{ComponentName}" },
};
// ... one story per variant
```

---

#### `{ComponentName}.test.tsx`

- Use Vitest + `@testing-library/react`
- Import `describe`, `it`, `expect` from `vitest`
- Import `render`, `screen` from `@testing-library/react`
- Test that the component renders without crashing
- Test that `className` prop is applied
- Test that `ref` forwarding works
- Test each variant renders the correct output (snapshot or accessible role assertion)
- Test disabled state if present in context states

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { {ComponentName} } from "./{ComponentName}";

describe("{ComponentName}", () => {
  it("renders without crashing", () => { ... });
  it("forwards ref", () => { ... });
  it("applies custom className", () => { ... });
  // variant tests
});
```

---

#### `index.ts`

```ts
export { {ComponentName} } from "./{ComponentName}";
export type { {ComponentName}Props } from "./{ComponentName}";
```

---

### 5. Update Barrel Export

Add to `packages/react/src/index.ts`:

```ts
export * from './components/{ComponentName}';
```

Append — do not remove existing exports.

### 6. Verify Token Coverage

Check that every `var(--color-*)` used in the component exists in `packages/react/src/styles/globals.css`.

If any are missing, list them and ask the user whether to add them before continuing.

### 7. Summary

Print:
- Files created (paths)
- Variants implemented
- Stories created
- Any tokens that need to be added to `globals.css`

## Rules

- IMPORTANT: Read the context file first — never invent props or variants not present in context
- IMPORTANT: `React.forwardRef` is required on every component
- IMPORTANT: `className` must always be accepted and merged last via `cn()`
- IMPORTANT: No hardcoded hex colors — always `var(--color-*)` tokens
- IMPORTANT: Export the props interface alongside the component
- Map Figma spacing values from context `styles` to the nearest Tailwind spacing scale value (e.g., `0.75rem` → `px-3`, `1rem` → `px-4`)
- Map Figma border-radius values to Tailwind arbitrary values using CSS variables (e.g., `var(--radius-md)` → `rounded-[var(--radius-md)]`)
- Use Base UI primitives for interactive components (dialog, menu, popover, select, etc.) — style them with Tailwind
- Do not add props, variants, or behavior not described in the context file
