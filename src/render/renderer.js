import { makeGrid, setCell } from "./grid.js";
import { renderEntity } from "./entity.js";

export const buildGrid = (world, width, height) => {
    let grid = makeGrid(width, height);
    for (const entity of world.entities)
        grid = setCell(
            grid,
            entity.position.x,
            entity.position.y,
            renderEntity(entity),
        );
    return grid;
};

export const renderToHtml = (grid) =>
    `<pre>${grid.cells.map((row) => row.join("")).join("\n")}</pre>`;
