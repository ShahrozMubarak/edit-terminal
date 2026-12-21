import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {cover, mix, radians, unit, type Camera, type Point} from './motion';

export const center = (x: number, y: number): CSSProperties => ({
  position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)',
});

export function CameraPlane({camera: c, children}: {camera: Camera; children: ReactNode}) {
  return <AbsoluteFill style={{
    transform: `scale(${c.zoom}) perspective(${c.lens}px) rotateZ(${c.roll}deg) rotateY(${c.yaw}deg) rotateX(${c.pitch}deg)`,
    transformStyle: 'preserve-3d',
  }}>{children}</AbsoluteFill>;
}

// Use the PNG's own alpha for the edge and cast shadow. Color grade only the image.
export function Cutout({file, width, lift = 0, style = 'paper'}: {
  file: string; width: number; lift?: number; style?: 'paper' | 'archive' | 'clean';
}) {
  const edge = Math.max(1, width * 0.004);
  const rim = style === 'paper'
    ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x,y]) =>
      `drop-shadow(${x * edge}px ${y * edge}px 0 #fff9e9)`).join(' ') : '';
  return <div style={{width, filter: `${rim} drop-shadow(0 ${width * .018 + lift}px ${width * .019 + lift * .6}px #07142140)`}}>
    <Img src={staticFile(file)} style={{display: 'block', width: '100%',
      filter: style === 'archive' ? 'grayscale(.9) sepia(.24) contrast(1.08)' : undefined}}/>
  </div>;
}

// Draw the leader first, then unveil its label on a separate screen-space layer.
export function Leader({pin, offset, progress, label, color, fontSize}: {
  pin: Point; offset: Point; progress: number; label: string; color: string; fontSize: number;
}) {
  const x = pin.x + offset.x, y = pin.y + offset.y;
  const draw = unit(progress, 0, .7), reveal = unit(progress, .5, 1);
  if (progress <= 0) return null;
  return <>
    <svg width="100%" height="100%" style={{position: 'absolute'}}>
      <path d={`M${pin.x} ${pin.y} L${pin.x + offset.x * .62} ${y} H${x}`}
        fill="none" stroke={color} strokeWidth={fontSize * .075} pathLength={1}
        strokeDasharray="1 1" strokeDashoffset={1 - draw}/>
      <circle cx={pin.x} cy={pin.y} r={fontSize * .17 * draw} fill={color}/>
    </svg>
    <div style={{position: 'absolute', left: x, top: y, color, fontSize, whiteSpace: 'nowrap',
      fontWeight: 720, transform: `translate(${offset.x < 0 ? '-100%' : '0%'},-50%)`,
      padding: '0 .4em', clipPath: `inset(0 0 ${100 * (1 - reveal)}% 0)`}}>{label}</div>
  </>;
}

// Composite an incoming shot directly inside a growing matte. Keep the rim outside
// the mask so it clears the corners without leaving a seam on the final frame.
export function Iris({origin, progress, edge, children}: {
  origin: Point; progress: number; edge: string; children: ReactNode;
}) {
  const {width, height} = useVideoConfig();
  if (progress <= 0) return null;
  if (progress >= 1) return <>{children}</>;
  const radius = cover(width, height, origin) * progress;
  return <>
    <div style={{...center(origin.x, origin.y), width: radius * 2, height: radius * 2,
      borderRadius: '50%', boxShadow: `0 0 0 ${Math.min(width, height) * .015 * Math.sin(Math.PI * progress)}px ${edge}`}}/>
    <AbsoluteFill style={{clipPath: `circle(${radius}px at ${origin.x}px ${origin.y}px)`}}>{children}</AbsoluteFill>
  </>;
}

// Stagger by depth. Bend the angular path during contraction and brake before landing.
// The last 20% disappears behind the central object drawn by the caller.
export function Orbit({assets, origin, radius, progress}: {
  assets: readonly string[]; origin: Point; radius: number; progress: number;
}) {
  return <>{assets.map((file, i) => {
    const delay = .13 * i / Math.max(1, assets.length - 1);
    const u = unit(progress, delay, .87 + delay);
    const ease = u * u * (3 - 2 * u);
    const theta = radians(360 * i / assets.length + 115 * ease);
    const d = radius * (1 - ease);
    const x = origin.x + Math.cos(theta) * d;
    const y = origin.y + Math.sin(theta) * d;
    return <div key={i} style={{...center(x, y), opacity: unit(u, 0, .14) * (1 - unit(u, .65, .9)),
      filter: `blur(${radius * .012 * Math.sin(u * Math.PI)}px)`}}>
      <div style={{transform: `rotate(${mix(-14, 24, ease) * (i % 2 ? 1 : -1)}deg)`}}>
        <Cutout file={file} width={radius * mix(.4, .09, ease)} style="clean"/>
      </div>
    </div>;
  })}</>;
}

// A brief set of tapered spokes on the incoming side of a cut.
// Parent it behind a persistent silhouette. Keep opacity zero at both endpoints.
export function Burst({origin, size, progress, color}: {
  origin: Point; size: number; progress: number; color: string;
}) {
  if (progress <= 0 || progress >= 1) return null;
  return <svg width={size} height={size} viewBox="-100 -100 200 200"
    style={{...center(origin.x, origin.y), opacity: Math.sin(progress * Math.PI) * .7}}>
    {Array.from({length: 28}, (_, i) => {
      const start = mix(18, 72, progress);
      const tip = start + (i % 3 === 0 ? 25 : 13) * (1 - progress);
      return <path key={i} transform={`rotate(${360 * i / 28})`}
        fill={color} d={`M-1.3 -${start} L0 -${tip} L1.3 -${start}Z`}/>;
    })}
  </svg>;
}
