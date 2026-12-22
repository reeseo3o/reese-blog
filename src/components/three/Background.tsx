'use client';

import dynamic from 'next/dynamic';

const Orb = dynamic(() => import('@/components/three/Orb'), { ssr: false });

export default function OrbBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden opacity-80 md:opacity-90">
      <Orb
        hue={-10}
        hoverIntensity={0}
        rotateOnHover={false}
        forceHoverState={false}
        enableDrag={true}
      />
    </div>
  );
}
