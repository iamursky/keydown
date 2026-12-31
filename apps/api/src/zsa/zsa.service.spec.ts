import { afterEach, describe, expect, it, vi } from "vitest";

import { ZsaService } from "./zsa.service.js";

function answer(body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(body)),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("ZsaService", () => {
  it("returns the layers in order and only the fields we need", async () => {
    const key = {
      tap: { code: "KC_A", layer: null, color: "#fff", modifiers: null },
      hold: { code: "MO", layer: 1 },
      doubleTap: { code: "KC_TRANSPARENT", macro: { keys: ["KC_S"] } },
      glowColor: null,
      customLabel: null,
    };

    answer({
      data: {
        layout: {
          title: "Mine",
          geometry: "moonlander",
          revision: {
            layers: [
              { position: 1, title: "Symbols", keys: [] },
              { position: 0, title: "Base", keys: [key] },
            ],
          },
        },
      },
    });

    expect(await new ZsaService().getLayout("moonlander", "abc", "latest")).toEqual({
      title: "Mine",
      geometry: "moonlander",
      layers: [
        {
          title: "Base",
          keys: [
            {
              tap: { code: "KC_A", layer: null, modifiers: null },
              hold: { code: "MO", layer: 1 },
              /* What a macro types stays private. */
              doubleTap: { code: "KC_TRANSPARENT", macro: {} },
              customLabel: null,
            },
          ],
        },
        { title: "Symbols", keys: [] },
      ],
    });
  });

  it("tells an unknown layout from a broken answer", async () => {
    answer({ errors: [{ message: "NotFound" }], data: { layout: null } });
    await expect(new ZsaService().getLayout("moonlander", "abc", "latest")).rejects.toMatchObject({
      status: 404,
    });

    answer({ data: {} });
    await expect(new ZsaService().getLayout("moonlander", "abc", "latest")).rejects.toMatchObject({
      status: 503,
    });
  });
});
