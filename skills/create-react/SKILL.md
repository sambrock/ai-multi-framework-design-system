---
name: create-react
description: Generates a React component from a figma/context JSON file. Use when the user says "create react component", "generate react from context", or runs "/create-react <filename.json>". Always use this skill when a .json context file from figma/context/ is the input and a React component is the desired output.
---

# Create React Component from Context

Generate a production-ready React component in `packages/react/` from a framework-agnostic context JSON file in `figma/context/`.

## Input

Context file path provided as: $ARGUMENTS

Examples:
- `/create-react BasicChip.json` → reads `figma/context/BasicChip.json`
- `/create-react button.json` → reads `figma/context/button.json`

## Steps

### 1. Read the Context File

Read `figma/context/{filename}`. Extract:
- `name` → PascalCase component name (e.g. `BasicChip`)
- `description`, `element`, `variants`, `props`, `slots`, `states`
- `tokens`, `styles`, `typography`, `variantStyles`
- `accessibility`

### 2. Plan the Component

Before writing any code, work out:

**Props interface** — combine `variants` (enum/boolean) + `props` (string/boolean/etc) + `slots` (as React node props) + always include `className?: string` and forward-ref-appropriate attributes (e.g. `React.HTMLAttributes<HTMLDivElement>` for divs, `React.ButtonHTMLAttributes<HTMLButtonElement>` for buttons).

**Variant mapping** — if the context has `variantStyles`, map each variant value's styles (background, border, etc.) into either:
- Tailwind utility classes where possible (standard colors, spacing, radius)
- CSS custom properties via `style` prop for any `var(--...)` tokens that aren't standard Tailwind tokens (e.g. design-system-specific tokens like `var(--surface/interactive-base-active)`)

**Style strategy** — CSS custom properties with slashes (e.g. `var(--surface\/interactive-base-active)`) cannot be Tailwind classes. Apply them as inline `style` attributes or CSS-in-JS. Prefer a `style` object merged with the element's style prop.

### 3. Create Component Files

Create all files under `packages/react/src/components/{ComponentName}/`:

---

#### `{ComponentName}.tsx`

Follow these rules precisely:
- Use `React.forwardRef` — every component that renders a DOM element must use it
- Use `cva` from `class-variance-authority` for variant class logic
- Accept and merge `className` using `cn()` from `../../lib/utils`
- Export a TypeScript `{ComponentName}Props` interface
- Add JSDoc with `@example` on the exported component
- Never hardcode colors — always use CSS custom properties
- For tokens with `var(--...)` values, apply them in a `style` object (not Tailwind)
- For slots (e.g. `icon`), accept them as optional React node props (e.g. `icon?: React.ReactNode`)
- Map `accessibility.role` to the element's `role` attribute (omit if it matches the element's native role)
- If `focusable: false`, add `tabIndex={-1}` unless it's a naturally non-focusable element (div, span)

**Structure pattern:**

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const {componentName}Variants = cva(
  // base classes (layout, typography that doesn't change with variants)
  "...",
  {
    variants: {
      // only include if context has variants
      style: {
        Outlined: "...",
        Filled: "...",
      },
    },
    defaultVariants: {
      style: "Outlined",
    },
  }
);

export interface {ComponentName}Props
  extends React.HTMLAttributes<HTMLDivElement>, // match the element
    VariantProps<typeof {componentName}Variants> {
  // additional props from context.props and context.slots
  chipLabel?: string;
  showIcon?: boolean;
  icon?: React.ReactNode;
}

/**
 * {description from context}
 *
 * @example
 * <{ComponentName} chipLabel="Example" style="Outlined" />
 */
export const {ComponentName} = React.forwardRef<HTMLDivElement, {ComponentName}Props>(
  ({ className, style: styleProp, chipLabel, showIcon, icon, variant, ...props }, ref) => {
    // Build inline styles for design-system tokens that aren't standard Tailwind
    const inlineStyle: React.CSSProperties = {
      // token values go here
      ...styleProp,
    };

    return (
      <div
        ref={ref}
        className={cn({componentName}Variants({ variant }), className)}
        style={inlineStyle}
        {...props}
      >
        {showIcon && icon && <span className="...">{icon}</span>}
        {chipLabel && <span>{chipLabel}</span>}
      </div>
    );
  }
);

{ComponentName}.displayName = "{ComponentName}";
```

Adapt this pattern to the actual component — don't follow it blindly if the context calls for something different. The goal is a correct, idiomatic implementation of the design spec.

---

#### `{ComponentName}.stories.tsx`

Use **CSF3 format** (Storybook 7+). Include:
- A default export with `component`, `title` (`Components/{ComponentName}`), and `tags: ['autodocs']`
- A `meta` const and `StoryObj<typeof meta>` type
- One story per variant value (e.g. `Outlined`, `Filled`)
- A `Default` story showing the default state
- A `WithIcon` story if the component has an icon slot
- Args that reflect all meaningful props from the context

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { {ComponentName} } from "./{ComponentName}";

const meta = {
  title: "Components/{ComponentName}",
  component: {ComponentName},
  tags: ["autodocs"],
  args: {
    // default args from context.props defaults
  },
} satisfies Meta<typeof {ComponentName}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outlined: Story = {
  args: { style: "Outlined" },
};

export const Filled: Story = {
  args: { style: "Filled" },
};
```

---

#### `{ComponentName}.test.tsx`

Use **Vitest + Testing Library**. Cover:
- Renders without crashing
- Renders with each variant
- Renders slots/children correctly (icon, label text)
- Applies custom `className`
- Forwards `ref` correctly
- Accessibility attributes (role, aria-*)

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createRef } from "react";
import { {ComponentName} } from "./{ComponentName}";

describe("{ComponentName}", () => {
  it("renders without crashing", () => {
    render(<{ComponentName} chipLabel="Test" />);
    expect(screen.getByText("Test")).toBeInTheDocument();
  });

  // ...more tests
});
```

---

#### `index.ts`

```ts
export { {ComponentName} } from "./{ComponentName}";
export type { {ComponentName}Props } from "./{ComponentName}";
```

---

### 4. Add Barrel Export

Append to `packages/react/src/index.ts`:

```ts
export * from './components/{ComponentName}';
```

Read the file first, then append — don't overwrite existing exports.

### 5. Confirm

Print a summary:
- Files created
- Props/variants implemented
- Any tokens that couldn't be mapped to CSS custom properties (flag for the user)
- Storybook stories created

## Rules

- Never hardcode hex color values — always use `var(--...)` CSS custom properties
- CSS custom properties with slashes (`var(--surface\/interactive-base-active)`) must be applied as inline `style` attributes, not Tailwind classes
- All components must use `React.forwardRef`
- All components must accept and merge `className` via `cn()`
- Use `cva` for any component with 2+ visual variants; skip it for single-state components
- Typography from `context.typography` (fontSize, lineHeight, fontWeight) should be applied as Tailwind classes where the values match the scale, or inline style otherwise
- Slots from `context.slots` become optional React node props (never string props)
- If `context.accessibility.focusable` is `false` and the element is a div/span, do NOT add `tabIndex`
- Write tests that verify behavior, not implementation details
