const key = (x, y) => `${x},${y}`;

export const buildIndex = (entities) => {
    const index = new Map();
    for (const e of entities) index.set(key(e.position.x, e.position.y), e);
    return index;
};

export const withEntities = (world, entities) => ({
    ...world,
    entities,
    index: buildIndex(entities),
});

export const entityAt = (index, x, y) => index.get(key(x, y));

export const entityById = (entities, id) => entities.find((e) => e.id === id);

export const moveInIndex = (index, entity, from) => {
    if (from.x === entity.position.x && from.y === entity.position.y)
        return index;
    index.delete(key(from.x, from.y));
    index.set(key(entity.position.x, entity.position.y), entity);
    return index;
};

export const replaceEntityInWorld = (world, entity) => {
    const entities = world.entities.map((e) =>
        e.id === entity.id ? entity : e,
    );
    return { ...world, entities };
};

export const moveEntityInWorld = (world, fromEntity, toEntity) => {
    if (
        fromEntity.position.x === toEntity.position.x &&
        fromEntity.position.y === toEntity.position.y
    )
        return replaceEntityInWorld(world, toEntity);
    const index = new Map(world.index);
    moveInIndex(index, toEntity, fromEntity.position);
    return { ...replaceEntityInWorld(world, toEntity), index };
};

export const entitiesInRadius = (index, x, y, radius) => {
    const results = [];
    for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
            const e = index.get(key(x + dx, y + dy));
            if (e) results.push(e);
        }
    }
    return results;
};
