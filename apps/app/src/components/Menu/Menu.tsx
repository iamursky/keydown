import type { Icon } from "@tabler/icons-react";
import type { FC, ReactNode } from "react";

import { clsx } from "clsx";

export interface IMenuItem {
  id: string;
  icon: Icon;
  label: string;
  disabled?: boolean;
  color?: "default" | "warning" | "error";
}

type TMenuProps =
  | {
      items: IMenuItem[];
      checkedItems: string[];
      onChange: (item: IMenuItem, checked: boolean) => void;
    }
  | {
      items: IMenuItem[];
      onSelect: (item: IMenuItem) => void;
      renderControl?: (item: IMenuItem) => ReactNode;
    };

export const Menu: FC<TMenuProps> = (props) => {
  const isToggle = "checkedItems" in props;

  if (isToggle) {
    return (
      <ul className="menu w-full gap-1 p-0">
        {props.items.map((item) => {
          const isChecked = props.checkedItems.includes(item.id);

          return (
            <li key={item.id}>
              <label className="-mx-2 flex items-center justify-between px-2">
                <span
                  className={clsx("flex items-center gap-2.5", {
                    "cursor-not-allowed opacity-50": item.disabled,
                    "text-warning": item.color === "warning",
                    "text-error": item.color === "error",
                  })}
                >
                  <item.icon size={20} />
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  className="toggle toggle-sm toggle-accent"
                  checked={isChecked}
                  onChange={() => props.onChange(item, !isChecked)}
                />
              </label>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="menu w-full gap-1 p-0">
      {props.items.map((item) => (
        <li key={item.id}>
          <button
            className="-mx-2 flex items-center justify-between px-2"
            disabled={item.disabled}
            onClick={() => props.onSelect(item)}
          >
            <span
              className={clsx("flex items-center gap-2.5", {
                "text-warning": item.color === "warning",
                "text-error": item.color === "error",
              })}
            >
              <item.icon size={20} />
              {item.label}
            </span>
            {props.renderControl?.(item)}
          </button>
        </li>
      ))}
    </ul>
  );
};
