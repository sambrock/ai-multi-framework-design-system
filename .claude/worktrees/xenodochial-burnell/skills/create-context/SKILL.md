---
name: create-context
description: Extracts a framework-agnostic design spec from a Figma URL into a context JSON file. Use when user says "extract context", "create context from Figma", or provides a Figma URL and wants a component spec.
metadata:
  mcp-server: figma
---

# Context: Extract Design Spec from Figma

Create a framework-agnostic component context JSON file from a Figma design URL.

## Input

Figma URL provided as: $ARGUMENTS

## Steps

### 1. Parse the Figma URL

Extract from the URL:
- **File key:** the segment after `/design/`
- **Node ID:** the value of the `node-id` query parameter

Example: `https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-15`
→ fileKey: `kL9xQn2VwM8pYrTb4ZcHjF`, nodeId: `42-15`

### 2. Fetch Design Context and Screenshot

Run both:
```
get_design_context(fileKey, nodeId)
get_screenshot(fileKey, nodeId)
```

If truncated, use `get_metadata` first, then fetch child nodes individually.

### 3. Determine Component Name

Derive from the Figma node name. Convert to PascalCase. If ambiguous, ask the user.

### 4. Extract the Component Context

Analyze the design context and screenshot to extract all of the following fields:

- **name**: PascalCase component name
- **description**: What the component does (from Figma context)
- **figmaUrl**: The original Figma URL
- **element**: The base HTML element (`button`, `div`, `input`, `a`, etc.)
- **variants**: All variant properties. Each variant has:
  - `type`: `"enum"` or `"boolean"`
  - `values`: Array of possible values (for enums)
  - `default`: The default value
- **slots**: Named content slots (e.g., `["icon", "default"]`). `"default"` is the primary children slot
- **states**: Interactive states (e.g., `["hover", "active", "disabled", "focus-visible"]`)
- **tokens**: Design token mappings keyed by variant value. Each entry maps semantic color roles to CSS custom properties. Include:
  - `bg`: Background color
  - `text`: Text/foreground color
  - `border`: Border color (if present)
  - `hoverBg`: Background on hover (if different)
  - `hoverText`: Text on hover (if different)
  - `hoverBorder`: Border on hover (if different)
  - `shadow`: Box shadow value (if present)
  - `ring`: Focus ring color (if present)
- **styles**: Sizing and spacing values keyed by size variant value. Include:
  - `height`: Component height
  - `paddingX`: Horizontal padding
  - `paddingY`: Vertical padding (if different from default)
  - `fontSize`: Font size
  - `fontWeight`: Font weight (if not default)
  - `lineHeight`: Line height (if specified)
  - `letterSpacing`: Letter spacing (if specified)
  - `borderRadius`: Border radius
  - `borderWidth`: Border width (if present)
  - `gap`: Gap between children (if present)
  - `iconSize`: Icon dimensions (if slots include icon)
- **accessibility**: Accessibility requirements:
  - `role`: ARIA role
  - `focusable`: Whether the element should be focusable
  - `ariaAttributes`: Any required ARIA attributes (e.g., `aria-expanded`, `aria-pressed`)
  - `keyboardInteraction`: Expected keyboard behavior (e.g., `"Enter and Space trigger action"`)

### 5. Write the Context File

Save to `figma/context/{ComponentName}.json`.

Output the JSON with the exact structure shown above. Only omit fields that genuinely don't apply to the component (e.g., a static `Card` won't have `states`). When in doubt, include the field.

Example output for a Button:

```json
{
  "name": "Button",
  "description": "Primary action button with multiple variants and sizes",
  "figmaUrl": "https://figma.com/design/abc123/DS?node-id=42-15",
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
    "primary": {
      "bg": "var(--color-primary)",
      "text": "var(--color-primary-foreground)",
      "hoverBg": "var(--color-primary-hover)"
    },
    "secondary": {
      "bg": "var(--color-secondary)",
      "text": "var(--color-secondary-foreground)",
      "border": "var(--color-border)"
    },
    "ghost": {
      "bg": "transparent",
      "text": "var(--color-foreground)",
      "hoverBg": "var(--color-secondary)"
    }
  },
  "styles": {
    "sm": { "height": "2rem", "paddingX": "0.75rem", "fontSize": "0.875rem", "borderRadius": "var(--radius-sm)", "gap": "0.25rem" },
    "md": { "height": "2.5rem", "paddingX": "1rem", "fontSize": "1rem", "borderRadius": "var(--radius-md)", "gap": "0.5rem" },
    "lg": { "height": "3rem", "paddingX": "1.5rem", "fontSize": "1.125rem", "borderRadius": "var(--radius-md)", "gap": "0.5rem" }
  },
  "accessibility": {
    "role": "button",
    "focusable": true,
    "keyboardInteraction": "Enter and Space trigger action"
  }
}
```

### 6. Check for Missing Tokens

If any Figma colors don't have matching CSS custom properties in `packages/react/src/styles/globals.css`, list them and ask the user whether to:
- Add them to `globals.css`
- Map them to existing tokens

### 7. Summary

Print the context file path and a summary of what was extracted (variants, slots, states, token count).

## Rules

- IMPORTANT: Never include framework-specific code in the context file — it must be framework-agnostic
- IMPORTANT: Always map colors to `var(--color-*)` tokens, never raw hex values
- IMPORTANT: Always fetch BOTH `get_design_context` AND `get_screenshot` before extracting
- If the Figma component has nested sub-components, create a separate context file for each
- Use the screenshot as the visual source of truth for spacing, sizing, and layout
