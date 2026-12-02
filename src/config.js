import defaults from "./data/defaults.json" with { type: "json" };
import kinds from "./data/kinds.json" with { type: "json" };
import relationValues from "./data/relations.json" with { type: "json" };
import factions from "./data/factions.json" with { type: "json" };
import aiStates from "./data/aiStates.json" with { type: "json" };
import indicatorTypes from "./data/indicatorTypes.json" with { type: "json" };
import tiles from "./data/tiles.json" with { type: "json" };

export const KINDS = kinds;
export const RELATION_VALUES = relationValues;
export const FACTIONS = factions;
export const AI_STATES = aiStates;
export const INDICATOR_TYPES = indicatorTypes;
export const TILES = tiles;

export const STATS = {
    damage: "damage",
    defense: "defense",
    maxHealth: "maxHealth",
    maxMana: "maxMana",
    healthRegen: "healthRegen",
    manaRegen: "manaRegen",
    moveSpeed: "moveSpeed",
    attackSpeed: "attackSpeed",
};

export const TINTS = {
    damage: "damage",
    heal: "heal",
};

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
