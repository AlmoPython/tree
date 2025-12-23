
import * as THREE from 'three';

/**
 * Generates a point on a cone surface (Christmas Tree shape)
 */
export const getTreePoint = (index: number, count: number): THREE.Vector3 => {
  const height = 10;
  const radius = 4;
  const t = index / count;
  const angle = t * Math.PI * 40; // Spiral effect
  const r = (1 - t) * radius;
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  const y = t * height - height / 2;
  return new THREE.Vector3(x, y, z);
};

/**
 * Generates a point in a circular nebula ring
 */
export const getNebulaPoint = (index: number, count: number): THREE.Vector3 => {
  const innerRadius = 8;
  const outerRadius = 15;
  const angle = (index / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
  const r = innerRadius + Math.random() * (outerRadius - innerRadius);
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  const y = (Math.random() - 0.5) * 6;
  return new THREE.Vector3(x, y, z);
};

/**
 * Generates a point for a photo on the nebula ring
 */
export const getPhotoPoint = (index: number, count: number): THREE.Vector3 => {
  const radius = 10;
  const angle = (index / count) * Math.PI * 2;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const y = 0;
  return new THREE.Vector3(x, y, z);
};
