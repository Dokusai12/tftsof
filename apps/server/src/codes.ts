import { randomInt } from "node:crypto";

import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, roomCodeSchema, type RoomCode } from "@cinderwell/protocol";

export function normalizeRoomCode(raw: string): RoomCode | null {
  const parsed = roomCodeSchema.safeParse(raw.trim().toUpperCase());
  return parsed.success ? parsed.data : null;
}

export function createRoomCode(existing: ReadonlySet<string>): RoomCode {
  for (let attempt = 0; attempt < 64; attempt += 1) {
    let code = "";
    for (let index = 0; index < ROOM_CODE_LENGTH; index += 1) {
      const alphabetIndex = randomInt(ROOM_CODE_ALPHABET.length);
      const glyph = ROOM_CODE_ALPHABET[alphabetIndex];
      if (glyph === undefined) {
        throw new Error("Room code alphabet is empty.");
      }
      code += glyph;
    }
    if (!existing.has(code)) {
      return roomCodeSchema.parse(code);
    }
  }
  throw new Error("Unable to allocate a unique room code.");
}
