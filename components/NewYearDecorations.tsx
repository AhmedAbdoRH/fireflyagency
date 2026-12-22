'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';

/* ================= الألوان ================= */

const PALETTE = {
  red: { light: '#FFB3BA', mid: '#E5122F', dark: '#4A0010', glow: '#FF3B55' },
  gold: { light: '#FFF6D0', mid: '#F0B429', dark: '#5E3C00', glow: '#FFD453' },
  emerald: { light: '#B5FFDF', mid: '#06A768', dark: '#00301D', glow: '#2BFFA8' },
  sapphire: { light: '#BFE3FF', mid: '#1769E8', dark: '#04133F', glow: '#4DA6FF' },
  violet: { light: '#EBCBFF', mid: '#9130E8', dark: '#28054D', glow: '#C77DFF' },
};

type ColorName = keyof typeof PALETTE;
const COLORS = Object.keys(PALETTE) as ColorName[];

// عشوائية ثابتة عشان الشكل ما يتغيرش مع كل render
const seeded = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/* ================= CSS animations ================= */

const STYLES = `
@keyframes ny-twinkle { 0%, 100% { opacity: .2 } 50% { opacity: 1 } }
@keyframes ny-spin-texture { to { transform: translateX(-50px) } }
@keyframes ny-shine { 0% { background-position: 200% 0 } 100% { background-position: -100% 0 } }
@keyframes ny-sparkle {
  0%, 100% { transform: scale(0) rotate(0deg); opacity: 0 }
  50% { transform: scale(1) rotate(90deg); opacity: 1 }
}
.ny-twinkle { animation: ny-twinkle 2s ease-in-out infinite }
.ny-texture { animation: ny-spin-texture 5s linear infinite }
.ny-shine { animation: ny-shine 4.5s linear infinite }
.ny-sparkle { animation: ny-sparkle 2.6s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .ny-twinkle, .ny-texture, .ny-shine, .ny-sparkle { animation: none }
}
`;

/* ================= Gradients مشتركة ================= */

const SharedDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      {COLORS.map((name) => {
        const c = PALETTE[name];
        return (
          <g key={name}>
            <radialGradient id={`ny-ball-${name}`} cx="35%" cy="28%" r="78%">
              <stop offset="0%" stopColor={c.light} />
              <stop offset="38%" stopColor={c.mid} />
              <stop offset="100%" stopColor={c.dark} />
            </radialGradient>
            <radialGradient id={`ny-glow-${name}`}>
              <stop offset="0%" stopColor={c.glow} stopOpacity="0.85" />
              <stop offset="45%" stopColor={c.glow} stopOpacity="0.28" />
              <stop offset="100%" stopColor={c.glow} stopOpacity="0" />
            </radialGradient>
          </g>
        );
      })}

      <radialGradient id="ny-ball-shade" cx="38%" cy="32%" r="68%">
        <stop offset="45%" stopColor="#000" stopOpacity="0" />
        <stop offset="82%" stopColor="#000" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.72" />
      </radialGradient>

      <linearGradient id="ny-metal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6C4A0C" />
        <stop offset="30%" stopColor="#E9B949" />
        <stop offset="50%" stopColor="#FFF9E0" />
        <stop offset="72%" stopColor="#D49A24" />
        <stop offset="100%" stopColor="#5A3B06" />
      </linearGradient>

      <linearGradient id="ny-ice" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#8FD8FF" />
        <stop offset="100%" stopColor="#E3F6FF" />
      </linearGradient>

      <clipPath id="ny-ball-clip">
        <circle cx="60" cy="60" r="50" />
      </clipPath>
    </defs>
  </svg>
);

/* ================= لمعة صغيرة ================= */

const Sparkle = ({
  top,
  left,
  size = 14,
  delay = 0,
}: {
  top: string;
  left: string;
  size?: number;
  delay?: number;
}) => (
  <svg
    className="ny-sparkle"
    width={size}
    height={size}
    viewBox="0 0 20 20"
    style={{ position: 'absolute', top, left, animationDelay: `${delay}s`, zIndex: 5 }}
  >
    <path d="M10 0 Q11 9 20 10 Q11 11 10 20 Q9 11 0 10 Q9 9 10 0Z" fill="#FFFBE6" />
  </svg>
);

/* ================= التعليق والمرجحة ================= */

