"use client";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Grid, Html, OrbitControls, Sparkles } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { Domain, Part, Placed, Shape } from "@/domains/types";
import { money, mins } from "@/lib/format";

function Geo({ s }: { s: Shape }) {
  return s.t === "box" ? <boxGeometry args={s.size} /> : <cylinderGeometry args={[s.r, s.r, s.h, 32]} />;
}
// منطقة لمس أكبر من الجزء الصغير (مهم للموبايل). السُمك (z) ثابت عشان متحجبش اللي وراها.
function HitGeo({ s }: { s: Shape }) {
  if (s.t === "box") return <boxGeometry args={[Math.max(s.size[0], 0.4), Math.max(s.size[1], 0.4), s.size[2]]} />;
  const r = Math.max(s.r, 0.32);
  return <cylinderGeometry args={[r, r, s.h, 24]} />;
}

function Shell({ item, xray, accent }: { item: Placed; xray: boolean; accent: string }) {
  return (
    <mesh position={item.pos} onClick={xray ? undefined : (e) => e.stopPropagation()}>
      <Geo s={item.shape} />
      <meshPhysicalMaterial color={item.color} roughness={0.35} metalness={0.7}
        transparent opacity={xray ? 0.08 : 1} depthWrite={!xray} />
      {xray && <Edges color={accent} threshold={15} />}
    </mesh>
  );
}

type PieceProps = { part: Part; accent: string; xray: boolean; selected: boolean; onPick: () => void };

function Piece({ part, accent, xray, selected, onPick }: PieceProps) {
  const item = part.model;
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);

  useEffect(() => () => { document.body.style.cursor = "auto"; }, []);

  // الجزء المختار "يطلع لبره" بحركة ناعمة مستقلة عن سرعة الفريمات
  useFrame((_, dt) => {
    const g = ref.current;
    if (g) g.position.z = THREE.MathUtils.damp(g.position.z, item.pos[2] + (selected ? 1.6 : 0), 6, dt);
  });

  const dim = xray && !selected;
  return (
    <group ref={ref} position={item.pos} rotation={item.rot ?? [0, 0, 0]}>
      <mesh>
        <Geo s={item.shape} />
        <meshPhysicalMaterial
          color={selected ? accent : item.color}
          emissive={selected || hover ? accent : "#000000"}
          emissiveIntensity={selected ? 1.5 : hover ? 0.7 : 0}
          roughness={0.3} metalness={0.6}
          transparent={dim} opacity={dim ? 0.55 : 1}
        />
        <Edges color={selected || hover ? "#ffffff" : accent} threshold={15} />
      </mesh>
      <mesh
        name={part.id}
        onClick={(e) => { e.stopPropagation(); onPick(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = "auto"; }}
      >
        <HitGeo s={item.shape} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {selected && (
        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div dir="rtl" style={{ transform: "translateY(-135%)", borderColor: accent }}
            className="rise flex min-w-28 flex-col items-center gap-0.5 rounded-xl border bg-black/70 px-3 py-1.5 text-center text-white backdrop-blur">
            <span className="text-sm font-semibold">{part.name}</span>
            <span className="num text-xs text-white/70">{money(part.price)} ج، {mins(part.minutes)}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// مستوى بيمسح المجسم لفوق وتحت: بيدّي إحساس الأشعة
function ScanPlane({ accent, floorY, height }: { accent: string; floorY: number; height: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = floorY + (Math.sin(clock.elapsedTime * 0.7) * 0.5 + 0.5) * height;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[7, 7]} />
      <meshBasicMaterial color={accent} transparent opacity={0.08} side={THREE.DoubleSide}
        depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

export type SceneProps = { domain: Domain; selected: string[]; xray: boolean; onToggle: (id: string) => void };

function Model({ domain, selected, xray, onToggle }: SceneProps) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const o = g.current;
    if (!o) return;
    o.scale.setScalar(THREE.MathUtils.damp(o.scale.x, 1, 5, dt)); // ظهور تدريجي
    o.position.y = Math.sin(clock.elapsedTime * 1.2) * 0.04; // طفو خفيف
  });
  return (
    <group ref={g} scale={0.001}>
      {domain.shell.map((s, i) => <Shell key={i} item={s} xray={xray} accent={domain.accent} />)}
      {domain.parts.map((p) => (
        <Piece key={p.id} part={p} accent={domain.accent} xray={xray}
          selected={selected.includes(p.id)} onPick={() => onToggle(p.id)} />
      ))}
    </group>
  );
}

export default function Scene(props: SceneProps) {
  const { domain, selected, xray } = props;
  // المكوّن ده client-only (ssr:false) فـ window موجود
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ty = domain.floorY + domain.height / 2;

  return (
    <Canvas
      dpr={[1, 1.5]} // سقف الدقة: أكبر توفير للأداء على الموبايل
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, ty + 0.6, domain.distance], fov: 40 }}
      aria-label={`مجسم ثلاثي الأبعاد: ${domain.label}`}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <pointLight position={[-3, -1, 3]} intensity={30} color={domain.accent} />
      <Grid position={[0, domain.floorY, 0]} args={[20, 20]} infiniteGrid
        cellSize={0.5} cellThickness={0.6} cellColor={domain.accent}
        sectionSize={2.5} sectionThickness={1.1} sectionColor={domain.accent}
        fadeDistance={14} fadeStrength={1.6} />
      {!calm && <Sparkles count={45} scale={[7, 5, 7]} size={2} speed={0.25} color={domain.accent} opacity={0.6} position={[0, ty, 0]} />}
      {xray && !calm && <ScanPlane accent={domain.accent} floorY={domain.floorY} height={domain.height} />}
      <Model {...props} />
      <OrbitControls enablePan={false} minDistance={3} maxDistance={12} target={[0, ty, 0]}
        maxPolarAngle={Math.PI * 0.62} autoRotate={!calm && selected.length === 0} autoRotateSpeed={1.1} />
    </Canvas>
  );
}
