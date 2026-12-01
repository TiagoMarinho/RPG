export default class Grid {
    width;
    height;
    cells;

    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.cells = [];
        this.clear();
    }

    clear(empty = " _") {
        this.cells = Array.from({ length: this.height }, () =>
            new Array(this.width).fill(empty),
        );
    }

    inBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    set(x, y, cell) {
        if (!this.inBounds(x, y)) return;
        this.cells[y][x] = cell;
    }

    get(x, y) {
        if (!this.inBounds(x, y)) return null;
        return this.cells[y][x];
    }
}
