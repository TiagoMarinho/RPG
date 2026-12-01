import { makeStats } from "../systems/stats.js";
import { makeSkill } from "../systems/skills.js";
import { makeInventory } from "../systems/inventory.js";
import { makeLeveling } from "../systems/leveling.js";
import { nextEntityId } from "../util/id.js";

export const makeCharacter = ({ x = 0, y = 0, baseStats = {} } = {}) => {
    const stats = makeStats(baseStats);
    return {
        id: nextEntityId(),
        kind: "character",
        position: { x, y },
        stats,
        health: { amount: stats.base.maxHealth || 100 },
        mana: { amount: stats.base.maxMana || 50 },
        skills: [
            makeSkill({ name: "attack", manaCost: 5, cooldown: 0.5, range: 1 }),
        ],
        inventory: makeInventory(),
        leveling: makeLeveling(),
        gold: 0,
    };
};
