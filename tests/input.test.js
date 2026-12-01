import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    makeInputState,
    pressKey,
    releaseKey,
    endFrame,
} from "../src/input.js";

describe("input", () => {
    it("pressKey sets down and justPressed", () => {
        let input = makeInputState();
        input = pressKey(input, "d");
        assert.ok(input.moveRight.down);
        assert.ok(input.moveRight.justPressed);
    });

    it("pressing an already-down key does not re-trigger justPressed", () => {
        let input = makeInputState();
        input = pressKey(input, "d");
        input = endFrame(input);
        input = pressKey(input, "d"); // still down, no-op
        assert.ok(!input.moveRight.justPressed);
    });

    it("releaseKey clears down", () => {
        let input = makeInputState();
        input = pressKey(input, "d");
        input = releaseKey(input, "d");
        assert.ok(!input.moveRight.down);
    });

    it("endFrame clears justPressed", () => {
        let input = makeInputState();
        input = pressKey(input, "q");
        input = endFrame(input);
        assert.ok(!input.attack.justPressed);
        assert.ok(input.attack.down); // attack is not a held key but down stays until release
    });

    it("unknown keys are ignored", () => {
        const input = makeInputState();
        assert.deepEqual(pressKey(input, "z"), input);
    });
});
