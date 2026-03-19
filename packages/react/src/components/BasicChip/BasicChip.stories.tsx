import type { Meta, StoryObj } from "@storybook/react";
import { BasicChip } from "./BasicChip";

const FolderIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M2 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
  </svg>
);

const meta = {
  title: "Components/BasicChip",
  component: BasicChip,
  tags: ["autodocs"],
  args: {
    chipLabel: "Chip Label",
    chipStyle: "Outlined",
    showIcon: false,
  },
  argTypes: {
    chipStyle: {
      control: "select",
      options: ["Outlined", "Filled"],
      description: "Visual style variant of the chip",
    },
    chipLabel: {
      control: "text",
      description: "Text label displayed in the chip",
    },
    showIcon: {
      control: "boolean",
      description: "Whether to show the leading icon",
    },
  },
} satisfies Meta<typeof BasicChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outlined: Story = {
  args: {
    chipStyle: "Outlined",
    chipLabel: "Outlined Chip",
  },
};

export const Filled: Story = {
  args: {
    chipStyle: "Filled",
    chipLabel: "Filled Chip",
  },
};

export const WithIcon: Story = {
  args: {
    chipLabel: "With Icon",
    showIcon: true,
    icon: <FolderIcon />,
  },
};

export const FilledWithIcon: Story = {
  args: {
    chipStyle: "Filled",
    chipLabel: "Active",
    showIcon: true,
    icon: <FolderIcon />,
  },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
      <BasicChip chipStyle="Outlined" chipLabel="Outlined" />
      <BasicChip chipStyle="Filled" chipLabel="Filled" />
      <BasicChip
        chipStyle="Outlined"
        chipLabel="With Icon"
        showIcon
        icon={<FolderIcon />}
      />
      <BasicChip
        chipStyle="Filled"
        chipLabel="Filled + Icon"
        showIcon
        icon={<FolderIcon />}
      />
    </div>
  ),
};
