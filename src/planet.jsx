import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, useFBX, useTexture, Stars, Float, OrbitControls, MeshDistortMaterial, Sphere, Environment } from '@react-three/drei';
import * as THREE from 'three';

// ─── Space Station (central, slowly self-rotating) ───────────────────────────
function SpaceStation() {
  const fbx = useFBX('/models/space-station1/source/p_887_spaceStation.fbx');

  // Load high-resolution mapped textures
  const [diffuse, emission, metalness, normal, roughness] = useTexture([
    '/models/space-station1/textures/MergedBake_Bake1_PBR_Diffuse.png',
    '/models/space-station1/textures/MergedBake_Bake1_PBR_Emission.png',
    '/models/space-station1/textures/MergedBake_Bake1_PBR_Metalness.png',
    '/models/space-station1/textures/MergedBake_Bake1_PBR_Normal.png',
    '/models/space-station1/textures/MergedBake_Bake1_PBR_Roughness.png',
  ]);

  const ref = useRef();

  // Clone scene so it doesn't conflict with other instances
  const cloned = React.useMemo(() => {
    const c = fbx.clone(true);

    // Explicitly set correct color formats
    diffuse.colorSpace = THREE.SRGBColorSpace;
    emission.colorSpace = THREE.SRGBColorSpace;

    // Overcharge the materials with PBR maps to achieve cyberpunk glow
    c.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;

        // Discard native FBX materials and enforce highly-optimized PBR mapping
        node.material = new THREE.MeshStandardMaterial({
          map: diffuse,
          emissiveMap: emission,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 6.0,  // Mega-glow for cyberpunk blue/red lights
          metalnessMap: metalness,
          roughnessMap: roughness,
          normalMap: normal,
          envMapIntensity: 2.0    // Metallic environmental reflections
        });
      }
    });
    return c;
  }, [fbx, diffuse, emission, metalness, normal, roughness]);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.12;  // Majestic spin
      ref.current.rotation.z = 0.1;           // Slight tilt
    }
  });

  return (
    <primitive
      ref={ref}
      object={cloned}
      scale={0.008}           // Adjust for massive FBX raw scale - increased for dramatic size
      position={[2.0, -0.5, 0]}
    />
  );
}

// ─── Planet orbiting the station ─────────────────────────────────────────────
function OrbitingPlanet() {
  const groupRef = useRef();   // orbit pivot (rotates around Y)
  const planetRef = useRef();   // planet self-rotation
  const wireRef = useRef();

  useFrame((state, delta) => {
    // Orbit around the station
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.22;   // orbit speed
      // Slight tilt so orbit isn't perfectly horizontal
      groupRef.current.rotation.x = 0.18;
    }
    // Planet self-spin
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.35;
    }
    if (wireRef.current) {
      wireRef.current.rotation.y -= delta * 0.18;
      wireRef.current.rotation.x += delta * 0.09;
    }
  });

  // Orbital radius relative to station
  const R = 6.8;

  return (
    <group ref={groupRef} position={[1.5, -0.5, 0]}>
      {/* The planet sits at radius R from centre */}
      <group position={[R, 0, 0]}>
        <Float speed={2.2} rotationIntensity={0.5} floatIntensity={0.6}>
          {/* Solid glowing sphere */}
          <Sphere ref={planetRef} args={[0.9, 64, 64]}>
            <MeshDistortMaterial
              color="#D4AF37"
              distort={0.32}
              speed={1.8}
              roughness={0.15}
              metalness={0.98}
              emissive="#C8960C"
              emissiveIntensity={0.8}
              transparent
              opacity={0.85}
            />
          </Sphere>

          {/* Wireframe shell */}
          <Sphere ref={wireRef} args={[1.05, 24, 24]}>
            <meshStandardMaterial
              color="#D4AF37"
              wireframe
              transparent
              opacity={0.12}
            />
          </Sphere>

          {/* Inner glow */}
          <Sphere args={[0.85, 32, 32]}>
            <meshBasicMaterial
              color="#FFD700"
              transparent
              opacity={0.18}
              side={THREE.BackSide}
            />
          </Sphere>
        </Float>
      </group>

      {/* Orbit ring (visible faint line) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R, 0.015, 8, 120]} />
        <meshBasicMaterial color="#D4AF37" transparent opacity={0.25} />
      </mesh>

      {/* Tiny orbit trail dots */}
      {Array.from({ length: 40 }).map((_, i) => {
        const angle = (i / 40) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * R,
              0,
              Math.sin(angle) * R,
            ]}
          >
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial
              color="#FFD700"
              transparent
              opacity={0.4 - (i / 40) * 0.35}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// ─── Nebula-style ambient glow cloud ─────────────────────────────────────────
function NebulaGlow() {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.015;
  });
  return (
    <group ref={ref}>
      {[
        { pos: [3, 1, -2], color: '#D4AF37', scale: 4.5, op: 0.055 },
        { pos: [-2, -1, 1], color: '#8A9A86', scale: 5.0, op: 0.045 },
        { pos: [0, 2.5, 1], color: '#FFD700', scale: 3.5, op: 0.06 },
        { pos: [-3, 0.5, -1], color: '#C8960C', scale: 4.0, op: 0.04 },
      ].map((n, i) => (
        <Sphere key={i} args={[1, 16, 16]} scale={n.scale} position={n.pos}>
          <meshBasicMaterial color={n.color} transparent opacity={n.op} side={THREE.BackSide} />
        </Sphere>
      ))}
    </group>
  );
}

