const MAX_CACHED_VALUES = 100;

/**
 * Gets a value from a cache, or creates and keeps it. The oldest value leaves a full cache, so keys
 * sent by users can not fill the memory.
 * @param cache Cache to look in.
 * @param key Key of the value.
 * @param create Creates the value when the cache does not have it.
 * @returns The value.
 */
export const getCached = <TValue extends object>(cache: Map<string, TValue>, key: string, create: () => TValue): TValue => {
    const cached = cache.get(key);

    if (cached !== undefined) {
        return cached;
    }

    const value = create();
    const oldestKey = cache.keys().next().value;

    if (cache.size >= MAX_CACHED_VALUES && oldestKey !== undefined) {
        cache.delete(oldestKey);
    }

    cache.set(key, value);

    return value;
};
