import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);

  const cursorX = useSpring(-100, { stiffness: 450, damping: 32, mass: 0.35 });
  const cursorY = useSpring(-100, { stiffness: 450, damping: 32, mass: 0.35 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 1024;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, [role="button"], input, select, textarea');
      setHovered(Boolean(interactive));
    };

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  return (
    <motion.div
      style={{ x: cursorX, y: cursorY }}
      animate={{
        scale: hovered ? 2.1 : 1,
        opacity: 1,
      }}
      transition={{ duration: 0.2 }}
      className="fixed top-0 left-0 z-[200] pointer-events-none -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-[#2C2621]/55 bg-[#E8D5C4]/25 mix-blend-multiply"
    />
  );
};
