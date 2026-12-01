# AGENTS.md - Code Style Rules

## Comments

- Code should be self-documenting. If a name or structure is clear, don't comment it.
- Comments are rare. A typical file should have zero or very few.
- A comment explains **why**, never **what**. The code already says what it does.
- Only add a comment when the reasoning is non-obvious and would cost a reader real time to rediscover (a workaround, a subtle invariant, a considered trade-off).
- No section headers, no restatements, no inline narration of logic.

## Naming

- Names should be simple, obvious, and as generic as appropriate. The right name is the one a reader thinks: "of course it's called that."
- Prefer short, plain words over clever compounds. `pool` beats `resourceContainerManager`.
- Don't abbreviate. Write the full word: `position`, not `pos`; `inventory`, not `inv`; `emitter`, not `emittr`.
- Names describe the thing itself, not its implementation details or every context it appears in.
- If a name needs a comment to explain why it's called that, the name is wrong. Rename it.
- Avoid filler prefixes/suffixes (`data`, `info`, `util`, `helper`, `manager` when nothing is being managed).

## Variables

- Prefer `const`. Avoid `let`; restructure code (loops, accumulators) so bindings don't need reassignment. Never `var`.
- Avoid ternaries unless both branches are short and simple. Prefer `if` with early return or a plain assignment.

## Control flow: prefer early returns over `else`

- Strongly avoid `else`. Use early returns, guards, and flat structure.
    ```js
    function process(input) {
        if (!input) return null;
        if (input.invalid) return fallback;
        // main path, unindented
    }
    ```
- If you reach for `else`, try inverting the condition and returning first.
- A tight single-expression `if/else` is acceptable when inverting would hurt clarity.

## Function arguments

- Avoid passing object literals as makeshift "named parameters". Prefer positional parameters.

## Workflow

- Always run prettier after finishing each task.

## Commit messages

- Imperative mood: "add", "remove", "extract" — not "added", "adds".
- Lowercase first letter, no trailing period.
- One concise line. If a commit covers several related changes, join them with commas ("rename pool, split world update by kind").
