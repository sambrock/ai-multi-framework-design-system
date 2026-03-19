import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createRef } from "react";
import { BasicChip } from "./BasicChip";

describe("BasicChip", () => {
  it("renders without crashing", () => {
    render(<BasicChip chipLabel="Test" />);
    expect(screen.getByText("Test")).toBeInTheDocument();
  });

  it("renders the chip label", () => {
    render(<BasicChip chipLabel="Hello World" />);
    expect(screen.getByText("Hello World")).toBeInTheDocument();
  });

  it("renders with Outlined variant styles", () => {
    const { container } = render(
      <BasicChip chipLabel="Outlined" chipStyle="Outlined" />
    );
    const chip = container.firstChild as HTMLElement;
    expect(chip.style.border).toContain("solid");
  });

  it("renders with Filled variant styles", () => {
    const { container } = render(
      <BasicChip chipLabel="Filled" chipStyle="Filled" />
    );
    const chip = container.firstChild as HTMLElement;
    expect(chip.style.border).toBe("none");
  });

  it("does not render icon when showIcon is false", () => {
    const icon = <svg data-testid="test-icon" />;
    render(<BasicChip chipLabel="No Icon" showIcon={false} icon={icon} />);
    expect(screen.queryByTestId("test-icon")).not.toBeInTheDocument();
  });

  it("renders icon when showIcon is true and icon is provided", () => {
    const icon = <svg data-testid="test-icon" />;
    render(<BasicChip chipLabel="With Icon" showIcon={true} icon={icon} />);
    expect(screen.getByTestId("test-icon")).toBeInTheDocument();
  });

  it("does not render icon slot when icon prop is not provided", () => {
    const { container } = render(
      <BasicChip chipLabel="No Icon Prop" showIcon={true} />
    );
    // Only the label span should be a child, no icon wrapper
    expect(container.querySelectorAll("span")).toHaveLength(1);
  });

  it("applies custom className", () => {
    const { container } = render(
      <BasicChip chipLabel="Classy" className="my-custom-class" />
    );
    expect(container.firstChild).toHaveClass("my-custom-class");
  });

  it("merges custom inline style with component styles", () => {
    const { container } = render(
      <BasicChip chipLabel="Styled" style={{ opacity: 0.5 }} />
    );
    const chip = container.firstChild as HTMLElement;
    expect(chip.style.opacity).toBe("0.5");
  });

  it("forwards ref to the root div element", () => {
    const ref = createRef<HTMLDivElement>();
    render(<BasicChip chipLabel="Ref Test" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("passes through additional HTML attributes", () => {
    render(<BasicChip chipLabel="Attr Test" data-testid="chip-element" />);
    expect(screen.getByTestId("chip-element")).toBeInTheDocument();
  });

  it("renders as a div element", () => {
    const { container } = render(<BasicChip chipLabel="Div Test" />);
    expect(container.firstChild?.nodeName).toBe("DIV");
  });

  it("uses default chipLabel when none provided", () => {
    render(<BasicChip />);
    expect(screen.getByText("Chip Label")).toBeInTheDocument();
  });
});
