export const makeHealth = (amount) => ({ amount });

// Generic add; clamping to a max is the caller's responsibility (max is derived from stats).
export const addAmount = (pool, amount) => ({
    ...pool,
    amount: pool.amount + amount,
});

export const removeAmount = (pool, amount) => ({
    ...pool,
    amount: Math.max(0, pool.amount - amount),
});

// Clamps a pool's amount to [0, max].
export const clampToMax = (pool, max) => ({
    ...pool,
    amount: Math.min(Math.max(0, pool.amount), max),
});

export const isDead = (health) => health.amount <= 0;
