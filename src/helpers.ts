export function mapRange(
  value: number,
  [a, b]: [number, number],
  [c, d]: [number, number],
): number {
    if (value <= a) return c;
    else if (value >= b) return d;
    return c + ((value - a) * (d - c)) / (b - a);
}

export function heatmap(t: number): string {
    // t ∈ [0, 1]: black → blue → yellow → white
    const stops: Array<[number, [number, number, number]]> = [
        [0.00, [0, 0, 0]],
        [0.33, [10, 20, 120]],
        [0.67, [255, 200, 30]],
        [1.00, [255, 255, 255]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
        const [t0, c0] = stops[i];
        const [t1, c1] = stops[i + 1];
        if (t <= t1) {
            const f = (t - t0) / (t1 - t0);
            const r = Math.round(c0[0] + (c1[0] - c0[0]) * f);
            const g = Math.round(c0[1] + (c1[1] - c0[1]) * f);
            const b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
            return `rgb(${r} ${g} ${b})`;
        }
    }
    return `rgb(255 255 255)`;
}