const Hanging = ({
  x,
  length,
  delay = 0,
  scale = 1,
  swing = 4,
  duration = 4,
  children,
}: {
  x: string;
  length: number;
  delay?: number;
  scale?: number;
  swing?: number;
  duration?: number;
  children: ReactNode;
}) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: x,
      transform: `translateX(-50%) scale(${scale})`,
      transformOrigin: 'top center',
    }}
  >
    <motion.div
      initial={{ y: -220, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 60, damping: 8, delay }}
    >
      <motion.div
        initial={{ rotate: -swing }}
        animate={{ rotate: [-swing, swing, -swing] }}
        transition={{ repeat: Infinity, duration, ease: 'easeInOut' }}
        style={{
          transformOrigin: 'top center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 2,
            height: length,
            background: 'linear-gradient(#8A6A2C, #FFE9A3, #B98A2B)',
          }}
        />
        {children}
      </motion.div>
    </motion.div>
  </div>
);

/* ================= كورة زجاج ================= */

const GlassBall = ({ color }: { color: ColorName }) => (
  <div style={{ position: 'relative', width: 120, height: 132 }}>
    <svg width="120" height="132" viewBox="0 -12 120 132" style={{ overflow: 'visible' }}>
      <circle
        className="ny-twinkle"
        cx="60"
        cy="60"
        r="88"
        fill={`url(#ny-glow-${color})`}
        style={{ animationDuration: '4s' }}
      />

      {/* الغطا المعدني */}
      <circle cx="60" cy="-6" r="5" fill="none" stroke="url(#ny-metal)" strokeWidth="2.5" />
      <rect x="49" y="-1" width="22" height="14" rx="3" fill="url(#ny-metal)" />

      <circle cx="60" cy="60" r="50" fill={`url(#ny-ball-${color})`} />

      {/* النقشة بتتحرك جوه الدايرة فتبان كأن الكورة بتلف */}
      <g clipPath="url(#ny-ball-clip)">
        <g className="ny-texture">
          <rect x="0" y="41" width="240" height="3" fill="#FFE9A3" opacity="0.9" />
          <rect x="0" y="78" width="240" height="3" fill="#FFE9A3" opacity="0.9" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${i * 50 + 10} 61)`}>
              <path
                d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4Z"
                fill="#FFF3C4"
                opacity="0.95"
              />
              <circle cx="25" cy="0" r="4" fill="#FFD453" />
              <circle cx="0" cy="-32" r="2.5" fill="#FFF" opacity="0.7" />
              <circle cx="25" cy="33" r="2.5" fill="#FFF" opacity="0.7" />
            </g>
          ))}
        </g>
      </g>

      {/* الظل والانعكاسات */}
      <circle cx="60" cy="60" r="50" fill="url(#ny-ball-shade)" />
      <ellipse
        cx="42"
        cy="33"
        rx="15"
        ry="8"
        fill="#FFF"
        opacity="0.8"
        transform="rotate(-34 42 33)"
      />
      <circle cx="29" cy="50" r="3" fill="#FFF" opacity="0.7" />
      <path
        d="M 72 102 A 44 44 0 0 0 102 72"
        fill="none"
        stroke={PALETTE[color].light}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
    <Sparkle top="18%" left="72%" size={20} delay={0.4} />
    <Sparkle top="70%" left="8%" delay={1.5} />
  </div>
);

/* ================= نجمة 3D ================= */

const STAR_POINTS = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 === 0 ? 47 : 20;
  const angle = (i * Math.PI) / 5 - Math.PI / 2;
  return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius]
    .map((n) => n.toFixed(2))
    .join(',');
});

const StarFace = ({ transform }: { transform: string }) => (
  <svg
    width="100"
    height="100"
    viewBox="0 0 100 100"
    style={{ position: 'absolute', inset: 0, transform, backfaceVisibility: 'hidden' }}
  >
    {STAR_POINTS.map((point, i) => (
      <polygon
        key={i}
        points={`50,50 ${point} ${STAR_POINTS[(i + 1) % 10]}`}
        fill={i % 2 === 0 ? '#D18A12' : '#FFE48A'}
        stroke="#FFF4C7"
        strokeWidth="0.6"
      />
    ))}
    <circle cx="50" cy="50" r="4" fill="#FFFDF0" />
  </svg>
);

const Star3D = () => (
  <div style={{ position: 'relative', width: 100, height: 100, perspective: 600 }}>
    <svg
      width="220"
      height="220"
      viewBox="0 0 220 220"
      style={{ position: 'absolute', top: -60, left: -60 }}
    >
      <circle className="ny-twinkle" cx="110" cy="110" r="105" fill="url(#ny-glow-gold)" />
    </svg>
    <motion.div
      animate={{ rotateY: 360 }}
      transition={{ repeat: Infinity, duration: 7, ease: 'linear' }}
      style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <svg
          key={i}
          width="100"
          height="100"
          viewBox="0 0 100 100"
          style={{ position: 'absolute', inset: 0, transform: `translateZ(${(i - 4) * 1.6}px)` }}
        >
          <polygon points={STAR_POINTS.join(' ')} fill={i % 2 ? '#A36A0B' : '#8A5706'} />
        </svg>
      ))}
      <StarFace transform="translateZ(7.5px)" />
      <StarFace transform="rotateY(180deg) translateZ(7.5px)" />
    </motion.div>
    <Sparkle top="0%" left="75%" size={22} delay={0.8} />
    <Sparkle top="65%" left="0%" size={16} delay={1.9} />
  </div>
);

/* ================= هدية 3D ================= */

const BOX = 64;
const RIBBON = '#FFE08A 40%, #D99A1C 60%';

const GiftBox = ({ color }: { color: ColorName }) => {
  const c = PALETTE[color];
  const half = BOX / 2;
  const faces = [
    { transform: `translateZ(${half}px)`, shade: 0 },
    { transform: `rotateY(90deg) translateZ(${half}px)`, shade: 0.22 },
    { transform: `rotateY(180deg) translateZ(${half}px)`, shade: 0.1 },
    { transform: `rotateY(-90deg) translateZ(${half}px)`, shade: 0.28 },
    { transform: `rotateX(90deg) translateZ(${half}px)`, shade: -0.18 },
    { transform: `rotateX(-90deg) translateZ(${half}px)`, shade: 0.5 },
  ];

  return (
    <div style={{ perspective: 600, paddingTop: 24 }}>
      <motion.div
        animate={{ rotateY: 360 }}
        transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
        style={{
          position: 'relative',
          width: BOX,
          height: BOX,
          rotateX: -18,
          transformStyle: 'preserve-3d',
        }}
      >
        {faces.map((face, i) => {
          const overlay =
            face.shade < 0 ? `rgba(255,255,255,${-face.shade})` : `rgba(0,0,0,${face.shade})`;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                transform: face.transform,
                border: '1px solid rgba(255,255,255,.25)',
                background: [
                  `linear-gradient(${overlay}, ${overlay})`,
                  `linear-gradient(90deg, transparent 40%, ${RIBBON}, transparent 60%)`,
                  `linear-gradient(transparent 40%, ${RIBBON}, transparent 60%)`,
                  `linear-gradient(135deg, ${c.glow}, ${c.mid} 55%, ${c.dark})`,
                ].join(', '),
              }}
            />
          );
        })}

        {/* الفيونكة: مستويين متقاطعين */}
        {[0, 90].map((angle) => (
          <svg
            key={angle}
            width="56"
            height="28"
            viewBox="0 0 56 28"
            style={{
              position: 'absolute',
              top: -26,
              left: (BOX - 56) / 2,
              transform: `rotateY(${angle}deg)`,
            }}
          >
            <path
              d="M28 26 C4 28 0 4 12 3 C21 2 26 15 28 26 C30 15 35 2 44 3 C56 4 52 28 28 26Z"
              fill="url(#ny-metal)"
              stroke="#FFF0B8"
            />
            <circle cx="28" cy="23" r="5" fill="#FFE9A3" />
          </svg>
        ))}
      </motion.div>
    </div>
  );
};

/* ================= بلورة تلج ================= */

const Snowflake3D = () => (
  <div style={{ position: 'relative', width: 100, height: 100, perspective: 600 }}>
    <svg
      width="200"
      height="200"
      viewBox="0 0 200 200"
      style={{ position: 'absolute', top: -50, left: -50 }}
    >
      <circle className="ny-twinkle" cx="100" cy="100" r="95" fill="url(#ny-glow-sapphire)" />
    </svg>
    <motion.div
      animate={{ rotateY: -360 }}
      transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
      style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}
    >
      {[-3, -1, 1, 3].map((z) => (
        <svg
          key={z}
          width="100"
          height="100"
          viewBox="0 0 100 100"
          style={{ position: 'absolute', inset: 0, transform: `translateZ(${z}px)` }}
        >
          <g
            fill="none"
            stroke={Math.abs(z) === 3 ? 'url(#ny-ice)' : '#4BA9E0'}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <path
                key={angle}
                transform={`rotate(${angle} 50 50)`}
                d="M50 50 L49.9 4 M50 16 L41 8 M50 16 L59 8 M50 29 L37 18 M50 29 L63 18 M50 40 L58 36"
              />
            ))}
            <circle cx="50" cy="50" r="7" />
          </g>
        </svg>
      ))}
    </motion.div>
    <Sparkle top="8%" left="70%" size={20} delay={0.2} />
    <Sparkle top="72%" left="14%" delay={1.3} />
  </div>
);

/* ================= رقم السنة 3D ================= */

const Digit3D = ({ digit, index }: { digit: string; index: number }) => (
  <div style={{ perspective: 700 }}>
    <motion.div
      initial={{ rotateY: -32 }}
      animate={{ rotateY: [-32, 32, -32] }}
      transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut', delay: index * 0.25 }}
      style={{
        position: 'relative',
        transformStyle: 'preserve-3d',
        fontFamily: '"Arial Black", Impact, system-ui, sans-serif',
        fontWeight: 900,
        fontSize: 92,
        lineHeight: 1,
      }}
    >
      <span style={{ visibility: 'hidden' }}>{digit}</span>
      {Array.from({ length: 11 }, (_, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            inset: 0,
            color: i < 5 ? '#5E3703' : '#96600D',
            transform: `translateZ(${(i - 5) * 1.6}px)`,
          }}
        >
          {digit}
        </span>
      ))}
      <span
        className="ny-shine"
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translateZ(9px)',
          backgroundImage:
            'linear-gradient(110deg, #E9A820 0%, #FFD968 35%, #FFFFFF 50%, #FFD968 65%, #E9A820 100%)',
          backgroundSize: '300% 100%',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {digit}
      </span>
    </motion.div>
  </div>
);

const YearSign = ({ year, scale }: { year: number; scale: number }) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: '50%',
      transform: `translateX(-50%) scale(${scale})`,
      transformOrigin: 'top center',
    }}
  >
    <svg
      width="560"
      height="320"
      viewBox="0 0 560 320"
      style={{ position: 'absolute', top: -40, left: '50%', marginLeft: -280 }}
    >
      <ellipse
        className="ny-twinkle"
        cx="280"
        cy="160"
        rx="270"
        ry="140"
        fill="url(#ny-glow-gold)"
        style={{ animationDuration: '5s' }}
      />
    </svg>

    <div style={{ position: 'relative', display: 'flex', gap: 6 }}>
      {String(year)
        .split('')
        .map((digit, i) => (
          <motion.div
            key={i}
            initial={{ y: -260, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 70, damping: 7, delay: 0.5 + i * 0.18 }}
          >
            <motion.div
              initial={{ rotate: -2.5 }}
              animate={{ rotate: [-2.5, 2.5, -2.5] }}
              transition={{ repeat: Infinity, duration: 3.6 + i * 0.4, ease: 'easeInOut' }}
              style={{
                transformOrigin: 'top center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: 2,
                  height: i % 2 ? 84 : 70,
                  background: 'linear-gradient(#8A6A2C, #FFE9A3)',
                }}
              />
              <Digit3D digit={digit} index={i} />
            </motion.div>
          </motion.div>
        ))}
      <Sparkle top="45%" left="-4%" size={26} />
      <Sparkle top="38%" left="48%" size={20} delay={1.1} />
      <Sparkle top="82%" left="97%" size={26} delay={1.8} />
    </div>
  </div>
);

/* ================= فرع الصنوبر واللمبات ================= */

const Garland = ({ width }: { width: number }) => {
  const isMobile = width < 768;

  const { needles, bulbs } = useMemo(() => {
    const swags = Math.max(2, Math.round(width / 320));
    const swagWidth = width / swags;
    const sag = isMobile ? 18 : 34;
    const yAt = (x: number) => {
      const t = (x % swagWidth) / swagWidth;
      return 5 + 4 * sag * t * (1 - t);
    };

    const paths = ['', '', ''];
    const needleLength = isMobile ? 9 : 15;
    let n = 0;
    for (let x = 0; x <= width; x += 4) {
      for (let k = 0; k < 3; k++) {
        n++;
        const angle = seeded(n) * Math.PI * 2;
        const len = needleLength * (0.6 + seeded(n + 5000) * 0.5);
        const y = yAt(x);
        paths[k] += `M${x} ${y.toFixed(1)}L${(x + Math.cos(angle) * len).toFixed(1)} ${(
          y +
          Math.sin(angle) * len
        ).toFixed(1)}`;
      }
    }

    const gap = isMobile ? 30 : 42;
    const lights = Array.from({ length: Math.floor(width / gap) }, (_, i) => {
      const x = i * gap + gap / 2;
      return {
        x,
        y: yAt(x) + 5,
        angle: seeded(i + 900) * 40 - 20,
        color: COLORS[i % COLORS.length],
        delay: -(i % 8) * 0.25,
      };
    });

    return { needles: paths, bulbs: lights };
  }, [width, isMobile]);

  const bulbScale = isMobile ? 0.65 : 1;

  return (
    <motion.svg
      width={width}
      height="100"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 50, damping: 12 }}
      style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}
    >
      {['#0B3D24', '#14663A', '#2C9C5A'].map((stroke, i) => (
        <path
          key={stroke}
          d={needles[i]}
          stroke={stroke}
          strokeWidth={2 - i * 0.35}
          strokeLinecap="round"
          fill="none"
        />
      ))}

      {bulbs.map((bulb, i) => (
        <g
          key={i}
          transform={`translate(${bulb.x} ${bulb.y}) rotate(${bulb.angle}) scale(${bulbScale})`}
        >
          <circle
            className="ny-twinkle"
            cy="14"
            r="25"
            fill={`url(#ny-glow-${bulb.color})`}
            style={{ animationDelay: `${bulb.delay}s` }}
          />
          <rect x="-4" y="0" width="8" height="6" rx="1.5" fill="url(#ny-metal)" />
          <path
            d="M-4 6 C-10 13 -6 22 0 27 C6 22 10 13 4 6Z"
            fill={`url(#ny-ball-${bulb.color})`}
          />
          <ellipse
            className="ny-twinkle"
            cx="-2"
            cy="13"
            rx="2"
            ry="4"
            fill="#FFF"
            style={{ animationDelay: `${bulb.delay}s` }}
          />
        </g>
      ))}
    </motion.svg>
  );
};

