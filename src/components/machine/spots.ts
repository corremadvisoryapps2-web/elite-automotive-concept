/** Marker positions on the still pictures, in percent. Calculated from the 3D car, so they match it exactly. */
export const SPOTS: Record<"wide" | "tall", Record<string, [number, number]>> = {
  wide: { bumper: [18.8, 67.9], splitter: [33.4, 90.8], bonnet: [27.9, 46.3], lights: [45.1, 63.1], fog: [45, 79.6], trims: [46.8, 42], steering: [35.8, 39.1], interior: [62.9, 42.9], skirts: [55.7, 67.9], tyres: [86.7, 59.3], spoiler: [22.2, 42.4], diffuser: [28.3, 87.6], exhaust: [10.1, 75.1] },
  tall: { bumper: [21.4, 59.2], splitter: [35.1, 70.6], bonnet: [28.2, 48], lights: [45.5, 56.7], fog: [45.5, 64.8], trims: [46.9, 45.6], steering: [35.1, 43.6], interior: [63.1, 46], skirts: [55.7, 60], tyres: [86.6, 55.2], spoiler: [24.1, 46], diffuser: [30.3, 69.2], exhaust: [12.1, 63.4] },
};
