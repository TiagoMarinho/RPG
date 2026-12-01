import ResourcePool from "../systems/ResourcePool.js";
import LevelingSystem from "../systems/LevelingSystem.js";
import Inventory from "../systems/Inventory.js";
import Stats from "../systems/Stats.js";
import AttackSkill from "../systems/AttackSkill.js";
import Entity from "./Entity.js";

export default class Character extends Entity {
    stats = new Stats({
        maxHealth: 100,
        maxMana: 50,
        damage: 10,
        defense: 0,
        healthRegen: 1,
        manaRegen: 2,
    });
    health = new ResourcePool(100);
    mana = new ResourcePool(50);
    level = new LevelingSystem();
    skills = [new AttackSkill()];
    gold = 300;
    inventory = new Inventory();
    equips = {
        weapon: null,
        armor: null,
        pickaxe: null,
        shield: null,
        consumable: null,
    };

    constructor() {
        super();
        this.stats.emitter.on(Stats.EVENTS.CHANGED, ({ stat, new: value }) => {
            if (stat === "maxHealth") this.health.max = value;
            if (stat === "maxMana") this.mana.max = value;
        });
    }

    render() {
        return "ME";
    }

    update(dt) {
        for (const skill of this.skills) skill.update(dt);

        if (!this.health.isFull()) this.health.add(this.stats.healthRegen * dt);
        if (!this.mana.isFull()) this.mana.add(this.stats.manaRegen * dt);
    }

    tryUseSkill(index, world) {
        const skill = this.skills[index];
        if (!skill) return null;
        return skill.execute(this, world);
    }

    equipItem(item) {
        if (!Object.hasOwn(this.equips, item.type)) return;

        this.unequipItem(item.type);
        this.equips[item.type] = item;
        this.stats.applyBonus(item.id, item);
    }

    unequipItem(slot) {
        const item = this.equips[slot];
        if (!item) return null;

        this.stats.clearBonus(item.id);
        this.equips[slot] = null;
        return item;
    }
}