/* ================= التلج والألعاب النارية ================= */

type Flake = { x: number; y: number; depth: number; phase: number };
type Rocket = { x: number; y: number; targetY: number; speed: number; color: string };
const TAP_COLOR = '#FF8A3D';
const TAP_LIGHT = '#FFD9A8';

type Spark = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
  width: number;
  gravity: number;
  drag: number;
  twinkle: boolean;
};

type Shell = {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: ColorName;
  kind: 'peony' | 'ring' | 'willow' | 'chrysanthemum';
  power: number;
};

const SkyCanvas = ({ snow, fireworks }: { snow: boolean; fireworks: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let nextLaunch = last + 900;
    let flakes: Flake[] = [];
    let shells: Shell[] = [];
    let sparks: Spark[] = [];

    const isMobile = () => window.innerWidth < 768;
    const maxSparks = () => (isMobile() ? 260 : 620);

    // ندفة التلج
    const snowSprite = document.createElement('canvas');
    snowSprite.width = snowSprite.height = 32;
    const snowCtx = snowSprite.getContext('2d');
    if (snowCtx) {
      const gradient = snowCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.45, 'rgba(225,242,255,.85)');
      gradient.addColorStop(1, 'rgba(160,205,245,0)');
      snowCtx.fillStyle = gradient;
      snowCtx.fillRect(0, 0, 32, 32);
    }

    // هالة لكل لون، مرسومة مرة واحدة
    const glowSprites: Record<string, HTMLCanvasElement> = {};
    const spriteColors: { key: string; glow: string; mid: string }[] = [
      ...COLORS.map((name) => ({ key: name as string, glow: PALETTE[name].glow, mid: PALETTE[name].mid })),
      { key: 'tap', glow: TAP_COLOR, mid: '#C24A10' },
    ];
    spriteColors.forEach(({ key: name, glow, mid }) => {
      const c = document.createElement('canvas');
      c.width = c.height = 48;
      const g = c.getContext('2d');
      if (!g) return;
      const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      grad.addColorStop(0, glow);
      grad.addColorStop(0.35, mid);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 48, 48);
      glowSprites[name] = c;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = snow ? Math.min(110, Math.round(width / 13)) : 0;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        depth: 0.25 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const lightOf = (c: string) => (c in PALETTE ? PALETTE[c as ColorName].light : TAP_LIGHT);

    const pushSpark = (s: Spark) => {
      if (sparks.length >= maxSparks()) return;
      sparks.push(s);
    };

    const explode = (shell: Shell) => {
      const mobile = isMobile();
      const base = mobile ? 34 : 78;
      const power = shell.power;
      const main = shell.color;
      const accent = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = shell.kind === 'chrysanthemum' ? Math.round(base * 1.25) : base;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.12;
        let dirX = Math.cos(angle);
        let dirY = Math.sin(angle);
        let speed = power * (0.85 + Math.random() * 0.3);

        if (shell.kind === 'ring') {
          // حلقة مسطحة
          dirY *= 0.34;
          speed = power * 1.05;
        } else if (shell.kind === 'peony' || shell.kind === 'chrysanthemum') {
          // كرة: نضرب في عمق عشوائي عشان يبان مجسم
          const depth = 0.55 + Math.random() * 0.75;
          dirX *= depth;
          dirY *= depth;
        }

        const willow = shell.kind === 'willow';
        pushSpark({
          x: shell.x,
          y: shell.y,
          px: shell.x,
          py: shell.y,
          vx: dirX * speed,
          vy: dirY * speed,
          life: 1,
          decay: willow ? 0.0055 + Math.random() * 0.004 : 0.0085 + Math.random() * 0.008,
          color: i % 7 === 0 ? accent : main,
          width: willow ? 1.1 : 1.4,
          gravity: willow ? 0.045 : 0.03,
          drag: willow ? 0.989 : 0.974,
          twinkle: shell.kind === 'chrysanthemum' ? Math.random() < 0.35 : Math.random() < 0.12,
        });
      }

      // قرقعة صغيرة وسط الانفجار
      if (!mobile) {
        for (let i = 0; i < 14; i++) {
          const a = Math.random() * Math.PI * 2;
          pushSpark({
            x: shell.x,
            y: shell.y,
            px: shell.x,
            py: shell.y,
            vx: Math.cos(a) * power * 0.25,
            vy: Math.sin(a) * power * 0.25,
            life: 1,
            decay: 0.02,
            color: accent,
            width: 1,
            gravity: 0.02,
            drag: 0.96,
            twinkle: true,
          });
        }
      }
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      // تلج
      for (const flake of flakes) {
        flake.y += (0.35 + flake.depth * 1.15) * dt;
        flake.x += Math.sin(now / 1400 + flake.phase) * 0.5 * flake.depth * dt;
        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }
        const size = 3 + flake.depth * 8;
        ctx.globalAlpha = 0.3 + flake.depth * 0.6;
        ctx.drawImage(snowSprite, flake.x - size / 2, flake.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      // إطلاق الصواريخ
      if (fireworks && now >= nextLaunch) {
        const salvo = Math.random() < 0.28 ? 2 : 1;
        for (let i = 0; i < salvo; i++) {
          const kinds: Shell['kind'][] = ['peony', 'ring', 'willow', 'chrysanthemum'];
          shells.push({
            x: width * (0.08 + Math.random() * 0.84),
            y: height + 8,
            vy: -(height / 62) * (0.85 + Math.random() * 0.35),
            targetY: height * (0.14 + Math.random() * 0.3),
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            kind: kinds[Math.floor(Math.random() * kinds.length)],
            power: (isMobile() ? 2.6 : 4.2) * (0.8 + Math.random() * 0.5),
          });
        }
        nextLaunch = now + 1100 + Math.random() * 2200;
      }

      // مسار الصاروخ + شرارات المسار
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      shells = shells.filter((shell) => {
        shell.y += shell.vy * dt;
        shell.vy *= Math.pow(0.995, dt);

        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = PALETTE[shell.color].light;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shell.x, shell.y);
        ctx.lineTo(shell.x, shell.y + 16);
        ctx.stroke();

        if (Math.random() < 0.7) {
          pushSpark({
            x: shell.x + (Math.random() * 2 - 1),
            y: shell.y + 12,
            px: shell.x,
            py: shell.y + 14,
            vx: (Math.random() * 2 - 1) * 0.35,
            vy: 0.6 + Math.random() * 0.5,
            life: 0.75,
            decay: 0.05,
            color: shell.color,
            width: 0.9,
            gravity: 0.012,
            drag: 0.97,
            twinkle: false,
          });
        }

        if (shell.y > shell.targetY) return true;
        explode(shell);
        return false;
      });

      // الشرارات: ذيل + جاذبية + تلاشي
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= Math.pow(s.drag, dt);
        s.vy = s.vy * Math.pow(s.drag, dt) + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;

        if (s.life <= 0 || s.y > height + 30) {
          sparks.splice(i, 1);
          continue;
        }

        const fade = s.life < 0.45 ? s.life * (0.55 + Math.random() * 0.45) : s.life;
        const tailX = s.x - s.vx * 3.4;
        const tailY = s.y - s.vy * 3.4;

        // ذيل متدرج
        ctx.globalAlpha = Math.max(0, fade * 0.55);
        ctx.strokeStyle = lightOf(s.color);
        ctx.lineWidth = Math.max(0.6, s.width * s.life);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // هالة
        const glow = glowSprites[s.color];
        if (glow) {
          const g = 10 + 10 * s.life;
          ctx.globalAlpha = Math.max(0, fade * (s.twinkle ? 0.55 : 0.4));
          ctx.drawImage(glow, s.x - g / 2, s.y - g / 2, g, g);
        }

        // نقطة ساطعة
        ctx.globalAlpha = Math.max(0, fade);
        ctx.fillStyle = s.twinkle && s.life < 0.6 ? '#FFFFFF' : lightOf(s.color);
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.5, s.width * (0.5 + s.life * 0.6)), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      frame = requestAnimationFrame(draw);
    };

    // فرقعة صغيرة برتقالية عند أي لمسة أو كليك
    let lastTap = 0;
    const onPointerDown = (event: PointerEvent | MouseEvent) => {
      const now = performance.now();
      if (now - lastTap < 90) return;
      lastTap = now;

      const x = (event as PointerEvent).clientX;
      const y = (event as PointerEvent).clientY;
      if (typeof x !== 'number' || typeof y !== 'number') return;

      const count = isMobile() ? 9 : 13;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 1.5 + Math.random() * 2.1;
        pushSpark({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          life: 1,
          decay: 0.038 + Math.random() * 0.02,
          color: 'tap',
          width: 1.1,
          gravity: 0.045,
          drag: 0.93,
          twinkle: Math.random() < 0.2,
        });
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [snow, fireworks]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-[44] pointer-events-none"
    />
  );
};

