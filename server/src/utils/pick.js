/** Copies only the listed keys, so clients cannot set fields such as _id or createdAt. */
export const pick = (source = {}, keys) =>
  Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]));
