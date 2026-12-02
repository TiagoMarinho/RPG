export const withIndicator = (entity, indicator) => ({
    ...entity,
    indicators: [...(entity.indicators ?? []), indicator],
});

export const tickIndicators = (entity, dt) => {
    if (!entity.indicators || entity.indicators.length === 0) return entity;
    const indicators = entity.indicators
        .map((i) => ({ ...i, ttl: i.ttl - dt }))
        .filter((i) => i.ttl > 0);
    return { ...entity, indicators };
};
