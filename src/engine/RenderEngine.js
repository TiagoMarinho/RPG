export default class RenderEngine {
    render(grid) {
        return grid.cells.map((line) => line.join("")).join("<br>");
    }
}
