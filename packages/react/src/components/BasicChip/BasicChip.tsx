import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const basicChipVariants = cva(
  // base classes: layout, shape, spacing, typography (non-token values)
  "inline-flex items-center gap-1 px-2 py-1 text-xs whitespace-nowrap",
  {
    variants: {
      chipStyle: {
        Outlined: "",
        Filled: "",
      },
    },
    defaultVariants: {
      chipStyle: "Outlined",
    },
  }
);

export interface BasicChipProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "style"> {
  /** Visual style variant */
  chipStyle?: "Outlined" | "Filled";
  /** Text label displayed in the chip */
  chipLabel?: string;
  /** Whether to show the leading icon */
  showIcon?: boolean;
  /** Icon element rendered before the label */
  icon?: React.ReactNode;
  /** Inline style overrides (merged with component styles) */
  style?: React.CSSProperties;
}

const VARIANT_STYLES: Record<
  "Outlined" | "Filled",
  React.CSSProperties
> = {
  Outlined: {
    background: "var(--surface\\/interactive-base-default, #ffffff)",
    border: "1px solid var(--border\\/on-standard\\/surface-default, #ccc7c4)",
  },
  Filled: {
    background: "var(--surface\\/interactive-base-active, #e4e0de)",
    border: "none",
  },
};

const BASE_TYPOGRAPHY_STYLE: React.CSSProperties = {
  fontFamily: "var(--font\\/family\\/circular, 'CircularXX', sans-serif)",
  fontWeight: "var(--font\\/weight\\/regular, 400)" as React.CSSProperties["fontWeight"],
  lineHeight: 1.4,
  letterSpacing: 0,
  color: "var(--text\\/on-standard\\/primary, #2c2b2a)",
  borderRadius: "100px",
};

/**
 * Chip/tag component for labeling content, with an optional leading icon.
 * Label text color is driven by a design token. Not interactive by default —
 * if used as a filter or toggle, add `role="button"` and keyboard handling.
 *
 * @example
 * <BasicChip chipLabel="In Stock" chipStyle="Outlined" />
 *
 * @example
 * <BasicChip chipLabel="Active" chipStyle="Filled" showIcon icon={<FolderIcon />} />
 */
export const BasicChip = React.forwardRef<HTMLDivElement, BasicChipProps>(
  (
    {
      className,
      style,
      chipStyle = "Outlined",
      chipLabel = "Chip Label",
      showIcon = true,
      icon,
      ...props
    },
    ref
  ) => {
    const inlineStyle: React.CSSProperties = {
      ...BASE_TYPOGRAPHY_STYLE,
      ...VARIANT_STYLES[chipStyle],
      ...style,
    };

    return (
      <div
        ref={ref}
        className={cn(basicChipVariants({ chipStyle }), className)}
        style={inlineStyle}
        {...props}
      >
        {showIcon && icon && (
          <span
            className="flex-shrink-0"
            style={{ width: "14px", height: "14px" }}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {chipLabel && <span>{chipLabel}</span>}
      </div>
    );
  }
);

BasicChip.displayName = "BasicChip";
