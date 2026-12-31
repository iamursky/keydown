import { describe, expect, it } from "vitest";

import { getZsaChars, getZsaLabel, isShift } from "./zsaLabels";

describe("getZsaLabel", () => {
  it.each([
    ["KC_CAPS", "caps"],
    ["KC_CAPSLOCK", "caps"],
    ["KC_F13", "F13"],
    ["KC_AUDIO_VOL_UP", "vol +"],
    ["KC_MAC_COPY", "copy"],
    ["KC_BSLASH", "\\"],
    ["DE_AE", "ä"],
    ["NRW_AE", "æ"],
    ["DE_Z", "z"],
    ["PT_OSX_UNDS", "_"],
    ["SE_BSLS_MAC", "\\"],
    ["DE_LSPO", "⇧ ("],
    ["RGB_TOG", "light"],
    ["KC_SOMETHING_NEW", "something new"],
    ["KC_NO", ""],
  ])("names %s", (code, label) => {
    expect(getZsaLabel({ code })).toBe(label);
  });

  it("names layers, one-shot keys and combinations", () => {
    expect(getZsaLabel({ code: "TO", layer: 2 })).toBe("L2");
    expect(getZsaLabel({ code: "OSM", modifier: "MOD_LSFT" })).toBe("shift");
    expect(
      getZsaLabel({ code: "KC_C", modifiers: { leftGui: true, leftAlt: false } }),
    ).toBe("⌘C");
    expect(getZsaLabel({ code: "KC_TAB", modifiers: { leftCtrl: true } })).toBe("⌃TAB");
  });
});

describe("getZsaChars", () => {
  it("knows what a key types", () => {
    expect(getZsaChars({ code: "KC_A" })).toEqual(["a", "A"]);
    expect(getZsaChars({ code: "KC_1", modifiers: { leftShift: true } })).toEqual(["!"]);
    expect(getZsaChars({ code: "KC_C", modifiers: { leftGui: true } })).toEqual([]);
    expect(getZsaChars({ code: "KC_HOME" })).toEqual([]);
  });
});

describe("isShift", () => {
  it("knows a one-shot Shift", () => {
    expect(isShift({ code: "OSM", modifier: "MOD_RSFT" })).toBe(true);
    expect(isShift({ code: "OSM", modifier: "MOD_LCTL" })).toBe(false);
  });
});
