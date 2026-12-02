export const STAT_KEYS = [
    "damage",
    "defense",
    "maxHealth",
    "maxMana",
    "healthRegen",
    "manaRegen",
    "moveSpeed",
    "attackSpeed",
];

// multiplier-style stats need a neutral default, not zero
const STAT_DEFAULTS = { attackSpeed: 1 };

export const makeStats = (base = {}) => {
    const values = {};
    for (const key of STAT_KEYS)
        values[key] = base[key] ?? STAT_DEFAULTS[key] ?? 0;
    return { base: values, bonuses: {} };
};

export const resolveStat = (stats, key) => {
    let total = stats.base[key];
    for (const bonus of Object.values(stats.bonuses)) total += bonus[key] ?? 0;
    return total;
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
