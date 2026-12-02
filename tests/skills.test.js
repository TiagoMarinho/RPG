import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeSkill, canUse, updateSkill, cast } from "../src/systems/skills.js";
import { makeStats } from "../src/systems/stats.js";
import { buildIndex } from "../src/systems/spatial.js";
import { INDICATOR_TYPES, KINDS, FACTIONS, STATS } from "../src/config.js";

function makeCasterEntity({
    id = "c",
    mana = 50,
    damage = 10,
    x = 5,
    y = 5,
} = {}) {
    return {
        id,
        kind: KINDS.character,
        faction: FACTIONS.player,
        position: { x, y },
        stats: makeStats({ [STATS.damage]: damage }),
        mana: { amount: mana },
        health: { amount: 100 },
        skills: [
            makeSkill({ name: "attack", manaCost: 5, cooldown: 0.5, range: 1 }),
        ],
    };
}

function makeEnemyEntity({
    id = "e",
    x = 6,
    y = 5,
    defense = 0,
    health = 30,
} = {}) {
    return {
        id,
        kind: KINDS.enemy,
        faction: FACTIONS.enemy,
        position: { x, y },
        stats: makeStats({ [STATS.defense]: defense }),
        health: { amount: health },
    };
}

const worldOf = (...entities) => ({ entities, index: buildIndex(entities) });

// cast the caster's first skill, matching the new cast(world, id, skill) signature
const castFirst = (world, casterId) => {
    const caster = world.entities.find((e) => e.id === casterId);
    return cast(world, casterId, caster.skills[0]);
};

describe("skills", () => {
    it("canUse is true when ready and mana sufficient", () => {
        const skill = makeSkill({ manaCost: 5, cooldown: 1 });
        assert.ok(canUse(skill, makeCasterEntity()));
    });

    it("canUse is false on cooldown", () => {
        const skill = makeSkill({ cooldownRemaining: 0.5 });
        assert.ok(!canUse(skill, makeCasterEntity()));
    });

    it("canUse is false when mana insufficient", () => {
        const skill = makeSkill({ manaCost: 100 });
        assert.ok(!canUse(skill, makeCasterEntity({ mana: 5 })));
    });

    it("updateSkill decrements cooldown", () => {
        const skill = makeSkill({ cooldownRemaining: 1 });
        assert.equal(updateSkill(skill, 0.5).cooldownRemaining, 0.5);
        assert.equal(updateSkill(skill, 99).cooldownRemaining, 0);
    });

    it("updateSkill sets readyFlash when cooldown hits zero", () => {
        const skill = makeSkill({ cooldownRemaining: 0.1 });
        const next = updateSkill(skill, 0.1);
        assert.equal(next.cooldownRemaining, 0);
        assert.ok(next.readyFlash > 0);
    });

    it("updateSkill decays readyFlash over time", () => {
        const skill = makeSkill({ cooldownRemaining: 0 });
        const withFlash = { ...skill, readyFlash: 0.3 };
        const next = updateSkill(withFlash, 0.1);
        assert.ok(Math.abs(next.readyFlash - 0.2) < 1e-9);
        const after = updateSkill(next, 0.5);
        assert.equal(after.readyFlash, 0);
    });

    it("cast deals mitigated damage to nearest target in range", () => {
        const world = worldOf(
            makeCasterEntity({ damage: 15 }),
            makeEnemyEntity(),
        );
        const result = castFirst(world, "c");
        assert.equal(result.effects[0].damage, 15);
        const target = result.world.entities.find((e) => e.id === "e");
        assert.equal(target.health.amount, 15);
    });

    it("cast attaches a damage indicator to the target", () => {
        const world = worldOf(
            makeCasterEntity({ damage: 15 }),
            makeEnemyEntity(),
        );
        const result = castFirst(world, "c");
        const target = result.world.entities.find((e) => e.id === "e");
        const indicator = target.indicators.find(
            (i) => i.type === INDICATOR_TYPES.damage,
        );
        assert.ok(indicator);
        assert.equal(indicator.amount, 15);
    });

    it("cast consumes mana and sets cooldown on the caster", () => {
        const world = worldOf(
            makeCasterEntity({ damage: 15 }),
            makeEnemyEntity(),
        );
        const result = castFirst(world, "c");
        const caster = result.world.entities.find((e) => e.id === "c");
        assert.equal(caster.mana.amount, 45);
        assert.equal(caster.skills[0].cooldownRemaining, 0.5);
    });

    it("cast respects target defense", () => {
        const world = worldOf(
            makeCasterEntity({ damage: 15 }),
            makeEnemyEntity({ defense: 5 }),
        );
        const result = castFirst(world, "c");
        assert.equal(result.effects[0].damage, 10);
    });

    it("cast hits a diagonally adjacent target", () => {
        const world = worldOf(
            makeCasterEntity({ damage: 15 }),
            makeEnemyEntity({ x: 6, y: 6 }),
        );
        const result = castFirst(world, "c");
        assert.equal(result.effects[0].damage, 15);
    });

    it("cast spends mana and sets cooldown even with no target in range", () => {
        const world = worldOf(
            makeCasterEntity(),
            makeEnemyEntity({ x: 10, y: 10 }),
        );
        const result = castFirst(world, "c");
        assert.ok(result);
        assert.equal(result.effects.length, 0);
        const caster = result.world.entities.find((e) => e.id === "c");
        assert.equal(caster.mana.amount, 45);
        assert.equal(caster.skills[0].cooldownRemaining, 0.5);
    });

    it("cast with no target at all still applies cost", () => {
        const world = worldOf(makeCasterEntity());
        const result = castFirst(world, "c");
        assert.ok(result);
        assert.equal(result.effects.length, 0);
        const caster = result.world.entities.find((e) => e.id === "c");
        assert.equal(caster.mana.amount, 45);
    });

    it("cast returns null when on cooldown", () => {
        const caster = makeCasterEntity();
        caster.skills[0] = { ...caster.skills[0], cooldownRemaining: 0.5 };
        const world = worldOf(caster, makeEnemyEntity());
        assert.equal(castFirst(world, "c"), null);
    });

    it("cast does not mutate the original world", () => {
        const world = worldOf(
            makeCasterEntity({ damage: 15 }),
            makeEnemyEntity({ health: 30 }),
        );
        castFirst(world, "c");
        const target = world.entities.find((e) => e.id === "e");
        assert.equal(target.health.amount, 30);
    });

    it("cast hits an explicit target even if out of default range", () => {
        const caster = makeCasterEntity({ damage: 15 });
        const far = makeEnemyEntity({ x: 20, y: 20, health: 40 });
        const world = worldOf(caster, far);
        const result = cast(world, "c", caster.skills[0], far);
        assert.equal(
            result.world.entities.find((e) => e.id === "e").health.amount,
            25,
        );
    });

    it("cast with explicit null target deals no damage but spends cost", () => {
        const caster = makeCasterEntity({ damage: 15 });
        const world = worldOf(caster, makeEnemyEntity());
        const result = cast(world, "c", caster.skills[0], null);
        assert.equal(result.effects.length, 0);
        assert.equal(
            result.world.entities.find((e) => e.id === "c").mana.amount,
            45,
        );
    });
});
