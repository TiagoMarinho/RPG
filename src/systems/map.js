import { map, colors, TILES } from "../config.js";
import { entityAt } from "./spatial.js";
import { mustGet } from "../util/lookup.js";

export const makeMap = () => ({
    width: map.width,
    height: map.height,
    tiles: Array.from({ length: map.height }, () =>
        new Array(map.width).fill("floor"),
    ),
});

export const tileAt = (worldMap, x, y) => {
    if (x < 0 || x >= worldMap.width || y < 0 || y >= worldMap.height)
        return "wall";
    return worldMap.tiles[y][x];
};

export const isWalkable = (worldMap, x, y) =>
    mustGet(TILES, tileAt(worldMap, x, y), "tile").walkable;

export const isOccupied = (world, x, y, ignoreId) => {
    const e = entityAt(world.index, x, y);
    return e !== undefined && e.id !== ignoreId;
};

export const renderTile = (tileName) => {
    const tile = mustGet(TILES, tileName, "tile");
    return { text: tile.glyph, fg: mustGet(colors, tile.color, "color") };
};
