import '@fontsource-variable/inter/index.css';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {BRAND} from '../../../../src/theme/brand';
import {Burst, CameraPlane, center, Cutout, Iris, Leader, Orbit} from './layers';
import {cutAt, flight, mix, project, track, unit, type Camera} from './motion';

const ship = 'archival/demo-vessel-cutout.png';
const light = 'archival/demo-beacon-cutout.png';
const ink = BRAND.colors.background, gold = BRAND.colors.goldAccent;
const paper = '#f9f2df', sea = '#12696d';
const snap = Easing.bezier(.16, 1, .3, 1);
const tilt = track([0, 34], [.85, 21], [1.65, 3], [2.15, 0]);
const dolly = track([0, .82], [1, .94], [1.9, 1], [2.2, 1]);
const drift = track([0, -.14], [.85, -.04], [1.95, 0]);
const transfer = track([3.95, 0], [4.22, .48], [4.55, 1]);
const collect = track([5.1, 0], [5.5, .55], [5.88, 1]);
const beats = [0, 2.16, 2.70, 3.10, 3.52] as const;
const labels = ['Bearing', 'Beacon', 'Vessel'];

function Passage({t}: {t: number}) {
  const {width: w, height: h} = useVideoConfig();
  const s = Math.min(w, h);
  const camera: Camera = {
    pitch: tilt(t), yaw: -tilt(t) * .55, roll: -tilt(t) * .24, zoom: dolly(t), lens: s * 1.6,
  };
  const lift = snap(unit(t, .14, .86)) * s * .06;
  const x = drift(t) * s, y = .08 * s;
  const pin = project({x: x - s * .13, y: y + s * .03}, lift, camera);
  return <AbsoluteFill style={{backgroundColor: paper, color: ink}}>
    <CameraPlane camera={camera}>
      <div style={{...center(w * .5 + s * .17, h * .5 - s * .10),
        background: gold, width: s * .45, height: s * .45, borderRadius: '50%'}}/>
      <div style={{...center(w / 2, h / 2 - s * .23), fontWeight: 860,
        fontSize: s * .18, letterSpacing: '-.075em', lineHeight: 1}}>Passage</div>
      <div style={{...center(w / 2 + x, h / 2 + y), transform: `translate(-50%,-50%) translateZ(${lift}px)`}}>
        <Cutout file={ship} width={s * .73} lift={lift * .18}/>
      </div>
      <svg width={4 * w} height={2 * s} viewBox="-1000 0 2000 1000" preserveAspectRatio="none"
        style={{position: 'absolute', left: -1.5 * w, top: h / 2 + .158 * s}}>
        {[sea, '#0c4956', ink].map((fill, i) => {
          const p = Math.sin(t * 2 + i) * 12;
          return <path key={fill} fill={fill} transform={`translate(${p},${i * 17})`}
            d="M-1100 9 H-150 Q-78 -4 0 8 T150 8 H1100 V1200 H-1100Z"/>;
        })}
      </svg>
    </CameraPlane>
    <Leader pin={{x: w/2 + pin.x, y: h/2 + pin.y}} offset={{x: -s * .09, y: -s * .084}}
      progress={BRAND.easing.editorialSettle(unit(t, .72, 1.32))} label="Cargo" color={ink} fontSize={s * .04}/>
  </AbsoluteFill>;
}

function Compass({size, angle}: {size: number; angle: number}) {
  return <svg width={size} height={size} viewBox="-100 -100 200 200" style={{display: 'block'}}>
    <circle r="90" fill="none" stroke={ink} strokeWidth="2"/>
    {Array.from({length: 40}, (_, i) => <path key={i} d={i % 5 ? 'M0 -89v6' : 'M0 -89v14'}
      transform={`rotate(${i * 9})`} stroke={ink} strokeWidth="2"/>)}
    <g transform={`rotate(${angle})`}>
      <path d="M0 -72L20 0H-20Z" fill={ink}/><path d="M0 72L20 0H-20Z" fill={paper}/>
      <circle r="7" fill={sea}/>
    </g>
  </svg>;
}

