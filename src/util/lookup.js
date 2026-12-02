export const mustGet = (map, key, label = "key") => {
    if (!(key in map)) throw new Error(`unknown ${label}: ${key}`);
    return map[key];
};
