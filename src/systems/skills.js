import { resolveStat } from "./stats.js";
import { remove } from "./pool.js";
import { applyMitigation } from "./damage.js";
import { applyTint } from "./tint.js";
import { entitiesInRadius } from "./spatial.js";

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

export const cast = (world, casterId, skill) => {
    const caster = world.entities.find((e) => e.id === casterId);
    if (!caster || !canUse(skill, caster)) return null;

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
                    skills: e.skills.map((s) =>
                        s.name === skill.name
                            ? { ...s, cooldownRemaining: s.cooldown }
                            : s,
                    ),
                };
            if (e.id === target.id)
                return applyTint(
                    { ...e, health: remove(e.health, mitigated) },
                    "damage",
                );
            return e;
        }),
    };

    return {
        world: newWorld,
        effects: [{ type: "damaged", targetId: target.id, damage: mitigated }],
    };
};

const findTarget = (caster, world, range) => {
    const candidates = entitiesInRadius(
        world.index,
        caster.position.x,
        caster.position.y,
        range,
    );
    let nearest = null;
    let nearestDist = range;
    for (const entity of candidates) {
        if (entity.id === caster.id) continue;
        if (!entity.health) continue;
        const dist = chebyshev(caster.position, entity.position);
        if (dist <= nearestDist) {
            nearest = entity;
            nearestDist = dist;
        }
    }
    return nearest;
};

const chebyshev = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
