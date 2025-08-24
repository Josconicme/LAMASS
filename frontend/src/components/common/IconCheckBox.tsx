// frontend/src/components/common/IconCheckBox.tsx
import React from "react";
import { Form } from "react-bootstrap";
import { IconType } from "react-icons";

export interface IconCheckBoxProps {
  id?: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  icon?: IconType; // Optional icon (from react-icons or custom)
  className?: string;
}

/**
 * IconCheckBox - A checkbox with an optional icon and label.
 * Used to replicate WPF-style checkboxes with images.
 */
const IconCheckBox: React.FC<IconCheckBoxProps> = ({
  id,
  label,
  checked,
  onChange,
  disabled = false,
  icon: Icon,
  className = "",
}) => {
  return (
    <Form.Check
      type="checkbox"
      id={id || `checkbox-${label.replace(/\s+/g, "-").toLowerCase()}`}
      className={`d-flex align-items-center ${className}`}
    >
      <Form.Check.Input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="me-2"
      />
      {Icon && <Icon className="me-2 text-primary" size={18} />}
      <Form.Check.Label className="mb-0">{label}</Form.Check.Label>
    </Form.Check>
  );
};

export default IconCheckBox;
