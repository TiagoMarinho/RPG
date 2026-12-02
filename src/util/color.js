const expand = (hex) => {
    if (hex.length === 4)
        return "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    return hex;
};

export const parseColor = (hex) => {
    const h = expand(hex);
    return [
        parseInt(h.slice(1, 3), 16),
        parseInt(h.slice(3, 5), 16),
        parseInt(h.slice(5, 7), 16),
    ];
};

export const toHex = ([r, g, b]) =>
    "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");

export const blendColor = (a, b, t) => {
    if (t >= 1) return b;
    if (t <= 0) return a;
    const pa = parseColor(a);
    const pb = parseColor(b);
    return toHex(pa.map((c, i) => Math.round(c + (pb[i] - c) * t)));
};
