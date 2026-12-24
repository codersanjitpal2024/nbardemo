import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  variant?: 'primary' | 'outline' | 'ghost' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className,
  strength = 0.22,
  variant = 'primary',
  size = 'md',
  onMouseMove,
  onMouseLeave,
  ...props
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (el && window.innerWidth >= 1024) {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      setOffset({ x: relX * strength, y: relY * strength });
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    setOffset({ x: 0, y: 0 });
    onMouseLeave?.(e);
  };

  const variants = {
    primary: 'bg-[#2C2621] text-[#FAF6F0] hover:bg-[#3F362F] border border-[#2C2621]',
    outline: 'bg-transparent text-[#2C2621] border border-[#2C2621]/25 hover:border-[#2C2621] hover:bg-[#2C2621]/5',
    ghost: 'bg-transparent text-[#2C2621] hover:bg-[#2C2621]/5 border border-transparent',
    light: 'bg-[#FAF6F0] text-[#2C2621] hover:bg-[#F3ECE0] border border-[#FAF6F0]/60',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs tracking-[0.12em]',
    md: 'px-6 py-3 text-xs tracking-[0.14em]',
    lg: 'px-8 py-4 text-xs tracking-[0.16em]',
  };

  return (
    <motion.button
      ref={ref}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-full uppercase font-medium transition-colors duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};
