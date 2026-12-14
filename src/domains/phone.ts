import type { Domain } from "./types";

export const phone: Domain = {
  id: "phone",
  label: "موبايل",
  accent: "#22d3ee",
  floorY: -2.1,
  height: 4.2,
  distance: 6,
  shell: [{ shape: { t: "box", size: [1.6, 3.2, 0.18] }, pos: [0, 0, 0], color: "#1b2230" }],
  parts: [
    { id: "screen", name: "الشاشة", price: 800, minutes: 60,
      model: { shape: { t: "box", size: [1.5, 3.0, 0.04] }, pos: [0, 0, 0.11], color: "#0e7490" } },
    { id: "battery", name: "البطارية", price: 350, minutes: 30,
      model: { shape: { t: "box", size: [1.1, 1.5, 0.06] }, pos: [0, -0.2, 0], color: "#4ade80" } },
    { id: "camera", name: "الكاميرا", price: 500, minutes: 45,
      model: { shape: { t: "cyl", r: 0.22, h: 0.06 }, pos: [-0.4, 1.2, -0.12], rot: [Math.PI / 2, 0, 0], color: "#a78bfa" } },
    { id: "port", name: "منفذ الشحن", price: 250, minutes: 30,
      model: { shape: { t: "box", size: [0.4, 0.08, 0.1] }, pos: [0, -1.62, 0], color: "#fbbf24" } },
  ],
};
