import type { Domain } from "./types";

export const car: Domain = {
  id: "car",
  label: "عربية",
  accent: "#fb923c",
  floorY: -0.25,
  height: 2,
  distance: 7,
  shell: [
    { shape: { t: "box", size: [3.2, 0.7, 1.5] }, pos: [0, 0.5, 0], color: "#1f2937" },
    { shape: { t: "box", size: [1.6, 0.5, 1.3] }, pos: [-0.2, 1.05, 0], color: "#1f2937" },
  ],
  parts: [
    { id: "engine", name: "الموتور", price: 2500, minutes: 180,
      model: { shape: { t: "box", size: [0.9, 0.5, 1.0] }, pos: [1.0, 0.55, 0], color: "#ef4444" } },
    { id: "battery", name: "البطارية", price: 1800, minutes: 30,
      model: { shape: { t: "box", size: [0.4, 0.25, 0.3] }, pos: [1.3, 0.95, 0.4], color: "#4ade80" } },
    { id: "brakes", name: "الفرامل", price: 1200, minutes: 90,
      model: { shape: { t: "cyl", r: 0.35, h: 0.2 }, pos: [1.0, 0.25, 0.8], rot: [Math.PI / 2, 0, 0], color: "#a1a1aa" } },
    { id: "lights", name: "الأنوار", price: 600, minutes: 40,
      model: { shape: { t: "box", size: [0.1, 0.2, 0.3] }, pos: [1.62, 0.6, 0.5], color: "#fde047" } },
  ],
};
