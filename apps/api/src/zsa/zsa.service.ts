import type { TZsaGeometry, TZsaLayout } from "@keydown/schemas";

import { ZsaLayoutSchema } from "@keydown/schemas";
import { Injectable } from "@nestjs/common";
import { z } from "zod";

import { ApiError } from "../common/api-error.js";

const ORYX_URL = "https://oryx.zsa.io/graphql";
const ORYX_TIMEOUT_MS = 10_000;

const LAYOUT_QUERY = `
  query ($geometry: String!, $layoutId: String!, $revisionId: String!) {
    layout(hashId: $layoutId, geometry: $geometry, revisionId: $revisionId) {
      title
      geometry
      revision { layers { position title keys } }
    }
  }
`;

const LayerSchema = ZsaLayoutSchema.shape.layers.element.extend({ position: z.number() });

const OryxResponseSchema = z.object({
  data: z.object({
    layout: ZsaLayoutSchema.pick({ title: true, geometry: true })
      .extend({ revision: z.object({ layers: z.array(LayerSchema) }) })
      .nullable(),
  }),
});

interface ILayoutVariables {
  /** Every keyboard has a layout with the id "default". */
  geometry: TZsaGeometry;
  layoutId: string;
  revisionId: string;
}

@Injectable()
export class ZsaService {
  async getLayout(
    geometry: TZsaGeometry,
    layoutId: string,
    revisionId: string,
  ): Promise<TZsaLayout> {
    const parsed = OryxResponseSchema.safeParse(
      await this.requestLayout({ geometry, layoutId, revisionId }),
    );

    if (!parsed.success) {
      throw new ApiError("service_unavailable", "Oryx sent an unexpected answer");
    }

    const { layout } = parsed.data.data;

    if (!layout) throw new ApiError("not_found", "Layout not found");

    const layers = layout.revision.layers
      .toSorted((a, b) => a.position - b.position)
      .map(({ title, keys }) => ({ title, keys }));

    return { title: layout.title, geometry: layout.geometry, layers };
  }

  private async requestLayout(variables: ILayoutVariables): Promise<unknown> {
    try {
      const response = await fetch(ORYX_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: LAYOUT_QUERY, variables }),
        signal: AbortSignal.timeout(ORYX_TIMEOUT_MS),
      });

      return await response.json();
    } catch {
      throw new ApiError("service_unavailable", "Oryx is not available");
    }
  }
}
