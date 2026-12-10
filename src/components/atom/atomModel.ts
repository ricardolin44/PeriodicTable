/**
 * Geometry for the 3D Bohr model, in scene units where the outermost shell has
 * radius 1. Pure functions, so the layout can be reasoned about (and tested)
 * without a renderer.
 */

export interface ShellLayout {
  radius: number;
  electrons: number;
  /** Tilt of the orbit's plane away from the atom's main plane, in radians. */
  tilt: number;
  /** Direction of that tilt around the main plane's normal, in radians. */
  tiltAzimuth: number;
  /** Orbit speed in radians per second; inner shells are faster. */
  speed: number;
}

export interface AtomLayout {
  shells: ShellLayout[];
  /** Radius of every electron sphere. */
  electronRadius: number;
  /** Radius of the nucleus as a whole. */
  nucleusRadius: number;
  /** The largest shell tilt, used to fit the camera. */
  maxTilt: number;
}

const INNER_RADIUS = 0.3;
const MAX_ELECTRON_RADIUS = 0.036;
const MAX_TILT = 0.2;

export function atomLayout(shells: number[], nucleons: number): AtomLayout {
  const count = Math.max(1, shells.length);
  const radii = shells.map((_, i) =>
    count === 1 ? 1 : INNER_RADIUS + ((1 - INNER_RADIUS) * i) / (count - 1)
  );

  // Electrons in the most crowded shell may take up at most ~40% of its circumference.
  const crowded = Math.min(
    ...shells.map((electrons, i) => (0.4 * Math.PI * radii[i]) / Math.max(1, electrons))
  );
  const spacing = count === 1 ? 1 : (1 - INNER_RADIUS) / (count - 1);
  const electronRadius = Math.min(MAX_ELECTRON_RADIUS, crowded, spacing * 0.3);

  // A real nucleus is ~1/100,000 of the atom; this one is drawn big enough to see,
  // growing with the cube root of the nucleon count like the real thing.
  const growth = (Math.cbrt(nucleons) - 1) / (Math.cbrt(294) - 1);
  const nucleusRadius = Math.min(0.1 + 0.08 * growth, radii[0] * 0.55);

  return {
    shells: shells.map((electrons, i) => ({
      radius: radii[i],
      electrons,
      tilt: count === 1 ? 0 : MAX_TILT * Math.sin(i * 2.1 + 0.6),
      tiltAzimuth: i * 2.4,
      speed: 0.9 * Math.pow(radii[0] / radii[i], 1.2),
    })),
    electronRadius,
    nucleusRadius,
    maxTilt: count === 1 ? 0 : MAX_TILT,
  };
}

/**
 * Centres of `count` nucleons packed into a ball of radius 1 (before scaling), and
 * the radius each sphere should have so the cluster looks solid. Radii fill the ball
 * evenly by volume; directions follow a low-discrepancy sequence so every layer is
 * spread around the whole sphere.
 */
export function nucleonPacking(count: number): {
  positions: [number, number, number][];
  sphereRadius: number;
} {
  const n = Math.max(1, Math.round(count));
  const sphereRadius = Math.min(0.95, Math.cbrt(0.7 / n));
  const reach = 1 - sphereRadius;
  const positions: [number, number, number][] = [];
  for (let k = 0; k < n; k++) {
    const r = n === 1 ? 0 : reach * Math.cbrt((k + 0.5) / n);
    const u = (0.5 + k * 0.7548776662) % 1;
    const v = (0.5 + k * 0.569840291) % 1;
    const y = 1 - 2 * u;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = 2 * Math.PI * v;
    positions.push([Math.cos(theta) * ring * r, y * r, Math.sin(theta) * ring * r]);
  }
  return { positions, sphereRadius };
}

/** Spread `protons` evenly through `total` nucleon slots: true marks a proton. */
export function protonSlots(protons: number, total: number): boolean[] {
  return Array.from(
    { length: total },
    (_, k) => Math.floor(((k + 1) * protons) / total) > Math.floor((k * protons) / total)
  );
}

/**
 * Camera distance that keeps the whole atom in view for a perspective camera with
 * vertical field of view `fov` (radians), a viewport of the given aspect ratio, and
 * the atom's main plane pitched `pitch` radians towards the camera.
 */
export function fitDistance(aspect: number, fov: number, pitch: number, layout: AtomLayout) {
  const reach = 1 + layout.electronRadius + 0.06;
  const tanV = Math.tan(fov / 2);
  const tanH = tanV * aspect;
  const lean = Math.min(Math.PI / 2, Math.abs(pitch) + layout.maxTilt);
  // How far the near edge of the outer orbit reaches up or down the screen, allowing
  // for perspective (the near edge is closer to the camera, so it looks bigger).
  const vertical = Math.max(reach * Math.sin(lean), layout.nucleusRadius * 1.6);
  const toward = reach * Math.cos(lean);
  return Math.max(reach / tanH + toward * 0.25, vertical / tanV + toward);
}
