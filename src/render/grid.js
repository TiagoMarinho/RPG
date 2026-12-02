export const makeGrid = (width, height) => ({
    width,
    height,
    cells: Array.from({ length: height }, () => new Array(width).fill(null)),
});

export const setCell = (grid, x, y, cell) => {
    if (x < 0 || x >= grid.width || y < 0 || y >= grid.height) return grid;
    grid.cells[y][x] = cell;
    return grid;
};