// One persistent square carries the cut from close-up through thumbnail to seal.
// The row lives behind it so no copy of the PNG needs to crossfade or teleport.
function Match({t, index, local}: {t: number; index: number; local: number}) {
  const {width: w, height: h} = useVideoConfig();
  const s = Math.min(w, h);
  const row = transfer(t), end = collect(t);
  const hero = {x: w/2, y: h/2 - s * .065, size: .52*s, radius: .26*s};
  const thumb = {x: w/2 - .265*s, y: h/2, size: .16*s, radius: .028*s};
  const seal = {x: w/2, y: h/2, size: .35*s, radius: .175*s};
  const box = flight(flight(hero, thumb, row, .095*s), seal, end, -.025*s);
  const handoff = BRAND.easing.cameraGlide(unit(t, 2.16, 2.52));
  const plate = flight({x: w/2 + s*.17, y: h/2 - s*.10, size: s*.45, radius: s*.225}, box, handoff, 0);
  const start = snap(unit(local, 0, .27));
  const badge = {x: w/2, y: h/2};
  const flash = unit(t, 2.29, 2.56);
  return <AbsoluteFill style={{background: ink, color: paper}}>
    <div style={{...center(w/2, h/2), width: s * .74, opacity: unit(row, .35, .9) * (1 - unit(end, 0, .3)),
      borderBlock: '2px solid #90b3b0', padding: `${s * .054}px 0 ${s * .054}px ${s * .255}px`,
      boxSizing: 'border-box', fontWeight: 780, fontSize: s * .067, letterSpacing: '-.04em'}}>
      Fleet log<br/><span style={{fontSize: s*.038, fontWeight: 510, letterSpacing: 0}}>Cargo vessel</span>
    </div>
    {t >= 5.1 && t < 5.9 && <Orbit origin={badge} progress={end}
      radius={s * .39} assets={[ship, light, ship, light, ship, light]}/>}
    <Burst origin={plate} size={1.26*s} progress={flash} color={gold}/>
    <div style={{...center(plate.x, plate.y), width: plate.size, height: plate.size, borderRadius: plate.radius,
      background: gold, overflow: 'hidden', display: 'grid', placeItems: 'center'}}>
      <div style={{transform: `scale(${mix(.78, 1, start)})`}}>
        {index === 0 ? <Compass size={plate.size * .91} angle={mix(-35, 38, start)}/>
          : <Cutout file={index === 1 ? light : ship} width={plate.size * .86} style="clean"/>}
      </div>
    </div>
    <div style={{...center(w/2, h/2 + s * .31), fontSize: s * .11, fontWeight: 810,
      letterSpacing: '-.055em', overflow: 'hidden', opacity: 1 - unit(row, 0, .42)}}>
      <div style={{transform: `translateY(${(1 - start) * 100}%)`}}>{labels[index]}</div>
    </div>
    <div style={{...center(w/2, h/2 + s * .265), fontSize: s * .073, fontWeight: 740,
      letterSpacing: '-.04em', opacity: unit(end, .74, 1)}}>Fleet log</div>
  </AbsoluteFill>;
}

export function Rehearsal() {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const {index, local} = cutAt(frame, fps, beats);
  const s = Math.min(width, height);
  const iris = BRAND.easing.cameraGlide(unit(t, beats[1], 2.52));
  return <AbsoluteFill style={{fontFamily: '"Inter Variable", sans-serif', overflow: 'hidden'}}>
    {iris < 1 && <Passage t={t}/>}
    <Iris progress={iris} origin={{x: width/2 + s*.17, y: height/2 - s*.10}} edge={sea}>
      <Match t={t} index={Math.max(0, index - 1)} local={local / fps}/>
    </Iris>
  </AbsoluteFill>;
}
