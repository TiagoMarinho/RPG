import EventEmitter from "../utilities/EventEmitter.js";

export default class Stats {
    #base = {};
    #bonuses = new Map();
    emitter = new EventEmitter();

    static EVENTS = {
        CHANGED: "changed",
    };

    constructor(base = {}) {
        this.#base = { ...base };
    }

    setBase(stat, value) {
        const old = this.get(stat);
        this.#base[stat] = value;
        const now = this.get(stat);
        if (old !== now)
            this.emitter.emit(Stats.EVENTS.CHANGED, { stat, old, new: now });
    }

    setBonus(source, stat, value) {
        let stats = this.#bonuses.get(source);
        if (!stats) {
            stats = {};
            this.#bonuses.set(source, stats);
        }
        const old = this.get(stat);
        stats[stat] = value;
        const now = this.get(stat);
        if (old !== now)
            this.emitter.emit(Stats.EVENTS.CHANGED, { stat, old, new: now });
    }

    clearBonus(source) {
        if (!this.#bonuses.has(source)) return;
        const stats = this.#bonuses.get(source);
        this.#bonuses.delete(source);
        for (const stat of Object.keys(stats)) {
            const now = this.get(stat);
            this.emitter.emit(Stats.EVENTS.CHANGED, {
                stat,
                old: now + stats[stat],
                new: now,
            });
        }
    }

    get(stat) {
        const base = this.#base[stat] ?? 0;
        let bonus = 0;
        for (const stats of this.#bonuses.values()) bonus += stats[stat] ?? 0;
        return base + bonus;
    }

    getAll() {
        const result = { ...this.#base };
        for (const stats of this.#bonuses.values())
            for (const [stat, value] of Object.entries(stats))
                result[stat] = (result[stat] ?? 0) + value;
        return result;
    }
}
