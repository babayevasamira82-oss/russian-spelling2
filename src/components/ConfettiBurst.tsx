import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ConfettiBurstProps {
  active: boolean;
}

const COLORS = ['#10B981', '#F97316', '#0284C7', '#EC4899', '#F59E0B'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (active) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 2600);
      return () => clearTimeout(timer);
    }
  }, [active]);

  const particles = Array.from({ length: 28 }).map((_, idx) => ({
    id: idx,
    left: `${(idx * 3.7 + (idx % 5) * 3) % 96 + 2}%`,
    color: COLORS[idx % COLORS.length],
    delay: (idx % 7) * 0.06,
    rotate: (idx * 47) % 360,
    xDrift: ((idx % 2 === 0 ? 1 : -1) * (15 + (idx % 4) * 12)),
  }));

  return (
    <AnimatePresence>
      {visible && (
        <div
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
          aria-hidden="true"
        >
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ y: -20, x: 0, opacity: 1, rotate: p.rotate, scale: 1 }}
              animate={{
                y: '105vh',
                x: p.xDrift,
                opacity: [1, 1, 0],
                rotate: p.rotate + 320,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.1, delay: p.delay, ease: 'easeIn' }}
              style={{ left: p.left, backgroundColor: p.color }}
              className="absolute top-0 w-3 h-3 rounded-sm"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};