/* ================= زينة أسفل الصفحة ================= */

export const NewYearFooterDecor = () => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const update = () => setWidth(document.documentElement.clientWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  if (!width) return null;

  const isMobile = width < 768;
  const height = isMobile ? 128 : 156;
  const items: { left: string; scale: number; node: ReactNode; delay: number }[] = isMobile
    ? [
        { left: '8%', scale: 0.36, node: <GlassBall color="red" />, delay: 0.1 },
        { left: '30%', scale: 0.3, node: <Star3D />, delay: 0.35 },
        { left: '50%', scale: 0.34, node: <GiftBox color="emerald" />, delay: 0.2 },
        { left: '70%', scale: 0.3, node: <Snowflake3D />, delay: 0.45 },
        { left: '92%', scale: 0.36, node: <GlassBall color="gold" />, delay: 0.3 },
      ]
    : [
        { left: '6%', scale: 0.5, node: <GlassBall color="red" />, delay: 0.1 },
        { left: '18%', scale: 0.44, node: <Star3D />, delay: 0.3 },
        { left: '31%', scale: 0.48, node: <GiftBox color="violet" />, delay: 0.2 },
        { left: '44%', scale: 0.42, node: <Snowflake3D />, delay: 0.4 },
        { left: '57%', scale: 0.48, node: <GlassBall color="sapphire" />, delay: 0.15 },
        { left: '70%', scale: 0.44, node: <GiftBox color="red" />, delay: 0.35 },
        { left: '83%', scale: 0.46, node: <Star3D />, delay: 0.25 },
        { left: '94%', scale: 0.5, node: <GlassBall color="gold" />, delay: 0.45 },
      ];

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="relative w-full pointer-events-none select-none"
      style={{ height, overflowX: 'clip' }}
    >
      {/* الجارلاند مقلوب عشان يتعلّق من تحت ويلمس الفوتر */}
      <div className="absolute left-0 right-0" style={{ bottom: isMobile ? 46 : 62, transform: 'scaleY(-1)' }}>
        <Garland width={width} />
      </div>

      {items.map((item, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: item.left, bottom: 0, transform: `translateX(-50%) scale(${item.scale})`, transformOrigin: 'bottom center' }}
        >
          <motion.div
            animate={{ rotate: [-3, 3, -3] }}
            transition={{ repeat: Infinity, duration: 4 + (i % 3), ease: 'easeInOut', delay: item.delay }}
            style={{ transformOrigin: 'bottom center' }}
          >
            {item.node}
          </motion.div>
        </div>
      ))}
    </div>
  );
};

