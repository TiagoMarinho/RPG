import { makeStats } from "../systems/stats.js";
import { makeSkill } from "../systems/skills.js";
import { nextEntityId } from "../util/id.js";

export const makeEnemy = ({
    x = 0,
    y = 0,
    baseStats = {},
    health = 30,
} = {}) => ({
    id: nextEntityId(),
    kind: "enemy",
    position: { x, y },
    stats: makeStats({ damage: 5, ...baseStats }),
    health: { amount: health },
    skills: [makeSkill({ name: "attack", manaCost: 0, cooldown: 1, range: 1 })],
});
