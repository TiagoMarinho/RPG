export function applyMitigation(damage, defense = 0) {
    return Math.max(0, damage - defense);
}
