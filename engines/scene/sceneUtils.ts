import * as THREE from "three";

/** Additive-blended, transparent line material — the base look for every wireframe layer. */
export function lineMat(color: number, opacity = 1) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** Full ring of points at a given latitude (radians from equator). */
export function latRing(radius: number, lat: number, segs = 120) {
  const r = radius * Math.cos(lat);
  const y = radius * Math.sin(lat);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Full meridian line at a given longitude (radians). */
export function meridian(radius: number, lon: number, segs = 120) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const lat = (i / segs) * Math.PI - Math.PI / 2;
    pts.push(
      new THREE.Vector3(
        radius * Math.cos(lat) * Math.cos(lon),
        radius * Math.sin(lat),
        radius * Math.cos(lat) * Math.sin(lon),
      ),
    );
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}
