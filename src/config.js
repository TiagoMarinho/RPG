import defaults from "./data/defaults.json" with { type: "json" };
import kinds from "./data/kinds.json" with { type: "json" };
import relationValues from "./data/relations.json" with { type: "json" };
import factions from "./data/factions.json" with { type: "json" };

export const KINDS = kinds;
export const RELATION_VALUES = relationValues;
export const FACTIONS = factions;

export const {
    map,
    spawn,
    relations,
    indicators,
    character,
    enemy,
    attackSkill,
    inventory,
    leveling,
    colors,
    tints,
    camera,
} = defaults;
