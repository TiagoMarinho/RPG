export const makePool = (amount) => ({ amount });

export const add = (pool, amount) => ({
    ...pool,
    amount: pool.amount + amount,
});

export const remove = (pool, amount) => ({
    ...pool,
    amount: Math.max(0, pool.amount - amount),
});

// Clamps a pool's amount to [0, max].
export const clampToMax = (pool, max) => ({
    ...pool,
    amount: Math.min(Math.max(0, pool.amount), max),
});
