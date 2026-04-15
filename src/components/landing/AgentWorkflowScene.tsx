"use client";

import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Sphere,
  MeshDistortMaterial,
  Float,
  Html,
  QuadraticBezierLine,
} from "@react-three/drei";
import * as THREE from "three";
import {
  LinkedInIcon,
  InstagramIcon,
} from "./SocialIcons";
import {
  Sparkles,
  Mail,
  MessageSquare,
  Calendar,
  Table,
} from "lucide-react";

// Custom SVG for WhatsApp
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-11.7 8.38 8.38 0 0 1 3.8.9L21 3z" />
  </svg>
);

// Custom SVG for Google Sheets (Table)
const SheetsIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <line x1="3" x2="21" y1="9" y2="9" />
    <line x1="3" x2="21" y1="15" y2="15" />
    <line x1="9" x2="9" y1="3" y2="21" />
  </svg>
);

// Platform node definitions
const platforms = [
  {
    name: "LinkedIn",
    icon: LinkedInIcon,
    color: "#0A66C2",
    orbitRadius: 4.5,
    orbitSpeed: 0.12,
    orbitOffset: 0,
  },
  {
    name: "WhatsApp",
    icon: WhatsAppIcon,
    color: "#25D366",
    orbitRadius: 4.2,
    orbitSpeed: 0.15,
    orbitOffset: 1.2,
  },
  {
    name: "Instagram",
    icon: InstagramIcon,
    color: "#E4405F",
    orbitRadius: 4.8,
    orbitSpeed: 0.1,
    orbitOffset: 2.5,
  },
  {
    name: "Gmail",
    icon: Mail,
    color: "#EA4335",
    orbitRadius: 4.0,
    orbitSpeed: 0.18,
    orbitOffset: 3.8,
  },
  {
    name: "Google Sheets",
    icon: SheetsIcon,
    color: "#34A853",
    orbitRadius: 4.6,
    orbitSpeed: 0.08,
    orbitOffset: 4.5,
  },
  {
    name: "Google Calendar",
    icon: Calendar,
    color: "#4285F4",
    orbitRadius: 4.3,
    orbitSpeed: 0.13,
    orbitOffset: 5.5,
  },
];

// Central AI Agent hub
function AIAgent() {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.4;
      meshRef.current.rotation.z = state.clock.getElapsedTime() * 0.2;
    }
    if (glowRef.current) {
      const s = 1.1 + Math.sin(state.clock.getElapsedTime() * 2) * 0.1;
      glowRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group>
      <Float speed={3} rotationIntensity={1} floatIntensity={1}>
        {/* Core sphere with distortion */}
        <Sphere ref={meshRef} args={[1.2, 64, 64]}>
          <MeshDistortMaterial
            color="#6366f1"
            attach="material"
            distort={0.5}
            speed={2}
            roughness={0.1}
            metalness={0.9}
            emissive="#4338ca"
            emissiveIntensity={1}
          />
        </Sphere>
        
        {/* Outer glow sphere */}
        <Sphere ref={glowRef} args={[1.3, 32, 32]}>
          <meshStandardMaterial
            color="#818cf8"
            transparent
            opacity={0.3}
            wireframe
          />
        </Sphere>

        {/* Center icon */}
        <Html center transform distanceFactor={8}>
          <div className="flex size-12 items-center justify-center rounded-full bg-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.5)] backdrop-blur-md">
            <Sparkles className="size-6 text-white" />
          </div>
        </Html>
      </Float>
    </group>
  );
}

// Connection line that pulses with data transfer
function ActiveConnection({
  start,
  end,
  color,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
}) {
  const lineRef = useRef<any>(null);

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.material.dashOffset = state.clock.getElapsedTime() * -0.5;
    }
  });

  return (
    <QuadraticBezierLine
      ref={lineRef}
      start={start}
      end={end}
      mid={[
        (start[0] + end[0]) / 2,
        (start[1] + end[1]) / 2 + 1,
        (start[2] + end[2]) / 2,
      ]}
      color={color}
      lineWidth={1.5}
      transparent
      opacity={0.4}
      dashed
      dashScale={5}
      dashSize={0.5}
    />
  );
}

// Platform node with icon
function PlatformNode({
  platform,
  onUpdatePosition,
}: {
  platform: (typeof platforms)[0];
  onUpdatePosition: (pos: [number, number, number]) => void;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const [currentPos, setCurrentPos] = useState<[number, number, number]>([0, 0, 0]);

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime() * platform.orbitSpeed + platform.orbitOffset;
      const x = Math.cos(t) * platform.orbitRadius;
      const z = Math.sin(t) * platform.orbitRadius;
      const y = Math.sin(t * 2) * 0.5;
      
      meshRef.current.position.set(x, y, z);
      const newPos: [number, number, number] = [x, y, z];
      setCurrentPos(newPos);
      onUpdatePosition(newPos);
    }
  });

  return (
    <group ref={meshRef}>
      {/* Small base sphere */}
      <Sphere args={[0.2, 16, 16]}>
        <meshStandardMaterial color={platform.color} emissive={platform.color} emissiveIntensity={0.5} />
      </Sphere>

      {/* Floating icon */}
      <Html center distanceFactor={10}>
        <div 
          className="flex size-10 items-center justify-center rounded-xl scale-90 sm:scale-100 transition-transform duration-300 hover:scale-110"
          style={{ 
            backgroundColor: `${platform.color}20`,
            border: `1px solid ${platform.color}40`,
            boxShadow: `0 0 15px ${platform.color}30`,
            backdropFilter: "blur(4px)"
          }}
        >
          <platform.icon 
            className="size-5 sm:size-6" 
            style={{ color: platform.color }} 
          />
        </div>
      </Html>

      {/* Connection back to center */}
      <ActiveConnection start={[0, 0, 0]} end={[-currentPos[0], -currentPos[1], -currentPos[2]]} color={platform.color} />
    </group>
  );
}

// Scene with lighting and controls
function WorkflowScene() {
  const [nodePositions, setNodePositions] = useState<Record<string, [number, number, number]>>({});

  const updateNodePosition = (name: string, pos: [number, number, number]) => {
    // We don't actually need to sync back to parent state for quadratic lines 
    // because they are children of the nodes in this implementation.
  };

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ffffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#6366f1" />
      <spotLight position={[0, 10, 0]} intensity={1} angle={0.5} penumbra={1} color="#8b5cf6" />

      <AIAgent />

      {platforms.map((platform) => (
        <PlatformNode 
          key={platform.name} 
          platform={platform} 
          onUpdatePosition={(pos) => updateNodePosition(platform.name, pos)}
        />
      ))}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.3}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 3}
      />
    </>
  );
}

export default function AgentWorkflowScene({
  className,
}: {
  className?: string;
}) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 4, 12], fov: 45 }}
        style={{ background: "transparent" }}
        dpr={[1, 2]}
      >
        <WorkflowScene />
      </Canvas>
    </div>
  );
}
