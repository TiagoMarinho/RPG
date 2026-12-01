import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Skill from "../src/systems/Skill.js";
import AttackSkill from "../src/systems/AttackSkill.js";

function makeCaster({ mana = 50, damage = 10 } = {}) {
    return {
        mana: {
            amount: mana,
            remove(n) {
                this.amount -= n;
            },
        },
        stats: { damage },
        position: { x: 5, y: 5 },
    };
}

function makeWorld(entities = []) {
    return { entities: [makeCaster(), ...entities] };
}

describe("Skill", () => {
    it("canUse returns true when ready and mana is sufficient", () => {
        const skill = new Skill({ name: "test", manaCost: 5, cooldown: 1 });
        const caster = makeCaster({ mana: 10 });
        assert.ok(skill.canUse(caster));
    });

    it("canUse returns false when on cooldown", () => {
        const skill = new Skill({ name: "test", manaCost: 0, cooldown: 1 });
        const caster = makeCaster();
        skill.execute(caster, makeWorld());
        assert.ok(!skill.canUse(caster));
    });

    it("canUse returns false when mana is insufficient", () => {
        const skill = new Skill({ name: "test", manaCost: 10, cooldown: 0 });
        const caster = makeCaster({ mana: 5 });
        assert.ok(!skill.canUse(caster));
    });

    it("execute consumes mana", () => {
        const skill = new Skill({ name: "test", manaCost: 10, cooldown: 0 });
        const caster = makeCaster({ mana: 50 });
        skill.execute(caster, makeWorld());
        assert.equal(caster.mana.amount, 40);
    });

    it("execute returns null when cannot use", () => {
        const skill = new Skill({ name: "test", manaCost: 999, cooldown: 0 });
        const caster = makeCaster({ mana: 10 });
        assert.equal(skill.execute(caster, makeWorld()), null);
    });

    it("cooldown decreases with update", () => {
        const skill = new Skill({ name: "test", manaCost: 0, cooldown: 1 });
        const caster = makeCaster();
        skill.execute(caster, makeWorld());
        assert.ok(skill.onCooldown);
        skill.update(0.5);
        assert.ok(skill.onCooldown);
        skill.update(0.5);
        assert.ok(!skill.onCooldown);
    });

    it("cooldown does not go below zero", () => {
        const skill = new Skill({ name: "test", manaCost: 0, cooldown: 1 });
        const caster = makeCaster();
        skill.execute(caster, makeWorld());
        skill.update(999);
        assert.ok(!skill.onCooldown);
    });
});

describe("AttackSkill", () => {
    it("deals damage to nearest target in range", () => {
        const skill = new AttackSkill();
        const caster = makeCaster({ damage: 15 });
        const target = {
            position: { x: 6, y: 5 },
            stats: { defense: 0 },
            health: {
                amount: 100,
                remove(n) {
                    this.amount -= n;
                },
            },
        };
        const world = { entities: [caster, target] };

        const result = skill.execute(caster, world);
        assert.equal(result.damage, 15);
        assert.equal(target.health.amount, 85);
    });

    it("respects target defense", () => {
        const skill = new AttackSkill();
        const caster = makeCaster({ damage: 15 });
        const target = {
            position: { x: 6, y: 5 },
            stats: { defense: 5 },
            health: {
                amount: 100,
                remove(n) {
                    this.amount -= n;
                },
            },
        };
        const world = { entities: [caster, target] };

        const result = skill.execute(caster, world);
        assert.equal(result.damage, 10);
        assert.equal(target.health.amount, 90);
    });

    it("does not deal negative damage", () => {
        const skill = new AttackSkill();
        const caster = makeCaster({ damage: 3 });
        const target = {
            position: { x: 6, y: 5 },
            stats: { defense: 10 },
            health: {
                amount: 100,
                remove(n) {
                    this.amount -= n;
                },
            },
        };
        const world = { entities: [caster, target] };

        const result = skill.execute(caster, world);
        assert.equal(result.damage, 0);
        assert.equal(target.health.amount, 100);
    });

    it("ignores entities without health", () => {
        const skill = new AttackSkill();
        const caster = makeCaster({ damage: 10 });
        const noHealth = { position: { x: 6, y: 5 } };
        const world = { entities: [caster, noHealth] };

        const result = skill.execute(caster, world);
        assert.equal(result, null);
    });

    it("ignores entities out of range", () => {
        const skill = new AttackSkill({ range: 1 });
        const caster = makeCaster({ damage: 10 });
        const farTarget = {
            position: { x: 10, y: 10 },
            health: {
                amount: 100,
                remove(n) {
                    this.amount -= n;
                },
            },
        };
        const world = { entities: [caster, farTarget] };

        const result = skill.execute(caster, world);
        assert.equal(result, null);
    });

    it("does not target self", () => {
        const skill = new AttackSkill();
        const caster = makeCaster({ damage: 10 });
        caster.health = {
            amount: 100,
            remove(n) {
                this.amount -= n;
            },
        };
        const world = { entities: [caster] };

        const result = skill.execute(caster, world);
        assert.equal(result, null);
    });
});