/* ================= المكون الرئيسي ================= */

const getCelebrationYear = () => {
  const now = new Date();
  // في ديسمبر نعرض السنة الجاية، وبعد كده السنة الحالية
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
};

const NewYearDecorations = ({
  year,
  snow = true,
  fireworks = true,
}: {
  year?: number;
  snow?: boolean;
  fireworks?: boolean;
}) => {
  const [width, setWidth] = useState(0);
  const [topOffset, setTopOffset] = useState(88);

  useEffect(() => {
    // الزينة لازم تبدأ تحت الهيدر بالكامل: بنقيس ارتفاع الهيدر الفعلي
    // وبنحتفظ بأكبر ارتفاع (اللوجو بياخد وقت لحد ما يحمّل، والهيدر بيقصر وقت السكرول)
    const header = document.querySelector('header');
    let maxHeader = 0;

    const update = () => {
      const h = header ? header.getBoundingClientRect().height : 0;
      if (h > maxHeader) maxHeader = h;
      const gap = document.documentElement.clientWidth < 768 ? 0 : 8;
      setWidth(document.documentElement.clientWidth);
      setTopOffset(Math.round(maxHeader) + gap);
    };

    update();
    const observer = header && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (observer && header) observer.observe(header);
    window.addEventListener('load', update);
    window.addEventListener('resize', update);
    const t1 = setTimeout(update, 300);
    const t2 = setTimeout(update, 1200);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('load', update);
      window.removeEventListener('resize', update);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // الرسم بعد التحميل بس، عشان نتجنب hydration mismatch
  if (!width) return null;

  const isMobile = width < 768;
  const isLarge = width >= 1100;
  const displayYear = year ?? getCelebrationYear();

  return (
    <MotionConfig reducedMotion="user">
      <style>{STYLES}</style>
      <SharedDefs />
      {(snow || fireworks) && <SkyCanvas snow={snow} fireworks={fireworks} />}

      <div
        dir="ltr"
        aria-hidden="true"
        className="absolute left-0 w-full h-0 z-[45] pointer-events-none"
        style={{ top: topOffset, overflowX: 'clip' }}
      >
        {isMobile ? (
          <>
            <Hanging x="8%" length={90} scale={0.38} delay={0.2} duration={3.8}>
              <GlassBall color="red" />
            </Hanging>
            <Hanging x="23%" length={170} scale={0.36} delay={0.5} duration={4.6}>
              <Star3D />
            </Hanging>
            <YearSign year={displayYear} scale={0.42} />
            <Hanging x="78%" length={150} scale={0.42} delay={0.6} duration={4.3}>
              <GiftBox color="violet" />
            </Hanging>
            <Hanging x="93%" length={90} scale={0.38} delay={0.3} duration={3.5}>
              <GlassBall color="sapphire" />
            </Hanging>
          </>
        ) : (
          <>
            <Hanging x="5%" length={90} scale={0.72} delay={0.1} duration={4.2}>
              <GlassBall color="red" />
            </Hanging>
            <Hanging x="14%" length={170} scale={0.65} delay={0.4} duration={5}>
              <Star3D />
            </Hanging>
            <Hanging x="23%" length={95} scale={0.75} delay={0.7} duration={4.5}>
              <GiftBox color="emerald" />
            </Hanging>
            {isLarge && (
              <Hanging x="32%" length={160} scale={0.55} delay={0.9} duration={3.9}>
                <GlassBall color="sapphire" />
              </Hanging>
            )}

            <YearSign year={displayYear} scale={isLarge ? 0.95 : 0.72} />

            {isLarge && (
              <Hanging x="68%" length={160} scale={0.55} delay={1} duration={4.1}>
                <GlassBall color="violet" />
              </Hanging>
            )}
            <Hanging x="77%" length={95} scale={0.75} delay={0.8} duration={4.8}>
              <GiftBox color="red" />
            </Hanging>
            <Hanging x="86%" length={170} scale={0.65} delay={0.5} duration={5.2}>
              <Snowflake3D />
            </Hanging>
            <Hanging x="95%" length={90} scale={0.72} delay={0.2} duration={4}>
              <GlassBall color="gold" />
            </Hanging>
          </>
        )}

        <Garland width={width} />
      </div>
    </MotionConfig>
  );
};

export default NewYearDecorations;
