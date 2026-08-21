import { motion } from "framer-motion";
import { Star } from "./Star";

const stars = [
  { x: 6, y: 14, s: 26, o: 0.5, d: 18 },
  { x: 18, y: 62, s: 14, o: 0.35, d: 24 },
  { x: 33, y: 22, s: 10, o: 0.3, d: 21 },
  { x: 47, y: 78, s: 18, o: 0.25, d: 27 },
  { x: 62, y: 12, s: 12, o: 0.4, d: 20 },
  { x: 74, y: 48, s: 22, o: 0.22, d: 30 },
  { x: 88, y: 26, s: 15, o: 0.3, d: 23 },
  { x: 93, y: 72, s: 10, o: 0.45, d: 19 },
  { x: 55, y: 40, s: 8, o: 0.35, d: 16 },
  { x: 26, y: 88, s: 11, o: 0.28, d: 26 },
];

export function StarField({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {stars.map((star, i) => (
        <motion.div
          key={i}
          className="absolute text-brass"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.s,
            height: star.s,
            opacity: star.o,
          }}
          animate={{ y: [0, -14, 0], rotate: [0, 12, 0] }}
          transition={{
            duration: star.d,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.6,
          }}
        >
          <Star className="h-full w-full" />
        </motion.div>
      ))}
    </div>
  );
}
