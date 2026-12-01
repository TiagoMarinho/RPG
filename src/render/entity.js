export const renderEntity = (entity) => {
    if (entity.kind === "character") return "ME";
    if (entity.kind === "enemy") return entity.health.amount <= 0 ? "XX" : "EE";
    return "??";
};
