"use client";

import type { CSSProperties, FC, ReactNode } from "react";

import { useId, useRef } from "react";

export interface IDropdownItem {
  value: string;
  label: ReactNode;
}

interface IDropdownProps {
  trigger: ReactNode;
  triggerClassName?: string;
  items: IDropdownItem[];
  activeValue?: string;
  onSelect: (value: string) => void;
  className?: string;
}

export const Dropdown: FC<IDropdownProps> = ({
  trigger,
  triggerClassName,
  items,
  activeValue,
  onSelect,
  className,
}) => {
  const popoverId = useId();
  const popoverRef = useRef<HTMLUListElement>(null);
  const anchorName = `--anchor-${popoverId.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <>
      <button
        popoverTarget={popoverId}
        className={triggerClassName}
        style={{ anchorName } as CSSProperties}
      >
        {trigger}
      </button>
      <ul
        id={popoverId}
        ref={popoverRef}
        popover="auto"
        className={`dropdown menu bg-base-200 border-base-content/30 rounded-box border p-1 shadow-sm${className ? ` ${className}` : ""}`}
        style={{ positionAnchor: anchorName } as CSSProperties}
      >
        {items.map((item) => (
          <li key={item.value}>
            <button
              className={item.value === activeValue ? "menu-active" : ""}
              onClick={() => {
                onSelect(item.value);
                popoverRef.current?.hidePopover();
              }}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
};
