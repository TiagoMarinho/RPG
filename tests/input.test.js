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
        input = pressKey(input, "KeyD");
        assert.ok(input.moveRight.down);
        assert.ok(input.moveRight.justPressed);
    });

    it("pressing an already-down key does not re-trigger justPressed", () => {
        let input = makeInputState();
        input = pressKey(input, "KeyD");
        input = endFrame(input);
        input = pressKey(input, "KeyD");
        assert.ok(!input.moveRight.justPressed);
    });

    it("releaseKey clears down", () => {
        let input = makeInputState();
        input = pressKey(input, "KeyD");
        input = releaseKey(input, "KeyD");
        assert.ok(!input.moveRight.down);
    });

    it("endFrame clears justPressed", () => {
        let input = makeInputState();
        input = pressKey(input, "KeyQ");
        input = endFrame(input);
        assert.ok(!input.attack.justPressed);
        assert.ok(input.attack.down);
    });

    it("unknown keys are ignored", () => {
        const input = makeInputState();
        assert.deepEqual(pressKey(input, "KeyZ"), input);
    });
});
