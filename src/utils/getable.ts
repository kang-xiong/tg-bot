export type Getable<T, PARAMS extends any[]> =
  | T
  | ((...params: PARAMS) => T | null)

export const resolveGetable = <T, PARAMS extends any[]>(
  getable: Getable<T, PARAMS>,
  ...params: PARAMS
): T | null => {
  // @ts-ignore
  return typeof getable === "function" ? getable(...params) : getable
}
