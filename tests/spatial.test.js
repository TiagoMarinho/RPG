import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    buildIndex,
    entityAt,
    entitiesInRadius,
} from "../src/systems/spatial.js";

const entities = [
    { id: 1, position: { x: 3, y: 4 } },
    { id: 2, position: { x: 10, y: 10 } },
    { id: 3, position: { x: 4, y: 5 } },
];

describe("spatial", () => {
    it("buildIndex maps positions to entities", () => {
        const index = buildIndex(entities);
        assert.equal(index.size, 3);
        assert.equal(entityAt(index, 3, 4).id, 1);
        assert.equal(entityAt(index, 10, 10).id, 2);
        assert.equal(entityAt(index, 0, 0), undefined);
    });

    it("entitiesInRadius returns entities within Chebyshev distance", () => {
        const index = buildIndex(entities);
        const results = entitiesInRadius(index, 3, 4, 1);
        const ids = results.map((e) => e.id).sort();
        assert.deepEqual(ids, [1, 3]);
    });

    it("entitiesInRadius with radius 0 returns only the exact tile", () => {
        const index = buildIndex(entities);
        const results = entitiesInRadius(index, 3, 4, 0);
        assert.equal(results.length, 1);
        assert.equal(results[0].id, 1);
    });

    it("entitiesInRadius returns empty for an empty area", () => {
        const index = buildIndex(entities);
        const results = entitiesInRadius(index, 0, 0, 1);
        assert.equal(results.length, 0);
    });
});
