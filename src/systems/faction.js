import { RELATION_VALUES } from "../config.js";

const pairKey = (a, b) => [a, b].sort().join("|");

export const relationBetween = (relations, a, b) => {
    if (!a || !b || a === b) return RELATION_VALUES.neutral;
    return relations.pairs[pairKey(a, b)] ?? relations.default;
};

export const isHostile = (relations, a, b) =>
    relationBetween(relations, a, b) === RELATION_VALUES.hostile;
