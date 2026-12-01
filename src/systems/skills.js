import { resolveStat } from "./stats.js";
import { removeAmount } from "./health.js";
import { applyMitigation } from "./damage.js";

export const makeSkill = ({
    name,
    manaCost = 0,
    cooldown = 0,
    range = 1,
    cooldownRemaining = 0,
} = {}) => ({ name, manaCost, cooldown, range, cooldownRemaining });

export const canUse = (skill, caster) => {
    if (skill.cooldownRemaining > 0) return false;
    if (!caster.mana) return true; // no mana pool: mana cost is irrelevant
    return caster.mana.amount >= skill.manaCost;
};

export const updateSkill = (skill, dt) => ({
    ...skill,
    cooldownRemaining: Math.max(0, skill.cooldownRemaining - dt),
});

// Returns { world, effects } or null if the skill cannot be used / no target.
export const cast = (world, casterId, skillIndex) => {
    const caster = world.entities.find((e) => e.id === casterId);
    if (!caster) return null;

    const skill = caster.skills[skillIndex];
    if (!skill || !canUse(skill, caster)) return null;

    const target = findTarget(caster, world, skill.range);
    if (!target) return null;

    const mitigated = applyMitigation(
        resolveStat(caster.stats, "damage"),
        resolveStat(target.stats, "defense"),
    );

    const newWorld = {
        ...world,
        entities: world.entities.map((e) => {
            if (e.id === casterId)
                return {
                    ...e,
                    mana: e.mana
                        ? { ...e.mana, amount: e.mana.amount - skill.manaCost }
                        : e.mana,
                    skills: e.skills.map((s, i) =>
                        i === skillIndex
                            ? { ...s, cooldownRemaining: s.cooldown }
                            : s,
                    ),
                };
            if (e.id === target.id)
                return { ...e, health: removeAmount(e.health, mitigated) };
            return e;
        }),
    };

    return {
        world: newWorld,
        effects: [{ type: "damaged", targetId: target.id, damage: mitigated }],
    };
};

const findTarget = (caster, world, range) => {
    let nearest = null;
    let nearestDist = range;
    for (const entity of world.entities) {
        if (entity.id === caster.id) continue;
        if (!entity.health) continue;
        const dist = distance(caster.position, entity.position);
        if (dist <= nearestDist) {
            nearest = entity;
            nearestDist = dist;
        }
    }
    return nearest;
};

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
