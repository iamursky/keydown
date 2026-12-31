"use client";

import type { FC } from "react";

import { useRef, useState } from "react";

import { useCustomText } from "@/hooks/useCustomText";
import { saveCustomText } from "@/utils/customText";

/** A button and a dialog to paste a text to practice with. */
export const CustomTextSettings: FC = () => {
  const { text } = useCustomText();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState("");

  const open = () => {
    setDraft(text);
    dialogRef.current?.showModal();
  };

  const save = () => {
    if (draft !== text) saveCustomText({ text: draft, position: 0 });
    dialogRef.current?.close();
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-outline btn-sm font-normal"
        onMouseDown={(e) => e.preventDefault()}
        onClick={open}
      >
        {text.trim() ? "Change the text" : "Add a text"}
      </button>

      <dialog
        ref={dialogRef}
        className="modal"
        aria-labelledby="custom-text-title"
        /* The page listens to all keys: here they are for the dialog. */
        onKeyDown={(e) => e.nativeEvent.stopPropagation()}
      >
        <div className="modal-box max-w-2xl">
          <h2 id="custom-text-title" className="mb-2 text-lg font-semibold">
            Your text
          </h2>
          <p className="text-base-content/65 mb-4 text-sm">
            Paste an article, notes or code. Line breaks stay, and you type them with
            Enter. The text is kept only in this browser. The words you mistype are saved
            with your results.
          </p>
          <textarea
            aria-labelledby="custom-text-title"
            value={draft}
            maxLength={MAX_LENGTH}
            onChange={(e) => setDraft(e.target.value)}
            className="textarea h-64 w-full"
          />
          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => dialogRef.current?.close()}
            >
              Cancel
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={save}>
              Save
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};

const MAX_LENGTH = 100_000;
