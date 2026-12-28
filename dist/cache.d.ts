/**
 * Gets a value from a cache, or creates and keeps it. The oldest value leaves a full cache, so keys
 * sent by users can not fill the memory.
 * @param cache Cache to look in.
 * @param key Key of the value.
 * @param create Creates the value when the cache does not have it.
 * @returns The value.
 */
export declare const getCached: <TValue extends object>(cache: Map<string, TValue>, key: string, create: () => TValue) => TValue;
