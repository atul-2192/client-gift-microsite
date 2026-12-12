import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function useHeartGeometry(depth = 4) {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(5, 5)
    s.bezierCurveTo(5, 5, 4, 0, 0, 0)
    s.bezierCurveTo(-6, 0, -6, 7, -6, 7)
    s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19)
    s.bezierCurveTo(12, 15.4, 16, 11, 16, 7)
    s.bezierCurveTo(16, 7, 16, 0, 10, 0)
    s.bezierCurveTo(7, 0, 5, 5, 5, 5)
    const g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 2,
      bevelThickness: 2,
      curveSegments: 32,
    })
    g.center()
    g.rotateZ(Math.PI)
    g.scale(0.05, 0.05, 0.05)
    return g
  }, [depth])
}

function Heart({ position, scale = 1, color = '#ff4d6d', speed = 1 }) {
  const ref = useRef()
  const geo = useHeartGeometry()
  const offset = useMemo(() => Math.random() * Math.PI * 2, [])
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + offset
    ref.current.rotation.y = Math.sin(t * 0.6) * 0.6
    ref.current.rotation.x = Math.cos(t * 0.4) * 0.15
  })
  return (
    <Float speed={1.4 * speed} rotationIntensity={0.4} floatIntensity={1.6}>
      <mesh ref={ref} geometry={geo} position={position} scale={scale} castShadow>
        <meshPhysicalMaterial
          color={color}
          roughness={0.18}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          sheen={1}
          sheenColor="#ffd6e0"
          emissive={color}
          emissiveIntensity={0.35}
        />
      </mesh>
    </Float>
  )
}

function Petals({ count = 60 }) {
  const ref = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 16,
        y: Math.random() * 12 - 6,
        z: (Math.random() - 0.5) * 6 - 1,
        s: 0.08 + Math.random() * 0.1,
        v: 0.4 + Math.random() * 0.6,
        r: Math.random() * Math.PI,
      })),
    [count],
  )
  useFrame((_, dt) => {
    data.forEach((p, i) => {
      p.y -= p.v * dt
      p.r += dt * p.v
      if (p.y < -6) p.y = 6
      dummy.position.set(p.x + Math.sin(p.r) * 0.4, p.y, p.z)
      dummy.rotation.set(p.r, p.r * 0.7, p.r * 0.3)
      dummy.scale.set(p.s, p.s * 0.7, p.s * 0.12)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshStandardMaterial color="#ffb3c6" roughness={0.6} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

function Rig() {
  useFrame(({ camera, pointer, size }) => {
    const aspect = size.width / size.height
    const z = aspect < 1 ? 8 / Math.max(aspect, 0.45) * 0.75 : 8
    camera.position.z += (z - camera.position.z) * 0.1
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04
    camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.04
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function HeartScene() {
  return (
    <Canvas
      className="heart-canvas"
      camera={{ position: [0, 0, 8], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff0f3" />
      <pointLight position={[-5, -2, 3]} intensity={30} color="#ff8fab" />
      <pointLight position={[5, 2, -2]} intensity={20} color="#c77dff" />

      <Heart position={[0, 0.1, -2.5]} scale={2.4} color="#ff5c85" speed={0.8} />
      <Heart position={[-3.6, 1.6, -2]} scale={0.8} color="#ff8fab" speed={1.2} />
      <Heart position={[3.8, -1.4, -1.5]} scale={0.9} color="#c9184a" speed={1} />
      <Heart position={[3.2, 2.2, -3]} scale={0.55} color="#ffb3c6" speed={1.4} />
      <Heart position={[-3.4, -2, -1]} scale={0.6} color="#ff758f" speed={1.1} />

      <Petals />
      <Sparkles count={80} scale={[14, 8, 6]} size={3} speed={0.4} color="#ffd6e0" />
      <Rig />
    </Canvas>
  )
}