// ─── Fallback while model loads ───────────────────────────────────────────────
function StationFallback() {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.06;
  });
  return (
    <group ref={ref}>
      {/* Cross-shaped placeholder */}
      {[
        [3.2, 0, 0], [-3.2, 0, 0], [0, 0, 3.2], [0, 0, -3.2],
      ].map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.4, 0.25, 0.25]} />
          <meshStandardMaterial color="#8A9A86" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      <mesh>
        <torusGeometry args={[0.8, 0.12, 16, 60]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.1} emissive="#C8960C" emissiveIntensity={0.4} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.25, 0.25, 1.6, 32]} />
        <meshStandardMaterial color="#483C32" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

// ─── Main exported component ──────────────────────────────────────────────────
export default function PlanetBackground() {
  return (
    <div className="fixed inset-0 -z-10 w-full h-full pointer-events-none bg-[#020617]">
      <Canvas
        shadows
        camera={{ position: [0, 4, 15], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        className="w-full h-full"
      >
        {/* ── Lighting ── */}
        <ambientLight intensity={0.6} />

        {/* Key light — warm sunlight from upper-right */}
        <directionalLight
          position={[12, 10, 6]}
          intensity={3.5}
          color="#fff8e7"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />

        {/* Fill light — cool blue-grey from lower-left */}
        <directionalLight position={[-8, -4, -4]} intensity={1.5} color="#a8b8d0" />

        {/* Gold rim light for the station */}
        <pointLight position={[2, 4, 2]} intensity={4.5} color="#FFD700" distance={25} decay={2} />

        {/* Engine-glow from below */}
        <pointLight position={[2, -4, 0]} intensity={3.0} color="#D4AF37" distance={18} decay={2} />

        {/* Distant blue-purple fill for nebula feel */}
        <pointLight position={[-6, 2, -5]} intensity={2.2} color="#6070c0" distance={30} decay={2} />

        {/* ── Scene objects ── */}
        <NebulaGlow />

        <Suspense fallback={<StationFallback />}>
          {/* Environment map is required to make glossy metallic PBR materials reflect correctly in dark scenes */}
          <Environment preset="city" />
          <SpaceStation />
        </Suspense>

        <OrbitingPlanet />

        {/* Dense deep star field */}
        <Stars radius={140} depth={80} count={6000} factor={4.5} saturation={0.3} fade speed={0.4} />

        {/* Subtle auto-drift — very slow so dashboard stays readable */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.25}
          target={[1.5, -0.5, 0]}
          minPolarAngle={Math.PI / 3.5}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  );
}

// Preload both models
useFBX.preload('/models/space-station1/source/p_887_spaceStation.fbx');
useGLTF.preload('/models/Planet.glb');