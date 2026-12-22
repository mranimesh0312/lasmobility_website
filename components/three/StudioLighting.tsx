"use client";

import { Environment, Lightformer } from "@react-three/drei";
import type { LightingMode } from "@/stores/experienceStore";
import { PALETTE } from "@/lib/palette";

interface Props {
  mode: LightingMode;
  /** Environment cube size: 256 on capable devices, 128 below. */
  resolution?: number;
  /** Brand accent used for the rim light and the low strips. */
  accent?: string;
  /** Overhead pool of light on the floor around the car. */
  pool?: boolean;
}

/**
 * Automotive studio lighting, built in code (no HDRI download). Lightformers
 * are rendered once into an environment map: a long overhead softbox with two
 * crisp ceiling strips draws the highlights along the bonnet, roof and
 * shoulders, tall side panels fill the flanks, and low teal strips put the
 * brand colour into the sills and wheels. A warm key and a teal rim light add
 * direct speculars the environment cannot. Keyed by mode so switching
 * day/night re-bakes the map (frames=1 renders it only once).
 */
export default function StudioLighting({ mode, resolution = 256, accent = PALETTE.accent, pool = true }: Props) {
  const day = mode === "day";
  const k = day ? 1 : 0.16;
  return (
    <>
      <ambientLight intensity={day ? 0.18 : 0.05} />
      {/* key: front right, slightly warm */}
      <directionalLight position={[6, 7, 5]} intensity={day ? 1.5 : 0.25} color="#FFF3E6" />
      {/* rim: a teal spot from behind left, tight enough to stay on the car and
          the floor just around it (a wide rim light sheens the whole floor) */}
      <spotLight position={[-6.5, 3.6, -6]} angle={0.36} penumbra={0.9} decay={2} distance={30} intensity={day ? 230 : 300} color={accent} />
      {pool && <spotLight position={[0.5, 9, 0.5]} angle={0.5} penumbra={1} decay={2} distance={26} intensity={day ? 130 : 40} color="#F2F6FA" />}
      <Environment key={`${mode}-${accent}-${resolution}`} resolution={resolution} frames={1}>
        <color attach="background" args={[day ? "#12151A" : "#050607"]} />
        {/* a faint floor bounce so the lower body never reflects pure black */}
        <Lightformer form="rect" intensity={day ? 0.4 : 0.06} color="#8A93A0" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[40, 40, 1]} />
        {/* overhead softbox along the car, flanked by two crisp strips */}
        <Lightformer form="rect" intensity={3 * k} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={9 * k + (day ? 0 : 1.2)} position={[0, 5.4, 3.3]} rotation-x={Math.PI / 2} scale={[14, 0.28, 1]} />
        <Lightformer form="rect" intensity={9 * k + (day ? 0 : 1.2)} position={[0, 5.4, -3.3]} rotation-x={Math.PI / 2} scale={[14, 0.28, 1]} />
        {/* tall side panels for the flanks */}
        <Lightformer form="rect" intensity={4.6 * k} position={[0, 2.6, 7.5]} target={[0, 0.8, 0]} scale={[17, 3.4, 1]} />
        <Lightformer form="rect" intensity={3.2 * k} position={[0, 2.6, -7.5]} target={[0, 0.8, 0]} scale={[17, 3.4, 1]} />
        {/* front and rear fills */}
        <Lightformer form="rect" intensity={3 * k} position={[9, 2.6, 0]} target={[0, 0.8, 0]} scale={[5, 2.4, 1]} />
        <Lightformer form="rect" intensity={1.6 * k} position={[-9, 2.2, 0]} target={[0, 0.8, 0]} scale={[5, 1.6, 1]} />
        {/* brand accents: low strips either side and a ring for wheel sparkle */}
        <Lightformer form="rect" color={accent} intensity={day ? 3 : 3.6} position={[0, 0.45, 7]} target={[0, 0.45, 0]} scale={[16, 0.22, 1]} />
        <Lightformer form="rect" color={accent} intensity={day ? 2 : 3} position={[0, 0.45, -7]} target={[0, 0.45, 0]} scale={[16, 0.22, 1]} />
        <Lightformer form="ring" color={accent} intensity={day ? 2.4 : 3} position={[6, 3.2, 6]} target={[0, 0.6, 0]} scale={1.8} />
        <Lightformer form="circle" intensity={day ? 9 : 2} position={[7, 4.5, -3]} target={[0, 0.6, 0]} scale={0.9} />
        <Lightformer form="circle" intensity={day ? 6 : 1.5} position={[-5, 5, 5]} target={[0, 0.6, 0]} scale={0.7} />
      </Environment>
    </>
  );
}
