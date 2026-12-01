export const applyMitigation = (damage, defense = 0) =>
    Math.max(0, damage - defense);

// A combatant is dead when its health pool is empty.
export const isDead = (entity) => entity.health.amount <= 0;
