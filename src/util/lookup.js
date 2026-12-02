export const mustGet = (map, key, label = "key") => {
    if (!Object.hasOwn(map, key)) throw new Error(`unknown ${label}: ${key}`);
    return map[key];
};
