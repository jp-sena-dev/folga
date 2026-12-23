/** crypto.randomUUID is missing over plain http, e.g. on a phone via LAN. */
export const createId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
