import React, { useEffect, useState } from 'react';

function ConfettiBurst({ trigger }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (trigger) {
      const colors = ['#1e3a8a', '#0d9488', '#fbbf24', '#8b5cf6', '#f59e0b'];
      const shapes = ['circle', 'square', 'triangle', 'star'];

      const newParticles = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 12 + 4,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * 360,
        delay: Math.random() * 0.5,
      }));
      setParticles(newParticles);
      setTimeout(() => setParticles([]), 4000);
    }
  }, [trigger]);

  const getShapeStyle = (shape, size, color) => {
    switch (shape) {
      case 'circle':
        return {
          borderRadius: '50%',
          backgroundColor: color,
        };
      case 'square':
        return {
          backgroundColor: color,
        };
      case 'triangle':
        return {
          width: 0,
          height: 0,
          borderLeft: `${size/2}px solid transparent`,
          borderRight: `${size/2}px solid transparent`,
          borderBottom: `${size}px solid ${color}`,
          backgroundColor: 'transparent',
        };
      case 'star':
        return {
          backgroundColor: color,
          clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
        };
      default:
        return { backgroundColor: color };
    }
  };

  return (
    <div className="confetti-container">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="confetti-particle"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            transform: `rotate(${particle.rotation}deg)`,
            animationDelay: `${particle.delay}s`,
            ...getShapeStyle(particle.shape, particle.size, particle.color),
          }}
        />
      ))}
    </div>
  );
}

export default ConfettiBurst;
