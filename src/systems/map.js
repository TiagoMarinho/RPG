import { map, colors } from "../config.js";
import { entityAt } from "./spatial.js";

export const makeMap = () => ({
    width: map.width,
    height: map.height,
    tiles: Array.from({ length: map.height }, () =>
        new Array(map.width).fill("."),
    ),
});

export const tileAt = (worldMap, x, y) => {
    if (x < 0 || x >= worldMap.width || y < 0 || y >= worldMap.height)
        return "#";
    return worldMap.tiles[y][x];
};

export const isWalkable = (worldMap, x, y) => tileAt(worldMap, x, y) !== "#";

export const isOccupied = (world, x, y, ignoreId) => {
    const e = entityAt(world.index, x, y);
    return e !== undefined && e.id !== ignoreId;
};

export const renderTile = (tile) => {
    if (tile === "#") return { text: "#", fg: colors.wall };
    return { text: " ", fg: colors.empty };
};
