import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { withIndicator, tickIndicators } from "../src/systems/indicator.js";
import { INDICATOR_TYPES } from "../src/config.js";

describe("indicator", () => {
    it("withIndicator appends without mutating", () => {
        const entity = { id: 1 };
        const next = withIndicator(entity, {
            type: INDICATOR_TYPES.alert,
            ttl: 1,
            maxTtl: 1,
        });
        assert.equal(entity.indicators, undefined);
        assert.equal(next.indicators.length, 1);
    });

    it("withIndicator stacks multiple indicators", () => {
        const entity = {
            id: 1,
            indicators: [{ type: INDICATOR_TYPES.alert, ttl: 1, maxTtl: 1 }],
        };
        const next = withIndicator(entity, {
            type: INDICATOR_TYPES.damage,
            amount: 5,
            ttl: 0.8,
            maxTtl: 0.8,
        });
        assert.equal(next.indicators.length, 2);
    });

    it("tickIndicators decrements ttl and drops expired", () => {
        const entity = {
            id: 1,
            indicators: [
                { type: INDICATOR_TYPES.alert, ttl: 0.5, maxTtl: 1 },
                {
                    type: INDICATOR_TYPES.damage,
                    amount: 3,
                    ttl: 0.2,
                    maxTtl: 0.8,
                },
            ],
        };
        const next = tickIndicators(entity, 0.3);
        assert.equal(next.indicators.length, 1);
        assert.equal(next.indicators[0].type, INDICATOR_TYPES.alert);
        assert.ok(Math.abs(next.indicators[0].ttl - 0.2) < 1e-9);
    });

    it("tickIndicators is a no-op when there are none", () => {
        const entity = { id: 1 };
        assert.equal(tickIndicators(entity, 0.1), entity);
    });

    it("tickIndicators does not mutate the original", () => {
        const entity = {
            id: 1,
            indicators: [{ type: INDICATOR_TYPES.alert, ttl: 1, maxTtl: 1 }],
        };
        tickIndicators(entity, 0.5);
        assert.equal(entity.indicators[0].ttl, 1);
    });
});
