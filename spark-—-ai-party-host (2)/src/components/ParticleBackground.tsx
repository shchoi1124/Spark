import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  size: number;
  color: string;
  left: string;
  duration: number; // base duration in seconds
  drift: number;    // drift offset in px
  opacity: number;
  delay: number;
}

const PARTICLE_COLORS = ['#9B5DE5', '#F15BB5', '#00F5D4'];

export default function ParticleBackground({ isLoading = false }: { isLoading?: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // Generate static parameters for 30 particles
    const generated: Particle[] = Array.from({ length: 30 }).map((_, index) => {
      const size = Math.floor(Math.random() * 4) + 2; // 2 to 5px
      const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
      const left = `${Math.floor(Math.random() * 100)}%`;
      const duration = Math.floor(Math.random() * 12) + 8; // 8 to 20 seconds
      const drift = Math.floor(Math.random() * 80) - 40; // -40px to +40px
      const opacity = Math.random() * 0.5 + 0.3; // 0.3 to 0.8
      const delay = Math.random() * -20; // negative delay so they starts pre-warmed

      return {
        id: index,
        size,
        color,
        left,
        duration,
        drift,
        opacity,
        delay,
      };
    });
    setParticles(generated);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-[#08001A]">
      {particles.map((particle) => {
        // Adjust speed if isLoading is active
        const runDuration = isLoading ? particle.duration * 0.5 : particle.duration;
        const speedClass = isLoading ? 'speed-up' : '';

        return (
          <div
            key={particle.id}
            className={`particle ${speedClass}`}
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
              left: particle.left,
              animationDelay: `${particle.delay}s`,
              // Set the custom CSS variables for keyframes
              '--particle-duration': `${runDuration}s`,
              '--particle-drift': `${particle.drift}px`,
              '--particle-opacity': particle.opacity,
            } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}
