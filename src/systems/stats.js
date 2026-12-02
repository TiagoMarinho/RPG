export const STAT_KEYS = new Set([
    "damage",
    "defense",
    "maxHealth",
    "maxMana",
    "healthRegen",
    "manaRegen",
    "moveSpeed",
    "attackSpeed",
]);

// multiplier-style stats need a neutral default, not zero
const STAT_DEFAULTS = { attackSpeed: 1 };

export const makeStats = (base = {}) => {
    const values = {};
    for (const key of STAT_KEYS)
        values[key] = base[key] ?? STAT_DEFAULTS[key] ?? 0;
    return { base: values, bonuses: {} };
};

export const resolveStat = (stats, key) => {
    if (!STAT_KEYS.has(key)) throw new Error(`unknown stat: ${key}`);
    const bonuses = Object.values(stats.bonuses).reduce(
        (sum, bonus) => sum + (bonus[key] ?? 0),
        0,
    );
    return stats.base[key] + bonuses;
};

export const applyBonus = (stats, source, item) => ({
    ...stats,
    bonuses: {
        ...stats.bonuses,
        [source]: itemStats(item),
    },
});

export const clearBonus = (stats, source) => {
    const bonuses = { ...stats.bonuses };
    delete bonuses[source];
    return { ...stats, bonuses };
};

const itemStats = (item) => {
    const values = {};
    for (const key of STAT_KEYS) if (item[key] != null) values[key] = item[key];
    return values;
};
