export default class RenderEngine {
    render(grid) {
        const rows = grid.cells.map((line) => line.join(""));
        return `<pre>${rows.join("\n")}</pre>`;
    }
}
