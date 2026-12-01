export const makeGrid = (width, height, empty = " _") => ({
    width,
    height,
    cells: Array.from({ length: height }, () => new Array(width).fill(empty)),
});

export const setCell = (grid, x, y, cell) => {
    if (x < 0 || x >= grid.width || y < 0 || y >= grid.height) return grid;

    const cells = grid.cells.map((row, ry) => {
        if (ry !== y) return row;
        return row.map((c, cx) => (cx === x ? cell : c));
    });

    return { ...grid, cells };
};
