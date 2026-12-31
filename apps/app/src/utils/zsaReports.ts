import { OryxIdSchema } from "@keydown/schemas";

import { ZSA_REPORT_SIZE } from "@/constants/zsa";

/* The messages are described in modules/oryx of github.com/zsa/qmk_modules. */
const COMMAND_GET_FIRMWARE = 0x00;
const COMMAND_PAIR = 0x01;

const EVENT_FIRMWARE = 0x00;
const EVENT_LAYER = 0x05;
const EVENT_KEY_DOWN = 0x06;
const EVENT_KEY_UP = 0x07;

const STOP_BYTE = 0xfe;

export type TZsaEvent =
  | { type: "firmware"; layoutId: string; revisionId: string }
  | { type: "layer"; layer: number }
  | { type: "keyDown" | "keyUp"; keyId: string };

/** The keyboard answers with its layout, then reports layers and keys. */
export const ZSA_HELLO_REPORTS = [
  makeReport(COMMAND_GET_FIRMWARE),
  makeReport(COMMAND_PAIR),
];

export function parseZsaReport(report: DataView): TZsaEvent | null {
  const bytes = new Uint8Array(report.buffer, report.byteOffset, report.byteLength);

  switch (bytes[0]) {
    case EVENT_FIRMWARE:
      return parseFirmware(bytes);
    case EVENT_LAYER:
      return { type: "layer", layer: bytes[1] };
    case EVENT_KEY_DOWN:
      return { type: "keyDown", keyId: getZsaKeyId(bytes[1], bytes[2]) };
    case EVENT_KEY_UP:
      return { type: "keyUp", keyId: getZsaKeyId(bytes[1], bytes[2]) };
    default:
      return null;
  }
}

export function getZsaKeyId(column: number, row: number): string {
  return `${column}-${row}`;
}

/* The firmware version is "layout/revision", the ids from Oryx. */
function parseFirmware(bytes: Uint8Array): TZsaEvent | null {
  const end = bytes.findIndex((byte, i) => i > 0 && (byte === STOP_BYTE || byte === 0));
  const version = String.fromCharCode(...bytes.slice(1, end === -1 ? undefined : end));
  const [layoutId, revisionId] = version.split("/");

  const isKnown =
    OryxIdSchema.safeParse(layoutId).success &&
    OryxIdSchema.safeParse(revisionId).success;

  return isKnown ? { type: "firmware", layoutId, revisionId } : null;
}

function makeReport(command: number): Uint8Array<ArrayBuffer> {
  const report = new Uint8Array(ZSA_REPORT_SIZE);

  report[0] = command;

  return report;
}
