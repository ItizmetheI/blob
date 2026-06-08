import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Points, PointMaterial, MeshDistortMaterial, CubeCamera } from '@react-three/drei'
import * as THREE from 'three'

function ParticleField({ scrollProgress, theme }) {
  const pointsRef = useRef()
  
  const [positions, colorsDark, colorsLight] = useMemo(() => {
    const count = 4000
    const pos = new Float32Array(count * 3)
    const colsD = new Float32Array(count * 3)
    const colsL = new Float32Array(count * 3)
    const color = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 50
      const y = (Math.random() - 0.5) * 50
      const z = (Math.random() - 0.5) * 30

      pos[i * 3] = x
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = z

      const mix = Math.random()
      
      // Dark theme colors: bright glowing cyan/white
      color.setHSL(0.5 + mix * 0.1, 0.5, 0.2 + mix * 0.8)
      colsD[i * 3] = color.r
      colsD[i * 3 + 1] = color.g
      colsD[i * 3 + 2] = color.b
      
      // Light theme colors: deep navy/obsidian
      color.setHSL(0.6 + mix * 0.1, 0.8, 0.05 + mix * 0.15)
      colsL[i * 3] = color.r
      colsL[i * 3 + 1] = color.g
      colsL[i * 3 + 2] = color.b
    }
    return [pos, colsD, colsL]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const time = state.clock.elapsedTime
    
    pointsRef.current.rotation.y = time * 0.05 + scrollProgress * Math.PI * 2
    pointsRef.current.rotation.x = scrollProgress * Math.PI * 0.5
    
    const scale = 1 + Math.sin(scrollProgress * Math.PI * 4) * 0.2
    pointsRef.current.scale.set(scale, scale, scale)
  })

  const activeColors = theme === 'dark' ? colorsDark : colorsLight

  return (
    <Points ref={pointsRef} positions={positions} colors={activeColors}>
      <PointMaterial
        transparent
        vertexColors
        size={0.06}
        sizeAttenuation={true}
        depthWrite={false}
        blending={theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </Points>
  )
}

function FloatingShapes({ scrollProgress, theme }) {
  const groupRef = useRef()
  
  useFrame((state) => {
    if (!groupRef.current) return
    const time = state.clock.elapsedTime
    groupRef.current.rotation.y = time * 0.1
    groupRef.current.position.y = Math.sin(time * 0.5) * 0.5 - scrollProgress * 15
  })

  const wireColor = theme === 'dark' ? '#ffffff' : '#030303'
  const emissiveColor = theme === 'dark' ? '#222222' : '#000000'
  const dimColor = theme === 'dark' ? '#888888' : '#333333'

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={2} floatIntensity={2}>
        <mesh position={[4, 0, -5]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshStandardMaterial color={wireColor} wireframe emissive={emissiveColor} emissiveIntensity={0.5} />
        </mesh>
      </Float>
      <Float speed={1.5} rotationIntensity={1.5} floatIntensity={2}>
        <mesh position={[-5, -2, -8]}>
          <icosahedronGeometry args={[2, 0]} />
          <meshStandardMaterial color={dimColor} wireframe opacity={0.3} transparent />
        </mesh>
      </Float>
      <Float speed={1} rotationIntensity={1} floatIntensity={3}>
        <mesh position={[0, 5, -10]}>
          <torusGeometry args={[2, 0.1, 16, 100]} />
          <meshStandardMaterial color={wireColor} wireframe opacity={0.1} transparent />
        </mesh>
      </Float>
    </group>
  )
}

function LiquidBlob({ scrollProgress }) {
  const groupRef = useRef()
  const meshRef = useRef()
  const materialRef = useRef()

  useFrame((state) => {
    if (!groupRef.current || !meshRef.current || !materialRef.current) return
    const time = state.clock.elapsedTime
    
    // Smooth interaction with pointer
    const targetDistort = 0.4 + (Math.abs(state.pointer.x) + Math.abs(state.pointer.y)) * 0.3
    materialRef.current.distort = THREE.MathUtils.lerp(materialRef.current.distort, targetDistort, 0.1)

    // Make the blob slightly look at or follow the pointer
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, state.pointer.y * 0.5, 0.05)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, state.pointer.x * 0.5, 0.05)

    meshRef.current.rotation.x = time * 0.2
    meshRef.current.rotation.y = time * 0.3

    let targetX = 0
    let targetY = 0
    let targetZ = 0
    let targetScale = 1

    if (scrollProgress < 0.25) {
      targetX = 4
      targetY = 1
      targetZ = -2
      targetScale = 1.2
    } else if (scrollProgress >= 0.25 && scrollProgress < 0.6) {
      const localProgress = (scrollProgress - 0.25) / 0.35
      targetX = 4 - localProgress * 8
      targetY = 1 - localProgress * 2
      targetZ = -2 - localProgress * 2
      targetScale = 1.2 + localProgress * 0.8
    } else {
      const localProgress = (scrollProgress - 0.6) / 0.4
      targetX = -4 + localProgress * 4
      targetY = -1 - localProgress * 2
      targetZ = -4 + localProgress * 2
      targetScale = 2 - localProgress * 0.5
    }

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, 0.05)
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05)
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.05)
    
    const currentScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.05)
    groupRef.current.scale.set(currentScale, currentScale, currentScale)
  })

  // Using CubeCamera so it physically reflects the surrounding particles and environment
  return (
    <group ref={groupRef}>
      <CubeCamera resolution={256} frames={Infinity} near={0.1} far={100}>
        {(texture) => (
          <mesh ref={meshRef}>
            <icosahedronGeometry args={[1.5, 64]} />
            <MeshDistortMaterial
              ref={materialRef}
              color="#ffffff"
              envMap={texture}
              envMapIntensity={2.5}
              clearcoat={1}
              clearcoatRoughness={0}
              metalness={1}
              roughness={0}
              distort={0.4}
              speed={2.5}
            />
          </mesh>
        )}
      </CubeCamera>
    </group>
  )
}

export default function Scene({ scrollProgress, theme }) {
  const fogColor = theme === 'dark' ? '#030303' : '#f4f4f5'

  return (
    <Canvas camera={{ position: [0, 0, 10], fov: 45 }} gl={{ antialias: false, alpha: true }}>
      <ambientLight intensity={theme === 'dark' ? 0.5 : 1.2} />
      <directionalLight position={[10, 10, 5]} intensity={theme === 'dark' ? 2 : 1} />
      
      <ParticleField scrollProgress={scrollProgress} theme={theme} />
      <FloatingShapes scrollProgress={scrollProgress} theme={theme} />
      <LiquidBlob scrollProgress={scrollProgress} />
      <Environment preset="city" />
      
      {/* Fog color syncs with theme */}
      <fog attach="fog" args={[fogColor, 5, 30]} />
    </Canvas>
  )
}
