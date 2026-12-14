"use client";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef, useState } from "react";
import type { Domain, Placed, Shape } from "@/domains/types";

const noRay = () => null; // يخلي الهيكل الشفاف "مش موجود" للضغط

function Geo({ s }: { s: Shape }) {
  return s.t === "box" ? <boxGeometry args={s.size} /> : <cylinderGeometry args={[s.r, s.r, s.h, 32]} />;
}

function Shell({ item, xray }: { item: Placed; xray: boolean }) {
  return (
    <mesh position={item.pos} raycast={xray ? noRay : THREE.Mesh.prototype.raycast}>
      <Geo s={item.shape} />
      <meshPhysicalMaterial
        color={item.color} roughness={0.35} metalness={0.7}
        transparent opacity={xray ? 0.12 : 1} depthWrite={!xray}
      />
    </mesh>
  );
}

type PieceProps = {
  name: string; item: Placed; accent: string; xray: boolean;
  selected: boolean; onPick: () => void;
};

function Piece({ name, item, accent, xray, selected, onPick }: PieceProps) {
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);

  // الجزء المختار "يطلع لبره" بحركة ناعمة (damp مستقل عن سرعة الفريمات)
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.position.z = THREE.MathUtils.damp(g.position.z, item.pos[2] + (selected ? 1.6 : 0), 6, dt);
  });

  const glow = selected ? 1.4 : hover ? 0.6 : 0;
  return (
    <group ref={ref} position={item.pos} rotation={item.rot ?? [0, 0, 0]}>
      <mesh
        name={name}
        onClick={(e) => { e.stopPropagation(); onPick(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = "auto"; }}
      >
        <Geo s={item.shape} />
        <meshPhysicalMaterial
          color={selected ? accent : item.color}
          emissive={selected || hover ? accent : "#000000"}
          emissiveIntensity={glow}
          roughness={0.3} metalness={0.6}
          transparent={xray && !selected} opacity={xray && !selected ? 0.6 : 1}
        />
      </mesh>
    </group>
  );
}

function Model(props: Omit<SceneProps, "onToggle"> & { onToggle: (id: string) => void }) {
  const { domain, selected, xray, onToggle } = props;
  const g = useRef<THREE.Group>(null);
  // ظهور تدريجي لما المجال يتغير (Scene بيتعمله remount بـ key)
  useFrame((_, dt) => {
    if (g.current) g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, 1, 5, dt));
  });
  return (
    <group ref={g} scale={0.001}>
      {domain.shell.map((s, i) => <Shell key={i} item={s} xray={xray} />)}
      {domain.parts.map((p) => (
        <Piece key={p.id} name={p.id} item={p.model} accent={domain.accent} xray={xray}
          selected={selected.includes(p.id)} onPick={() => onToggle(p.id)} />
      ))}
    </group>
  );
}

export type SceneProps = {
  domain: Domain; selected: string[]; xray: boolean; onToggle: (id: string) => void;
};

export default function Scene(props: SceneProps) {
  const { domain, selected } = props;
  return (
    <Canvas
      dpr={[1, 1.5]} // سقف الدقة: أكبر توفير للأداء على الموبايلات
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, domain.distance], fov: 40 }}
      aria-label={`مجسم ثلاثي الأبعاد: ${domain.label}`}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <pointLight position={[-3, -2, 3]} intensity={25} color={domain.accent} />
      <Model {...props} />
      <OrbitControls
        enablePan={false} minDistance={3} maxDistance={12}
        autoRotate={selected.length === 0} autoRotateSpeed={1.2}
      />
    </Canvas>
  );
}
