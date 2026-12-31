import type { FC } from "react";

interface IShortcutsProps {
  onClose: () => unknown;
}

const SHORTCUTS: [string, string][] = [
  ["P", "Profile"],
  ["Enter", "Finish / Start session"],
  ["Esc", "Reset session"],
  ["Backspace", "Fix a typo"],
  ["Ctrl / ⌥ Backspace", "Erase a word"],
];

export const Shortcuts: FC<IShortcutsProps> = ({ onClose }) => (
  <dialog className="modal modal-open modal-middle">
    <div className="modal-box max-w-sm">
      <h3 className="mb-4 text-lg font-semibold">Keyboard Shortcuts</h3>
      <ul className="space-y-3">
        {SHORTCUTS.map(([key, label]) => (
          <li key={key} className="flex items-center justify-between">
            <span className="text-base-content/65">{label}</span>
            <kbd className="kbd kbd-sm">{key}</kbd>
          </li>
        ))}
      </ul>
    </div>
    <form method="dialog" className="modal-backdrop">
      <button onClick={onClose}>Close</button>
    </form>
  </dialog>
);
