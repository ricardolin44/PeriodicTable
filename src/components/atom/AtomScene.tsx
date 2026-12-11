'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Euler, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { atomLayout, fitDistance, nucleonPacking, protonSlots, type AtomLayout } from './atomModel';

export interface AtomColors {
  electron: string;
  orbit: string;
  proton: string;
  neutron: string;
}

export interface AtomSceneProps {
  shells: number[];
  protons: number;
  neutrons: number;
  colors: AtomColors;
  /** Animate continuously; otherwise draw only when something changes. */
  playing: boolean;
  onReady?: () => void;
}

const FOV = 24;
const DEFAULT_PITCH = 0.42;
const MIN_PITCH = -1.2;
const MAX_PITCH = 1.45;
const DRAG_SPEED = 0.008;
const MAX_DELTA = 1 / 20;

interface View {
  yaw: number;
  pitch: number;
  dragging: boolean;
}

/** Rotate the atom by dragging. Touch only turns it sideways, so vertical swipes still scroll. */
function useDragToRotate(view: RefObject<View>) {
  const gl = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);

  useEffect(() => {
    const canvas = gl.domElement;
    let pointer: { id: number; x: number; y: number; touch: boolean } | null = null;

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || pointer) return;
      pointer = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        touch: event.pointerType === 'touch',
      };
      canvas.setPointerCapture(event.pointerId);
      view.current.dragging = true;
      canvas.style.cursor = 'grabbing';
    };
    const move = (event: PointerEvent) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const v = view.current;
      v.yaw += (event.clientX - pointer.x) * DRAG_SPEED;
      if (!pointer.touch) {
        const pitch = v.pitch + (event.clientY - pointer.y) * DRAG_SPEED;
        v.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, pitch));
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      invalidate();
    };
    const up = (event: PointerEvent) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      pointer = null;
      view.current.dragging = false;
      canvas.style.cursor = '';
    };

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
    };
  }, [gl, invalidate, view]);
}

function Nucleus({
  protons,
  neutrons,
  radius,
  colors,
}: {
  protons: number;
  neutrons: number;
  radius: number;
  colors: AtomColors;
}) {
  const protonMesh = useRef<InstancedMesh>(null);
  const neutronMesh = useRef<InstancedMesh>(null);
  const total = Math.max(1, protons + neutrons);
  const { positions, sphereRadius } = useMemo(() => nucleonPacking(total), [total]);
  const slots = useMemo(() => protonSlots(protons, total), [protons, total]);
  const protonCount = slots.filter(Boolean).length;

  useLayoutEffect(() => {
    const matrix = new Matrix4();
    const scale = new Vector3().setScalar(sphereRadius * radius);
    const rotation = new Quaternion();
    let p = 0;
    let n = 0;
    positions.forEach((position, k) => {
      matrix.compose(new Vector3(...position).multiplyScalar(radius), rotation, scale);
      if (slots[k]) protonMesh.current?.setMatrixAt(p++, matrix);
      else neutronMesh.current?.setMatrixAt(n++, matrix);
    });
    if (protonMesh.current) protonMesh.current.instanceMatrix.needsUpdate = true;
    if (neutronMesh.current) neutronMesh.current.instanceMatrix.needsUpdate = true;
  }, [positions, slots, sphereRadius, radius]);

  return (
    <group>
      <instancedMesh
        key={`p${protonCount}`}
        ref={protonMesh}
        args={[undefined, undefined, Math.max(1, protonCount)]}
        count={protonCount}
      >
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={colors.proton} roughness={0.45} metalness={0.05} />
      </instancedMesh>
      <instancedMesh
        key={`n${total - protonCount}`}
        ref={neutronMesh}
        args={[undefined, undefined, Math.max(1, total - protonCount)]}
        count={total - protonCount}
      >
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={colors.neutron} roughness={0.55} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}

function Shell({
  shell,
  electronRadius,
  colors,
  spinnersRef,
  index,
}: {
  shell: AtomLayout['shells'][number];
  electronRadius: number;
  colors: AtomColors;
  spinnersRef: RefObject<(Group | null)[]>;
  index: number;
}) {
  const tilt = useMemo(
    () =>
      new Euler(
        shell.tilt * Math.cos(shell.tiltAzimuth),
        0,
        shell.tilt * Math.sin(shell.tiltAzimuth)
      ),
    [shell.tilt, shell.tiltAzimuth]
  );
  return (
    <group rotation={tilt}>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[shell.radius, 0.0045, 6, 160]} />
        <meshBasicMaterial color={colors.orbit} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <group
        ref={group => {
          spinnersRef.current[index] = group;
        }}
        rotation-y={index * 0.7}
      >
        {Array.from({ length: shell.electrons }, (_, k) => {
          const angle = (2 * Math.PI * k) / shell.electrons;
          return (
            <mesh
              key={k}
              position={[Math.cos(angle) * shell.radius, 0, Math.sin(angle) * shell.radius]}
              scale={electronRadius}
            >
              <sphereGeometry args={[1, 16, 12]} />
              <meshBasicMaterial color={colors.electron} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Atom({ shells, protons, neutrons, colors, playing }: Omit<AtomSceneProps, 'onReady'>) {
  const layout = useMemo(() => atomLayout(shells, protons + neutrons), [shells, protons, neutrons]);
  const pitchGroup = useRef<Group>(null);
  const yawGroup = useRef<Group>(null);
  const spinners = useRef<(Group | null)[]>([]);
  const view = useRef<View>({ yaw: 0.4, pitch: DEFAULT_PITCH, dragging: false });
  const camera = useThree(state => state.camera);
  const size = useThree(state => state.size);
  const invalidate = useThree(state => state.invalidate);

  useDragToRotate(view);

  // Redraw once whenever the atom, its colours or the canvas size change.
  useEffect(() => invalidate(), [layout, colors, size, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, MAX_DELTA);
    const v = view.current;
    if (playing) {
      if (!v.dragging) v.yaw += delta * 0.12;
      layout.shells.forEach((shell, i) => {
        const spinner = spinners.current[i];
        if (spinner) spinner.rotation.y -= shell.speed * delta;
      });
    }
    pitchGroup.current?.rotation.set(v.pitch, 0, 0);
    yawGroup.current?.rotation.set(0, v.yaw, 0);

    const distance = fitDistance(
      size.width / Math.max(1, size.height),
      (FOV * Math.PI) / 180,
      v.pitch,
      layout
    );
    if (Math.abs(camera.position.z - distance) > 1e-4) {
      camera.position.set(0, 0, distance);
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={pitchGroup}>
      <group ref={yawGroup}>
        <Nucleus
          protons={protons}
          neutrons={neutrons}
          radius={layout.nucleusRadius}
          colors={colors}
        />
        {layout.shells.map((shell, i) => (
          <Shell
            key={i}
            index={i}
            shell={shell}
            electronRadius={layout.electronRadius}
            colors={colors}
            spinnersRef={spinners}
          />
        ))}
      </group>
    </group>
  );
}

/** The WebGL canvas. Loaded on demand by Atom3D, so three.js stays out of the main bundle. */
export default function AtomScene({ onReady, ...props }: AtomSceneProps) {
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={props.playing ? 'always' : 'demand'}
      camera={{ fov: FOV, near: 0.1, far: 50, position: [0, 0, 6] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
      onCreated={() => onReady?.()}
    >
      {/* three.js r155 stopped scaling light intensities by π; these keep the earlier brightness. */}
      <ambientLight intensity={0.6 * Math.PI} />
      <directionalLight position={[-2, 3, 4]} intensity={1.5 * Math.PI} />
      <Atom {...props} />
    </Canvas>
  );
}
