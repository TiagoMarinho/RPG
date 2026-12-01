import EventEmitter from "../utilities/EventEmitter.js";

const STAT_KEYS = [
    "damage",
    "defense",
    "maxHealth",
    "maxMana",
    "healthRegen",
    "manaRegen",
];

export default class Stats {
    #base = {};
    #bonuses = new Map();
    emitter = new EventEmitter();

    static EVENTS = {
        CHANGED: "changed",
    };

    constructor(base = {}) {
        for (const key of STAT_KEYS) this.#base[key] = base[key] ?? 0;
    }

    get damage() {
        return this.#resolve("damage");
    }

    get defense() {
        return this.#resolve("defense");
    }

    get maxHealth() {
        return this.#resolve("maxHealth");
    }

    get maxMana() {
        return this.#resolve("maxMana");
    }

    get healthRegen() {
        return this.#resolve("healthRegen");
    }

    get manaRegen() {
        return this.#resolve("manaRegen");
    }

    applyBonus(source, item) {
        const old = {};
        for (const key of STAT_KEYS) {
            if (item[key] == null) continue;
            old[key] = this.#resolve(key);
        }

        let bonuses = this.#bonuses.get(source);
        if (!bonuses) {
            bonuses = {};
            this.#bonuses.set(source, bonuses);
        }
        for (const key of STAT_KEYS) {
            if (item[key] == null) continue;
            bonuses[key] = item[key];
        }

        for (const key of Object.keys(old))
            this.#emitChange(key, old[key], this.#resolve(key));
    }

    clearBonus(source) {
        const bonuses = this.#bonuses.get(source);
        if (!bonuses) return;

        const old = {};
        for (const key of Object.keys(bonuses)) old[key] = this.#resolve(key);

        this.#bonuses.delete(source);

        for (const key of Object.keys(old))
            this.#emitChange(key, old[key], this.#resolve(key));
    }

    #resolve(stat) {
        let total = this.#base[stat];
        for (const bonuses of this.#bonuses.values())
            total += bonuses[stat] ?? 0;
        return total;
    }

    #emitChange(stat, oldValue, newValue) {
        if (oldValue === newValue) return;
        this.emitter.emit(Stats.EVENTS.CHANGED, {
            stat,
            old: oldValue,
            new: newValue,
        });
    }
}
