import { describe, expect, it } from "vitest";

import { parseZsaReport } from "./zsaReports";

function report(...bytes: number[]): DataView {
  const data = new Uint8Array(32);

  data.set(bytes);

  return new DataView(data.buffer);
}

function text(value: string): number[] {
  return Array.from(value, (char) => char.charCodeAt(0));
}

describe("parseZsaReport", () => {
  it("reads the layout from the firmware version", () => {
    expect(parseZsaReport(report(0, ...text("bKmXy/x9m4dK"), 0xfe))).toEqual({
      type: "firmware",
      layoutId: "bKmXy",
      revisionId: "x9m4dK",
    });
  });

  it("ignores a firmware that was not built in Oryx", () => {
    expect(parseZsaReport(report(0, ...text("0.0.1"), 0xfe))).toBeNull();
    expect(parseZsaReport(report(0, ...text("../users"), 0xfe))).toBeNull();
  });

  it("reads layers and keys", () => {
    expect(parseZsaReport(report(5, 2, 0xfe))).toEqual({ type: "layer", layer: 2 });
    expect(parseZsaReport(report(6, 4, 8, 0xfe))).toEqual({
      type: "keyDown",
      keyId: "4-8",
    });
    expect(parseZsaReport(report(7, 4, 8, 0xfe))).toEqual({
      type: "keyUp",
      keyId: "4-8",
    });
    expect(parseZsaReport(report(4, 0xfe))).toBeNull();
  });
});
