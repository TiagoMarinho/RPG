export const applyMitigation = (damage, defense = 0) =>
    Math.max(0, damage - defense);

export const isDead = (entity) => entity.health.amount <= 0;
