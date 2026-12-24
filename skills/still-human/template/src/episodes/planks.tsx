import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { alive, neck } from '../engine/acting.ts';
import { mix, seg, type V3 } from '../engine/ease.ts';
import { FPS } from '../engine/episode';
import { Box, Chair, Photo, Scarf, Star, TableLamp, WallWithHole } from '../engine/props';
import { mul, toWorld } from '../engine/rig.ts';
import { ContactShadow, Rain, Rim, Sky, Sparks, Spot, Stage } from '../engine/Stage';
import { blinkOn, Stickman } from '../engine/Stickman';
import { TextLayer } from '../engine/type/Text';
import { Board, Glow, Grade, Grass, Ground, Hills, Mirror, StarField, Trees } from '../engine/world';
import { AGAIN, age, APEX, BACK, BIG, broken5, BUILD, CUT, dawn, EAVE, faces, FALL, father, HALF, HELP, HIT, home, HX, inside, JOY, KID, lands, LAST, MAN, OPEN, opening, openingFaces, openingView, photoAt, plank, planks, PORTRAIT, rain, RET, RISE, ROOM, scarf, SEES, size, SLOPE, SLOTS, son, star, step, TOP, view, WEAK, WIN } from './planks.timing.ts';

const FRAME = '#7A5238', WOOD = '#E2A262', DAD = '#AEBBD0', NIGHT = { high: '#0C1736', low: '#4A6CA6' };
const blend = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

// ------------------------------------------------------------------ inside, before everything
const Room: React.FC<{ t: number; now: number }> = ({ t, now }) => {
  const o = opening(t), S = alive(o.son, t, 2), F = alive(o.father, t, 1), f = openingFaces(t), cam = openingView(t), [wx, wy] = ROOM.window, glass = t >= WIN, sway = 0.08 * Math.sin(t * 2.1);
  return (
    <>
      <Stage bg={glass ? '#16223F' : '#2A1C1A'} fog={[9, 22]} ambient={glass ? 1.0 : 1.05} cam={cam}>
        {glass ? <>
          {/* Seen from the garden: two faces lit by her star. */}
          <WallWithHole pos={[0, 0, 0.42]} x={[-2.4, 2.4]} h={3.2} hole={[-0.47, 0.49, 0.66, 1.72]} color="#4A5878" frame={false} />
          {[0.12, 0.38, 0.64, 1.86, 2.12, 2.38].map((y) => <Board key={y} pos={[0, y, 0.48]} size={[4.8, 0.235, 0.05]} color={y > 1 ? '#6E7FA6' : '#66769B'} />)}
          {[-1, 1].flatMap((s) => [0.9, 1.16, 1.42, 1.62].map((y) => <Board key={`${s}${y}`} pos={[0.01 + s * 1.5, y, 0.48]} size={[2.03, 0.235, 0.05]} color="#6A7BA1" />))}
          <Board pos={[0.01, 0.66, 0.55]} size={[1.16, 0.06, 0.2]} color="#F1E3CC" /><Board pos={[0.01, 1.74, 0.53]} size={[1.14, 0.08, 0.1]} color="#F1E3CC" />{[-0.5, 0.52].map((x) => <Board key={x} pos={[x, 1.2, 0.53]} size={[0.075, 1.06, 0.1]} color="#F1E3CC" />)}
          <Box pos={[0.01, 0.53, 0.66]} size={[0.92, 0.16, 0.18]} color="#8A5236" />{Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-0.4 + i * 0.068, 0.65 + 0.03 * (i % 3), 0.68 + 0.03 * (i % 2)]}><sphereGeometry args={[0.032, 12, 10]} /><meshStandardMaterial color={['#E8788A', '#5C8A5A', '#F3D37A'][i % 3]} /></mesh>)}
          {Array.from({ length: 16 }, (_, i) => <Board key={`w${i}`} pos={[-2 + i * 0.27, 1.5, -1.9]} size={[3.2, 0.262, 0.04]} rot={[0, 0, Math.PI / 2]} color={i % 2 ? '#B08E72' : '#A48167'} />)}
          <Board pos={[0.05, 1.79, -1.72]} size={[1.15, 0.045, 0.24]} color="#7A5038" />{([[-0.36, 0.2, '#C5596B'], [-0.27, 0.24, '#5B7198'], [-0.18, 0.18, '#E9D9B8'], [-0.1, 0.22, '#5C8A5A']] as [number, number, string][]).map(([x, h, c]) => <Box key={x} pos={[x, 1.815 + h / 2, -1.72]} size={[0.07, h, 0.16]} color={c} />)}
          {[0.2, 0.36, 0.52].map((x, i) => <mesh key={x} position={[x, 1.86, -1.7]} castShadow><cylinderGeometry args={[0.048, 0.04, 0.09, 20]} /><meshStandardMaterial color={['#F1E3CC', '#C5596B', '#F1E3CC'][i]} /></mesh>)}<pointLight position={[-0.5, 1.9, -1.1]} color="#FFB565" intensity={7} distance={5} /><Glow pos={[-0.62, 1.45, -1.4]} size={1.1} color="#FF9E50" k={0.5} />
          <pointLight position={[0.25, 1.7, 2.3]} color="#F2F2FF" intensity={15} distance={7} decay={1.6} /><Glow pos={[0.3, 1.58, 0.47]} size={0.2} color="#EAF2FF" k={0.35} />
        </> : <>
          <Spot from={[-0.5, 3.1, 2.4]} at={[0, 0.5, 0]} color="#FFE0BC" power={62} angle={0.75} beam={0} /><Rim from={[2, 3, -1]} power={0.5} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[7, 7]} /><meshStandardMaterial color="#5A3A2B" /></mesh>
          {Array.from({ length: 13 }, (_, i) => <Board key={i} pos={[0, 0.004, -1.35 + i * 0.27]} size={[6, 0.012, 0.26]} color={['#9A6746', '#8E5E40', '#A26D4B'][i % 3]} />)}
          {/* Back wall of boards with the window and her star behind it */}
          <WallWithHole pos={[0, 0, -1.32]} x={[-3, 3]} h={3.4} hole={[wx - 0.42, wx + 0.42, wy - 0.46, wy + 0.46]} color="#A8714C" />
          {Array.from({ length: 22 }, (_, i) => { const x = -2.9 + i * 0.27, mid = Math.abs(x - wx) < 0.5; return mid ? <Board key={i} pos={[x, 0.73, -1.26]} size={[1.46, 0.255, 0.02]} rot={[0, 0, Math.PI / 2]} color={i % 2 ? '#A98A72' : '#9F8069'} /> : <Board key={i} pos={[x, 1.7, -1.26]} size={[3.4, 0.255, 0.02]} rot={[0, 0, Math.PI / 2]} color={i % 2 ? '#A98A72' : '#9F8069'} />; })}
          <mesh position={[wx, wy, -3.2]}><planeGeometry args={[4, 4]} /><meshBasicMaterial color="#1B2F63" fog={false} /></mesh>{Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[wx - 0.8 + ((i * 0.377) % 1.6), wy - 0.5 + ((i * 0.613) % 1.3), -3.1]}><circleGeometry args={[0.008 + 0.006 * (i % 3), 8]} /><meshBasicMaterial color="#DCE8FF" fog={false} /></mesh>)}
          <Star pos={ROOM.star} size={0.115} light={0} glow={1.6} /><Glow pos={[ROOM.star[0], ROOM.star[1], -1.7]} size={0.75 + 0.4 * seg(t, 2.3, 2.9)} color="#FFE3AE" k={0.55 + 0.4 * seg(t, 2.3, 2.9)} />
          <Board pos={[wx, wy - 0.5, -1.2]} size={[1.02, 0.05, 0.16]} color="#F1DFC4" /><Box pos={[wx - 0.52, wy, -1.21]} size={[0.16, 1.02, 0.05]} color="#C5596B" /><Box pos={[wx + 0.52, wy, -1.21]} size={[0.16, 1.02, 0.05]} color="#C5596B" />
          {/* Little table: her photo, a lamp, three cups, one of them unused */}
          <Board pos={[-0.86, ROOM.table - 0.03, 0]} size={[0.86, 0.05, 0.52]} color="#8A5A3C" />{[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={`${a}${b}`} pos={[-0.86 + a * 0.38, 0.29, b * 0.2]} size={[0.045, 0.58, 0.045]} color="#6B442E" />))}
          <TableLamp pos={[-1.05, ROOM.table, -0.12]} on={1} power={2.6} /><Glow pos={[-1.05, ROOM.table + 0.44, 0]} size={1.5} k={0.6} />
          <Photo pos={ROOM.photo} rot={[-0.1, 0.12, 0]} h={0.4} />
          <Chair pos={[1.45, 0, -0.85]} yaw={-0.5} color="#7A5038" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.05, 0.014, 0.1]} scale={[1.25, 0.62, 1]} receiveShadow><circleGeometry args={[1, 48]} /><meshStandardMaterial color="#5B7198" roughness={1} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.05, 0.016, 0.1]} scale={[1.25, 0.62, 1]}><ringGeometry args={[0.86, 0.91, 48]} /><meshStandardMaterial color="#E9D9B8" /></mesh>
        </>}
        <Stickman actor={F} color={DAD} outline={0.006} face={f.father} time={t} blink={blinkOn(t, [0.3, 1.45, 3.9, WIN + 0.9])} />
        <group scale={KID}><Stickman actor={S} outline={0.006 / KID} face={f.son} time={t} blink={blinkOn(t, [1.0, 1.9, WIN + 1.4])} /></group>
        <Scarf pos={mul(toWorld(S, neck(S.pose)), KID)} yaw={S.yaw} len={0.46} sway={sway} />
        {!glass && <><ContactShadow pos={[S.pos[0] * KID, 0.016, S.pos[2] * KID]} size={[0.5, 0.4]} /><ContactShadow pos={F.pos} size={[0.8, 0.5]} /></>}
      </Stage>
      <Grade vignette={0.48} />
      <TextLayer cues={planks.text} t={now} cam={cam} />
    </>
  );
};

// ------------------------------------------------------------------ outside
const House: React.FC = () => (
  <group position={[HX, 0, 0]}>
    {[0, 1, 2].map((i) => <group key={i}><Board pos={[0, 0.16 + i * 0.29, -0.52]} size={[1.24, 0.28, 0.1]} color={i % 2 ? '#8A93A8' : '#97A0B4'} /><Board pos={[-0.62, 0.16 + i * 0.29, 0]} size={[1.0, 0.28, 0.08]} rot={[0, Math.PI / 2, 0]} color={i % 2 ? '#7C869C' : '#8790A5'} /></group>)}
    {[-0.42, -0.14, 0.14, 0.42].map((z) => <Board key={z} pos={[0, 0.02, z]} size={[1.34, 0.05, 0.27]} color="#7E5A43" />)}
    {[-1, 1].flatMap((x) => [-0.52, 0.52].map((z) => <Box key={`${x}${z}`} pos={[x * HALF, EAVE / 2, z]} size={[0.065, EAVE, 0.065]} color={FRAME} />))}
    {[-0.52, 0.52].flatMap((z) => [-1, 1].map((x) => <Board key={`r${x}${z}`} pos={[(x * HALF) / 2, (EAVE + APEX) / 2 - 0.05, z]} rot={[0, 0, -x * SLOPE]} size={[0.8, 0.055, 0.055]} color="#A9774F" />))}
    <Board pos={[0, APEX - 0.05, 0]} rot={[0, Math.PI / 2, 0]} size={[1.08, 0.055, 0.055]} color="#A9774F" />
    {/* what makes it a home: flower pot, logs, boots by the door */}
    <mesh position={[0.72, 0.1, 0.62]} castShadow><cylinderGeometry args={[0.1, 0.075, 0.2, 20]} /><meshStandardMaterial color="#B5613F" /></mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.72 + 0.07 * Math.cos(i * 1.3), 0.27 + 0.04 * (i % 2), 0.62 + 0.06 * Math.sin(i * 1.3)]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color={i % 2 ? '#E8788A' : '#5C8A5A'} /></mesh>)}
    {[[0, 0.07], [0.15, 0.07], [0.075, 0.2]].map(([x, y], i) => <mesh key={i} position={[-0.95 + x, y, 0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.5, 16]} /><meshStandardMaterial color="#8B6242" /></mesh>)}
  </group>
);
/** A plank: 1.04 m long along local z. */
const Wood: React.FC<{ pos: V3; rot: V3 }> = ({ pos, rot }) => <group position={pos} rotation={[rot[0], rot[1], rot[2], 'YXZ']}><Board pos={[0, 0, 0]} rot={[0, Math.PI / 2, 0]} size={[1.04, 0.07, 0.36]} color={WOOD} /></group>;

/** Half of the plank that broke, with a torn end. */
const Half: React.FC<{ pos: V3; rot: V3; s: number }> = ({ pos, rot, s }) => <group position={pos} rotation={[rot[0], rot[1], rot[2], 'YXZ']}><Board pos={[0, 0, 0]} rot={[0, Math.PI / 2, 0]} size={[0.46, 0.07, 0.36]} color={WOOD} />{[-0.12, 0, 0.11].map((x, i) => <mesh key={x} position={[x, 0, -s * (0.25 + 0.02 * i)]} rotation={[(-s * Math.PI) / 2, 0, 0]}><coneGeometry args={[0.055, 0.11, 4]} /><meshStandardMaterial color="#F0C48E" /></mesh>)}</group>;

/** Twice the size of the first one, raised board by board from the pile beside the son. */
const BigHouse: React.FC<{ t: number }> = ({ t }) => {
  const { x, w, wall, apex, z } = BIG, PILE: V3 = [0.62, 0.35, 0.95], tilt = Math.atan2(apex - wall, w / 2 + 0.18), slope = Math.hypot(apex - wall, w / 2 + 0.18);
  const fly = (i: number, to: V3) => { const k = seg(t, lands(i) - 0.45, lands(i)), p = mix(PILE, to, k); return { k, pos: [p[0], p[1] + 0.7 * Math.sin(Math.PI * k), p[2]] as V3 }; };
  const rows = 8, h = wall / rows, built = seg(t, lands(0), lands(7)), pop = (d: number) => { const u = seg(t, lands(8) + d, lands(8) + d + 0.3); return u + 0.18 * Math.sin(Math.PI * u); };
  const lit = seg(t, lands(12), JOY + 0.5);
  return (
    <>
      <Board pos={[x, 0.05, z - 0.55]} size={[w + 0.3, 0.1, 1.7]} color="#A9A59C" />
      {built > 0 && <Box pos={[x, (wall * built) / 2, z - 0.72]} size={[w - 0.1, wall * built, 1.3]} color="#A8713E" />}
      {Array.from({ length: rows }, (_, i) => { const f = fly(i, [x, h * (i + 0.5), z]); return f.k > 0 && <group key={i} position={f.pos} rotation={[0, 0, (1 - f.k) * 1.2]} scale={[0.35 + 0.65 * f.k, 1, 1]}><Board pos={[0, 0, 0]} size={[w, h - 0.015, 0.09]} color={i % 2 ? '#EBB272' : '#E0A361'} /></group>; })}
      {t > lands(9) && <mesh position={[x, wall, z - 0.03]} scale={[1, seg(t, lands(9), lands(11)), 1]}><shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, apex - wall)])]} /><meshStandardMaterial color="#E0A361" roughness={0.85} side={THREE.DoubleSide} /></mesh>}
      {t > lands(11) && <mesh position={[x, wall + 0.42, z + 0.02]} scale={pop(0.5)}><circleGeometry args={[0.17, 32]} /><meshBasicMaterial color={blend('#B98B55', '#FFE0A0', lit)} /></mesh>}
      {Array.from({ length: 6 }, (_, i) => { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2), d = (j + 0.5) / 3, f = fly(8 + i, [x + side * (w / 2 + 0.18) * (1 - d), wall - 0.12 + (apex - wall + 0.14) * d + 0.05, z - 0.55]); return f.k > 0 && <group key={i} position={f.pos} rotation={[0, 0, -side * tilt * f.k]}><Board pos={[0, 0, 0]} size={[slope / 3 + 0.02, 0.09, 1.75]} color={j % 2 ? '#B9493F' : '#CB5A4E'} /></group>; })}
      <group position={[x + 0.75, 3.12, z - 0.7]} scale={pop(0.7)}><Box pos={[0, 0.1, 0]} size={[0.26, 0.8, 0.26]} color="#9A6A5C" /><Box pos={[0, 0.52, 0]} size={[0.34, 0.07, 0.34]} color="#7E5447" /></group>
      {t > JOY && [0, 1, 2, 3].map((i) => { const u = (t * 0.28 + i / 4) % 1; return <mesh key={i} position={[x + 0.75 + 0.25 * u, 3.75 + 0.9 * u, z - 0.7]} scale={0.07 + 0.14 * u}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.4 * (1 - u) * Math.min(1, u * 5)} depthWrite={false} /></mesh>; })}
      <group position={[x, 0.63, z + 0.06]} scale={pop(0.2)}><Board pos={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} size={[1.16, 0.56, 0.06]} color="#A3493F" /><Box pos={[0, 0.22, 0.03]} size={[0.3, 0.4, 0.03]} color="#FFD89A" /><mesh position={[0.2, -0.04, 0.06]}><sphereGeometry args={[0.03, 14, 10]} /><meshStandardMaterial color="#F2C66D" /></mesh></group>
      {([[-0.82, 0.9], [0.82, 0.9], [-0.78, 1.86], [0.78, 1.86]] as [number, number][]).map(([a, b], i) => (
        <group key={i} position={[x + a, b, z + 0.06]} scale={pop(0.3 + i * 0.07)}>
          <Box pos={[0, 0, 0]} size={[0.46, 0.5, 0.05]} color="#FFF3DD" /><mesh position={[0, 0, 0.03]}><planeGeometry args={[0.38, 0.42]} /><meshBasicMaterial color={blend('#B98B55', '#FFD27A', lit)} /></mesh>
          <Box pos={[0, 0, 0.035]} size={[0.025, 0.42, 0.02]} color="#FFF3DD" /><Box pos={[0, 0, 0.035]} size={[0.38, 0.025, 0.02]} color="#FFF3DD" />
          {i < 2 && <><Box pos={[0, -0.32, 0.07]} size={[0.5, 0.11, 0.13]} color="#8A5236" />{[-0.18, -0.09, 0, 0.09, 0.18].map((q, j) => <mesh key={q} position={[q, -0.24, 0.09]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color={['#E8788A', '#6FA05F', '#FFF1C9'][j % 3]} /></mesh>)}</>}
        </group>
      ))}
    </>
  );
};

const Outside: React.FC<{ t: number; now: number }> = ({ t, now }) => {
  const bolt = Math.exp(-6 * Math.max(0, t - MAN - 0.05)) * (t > MAN + 0.05 && t < HELP ? 1 : 0), storm = t >= MAN && t < BACK ? 1 : 0; // one flash of lightning only
  const cam = view(t), F = father(t), S = son(t), k = size(t), wet = rain(t), h = home(t), day = dawn(t), face = faces(t), sc = scarf(t), st = star(t);
  const top = (t >= AGAIN && t < BACK) || (t >= SEES && t < RET), pov = t >= BACK && t < SEES, ret = t >= RET && t < BUILD, big = t >= BUILD;
  const tone = (night: string, rainy: string, morning: string) => blend(blend(night, rainy, wet), morning, day);
  const low = blend(tone(NIGHT.low, storm ? '#4B5F80' : '#5F7492', '#FFD3A1'), '#DCE6FF', 0.7 * bolt), high = tone(NIGHT.high, storm ? '#131C30' : '#1C2940', '#5C9BE0'), far = Math.hypot(...cam.pos.map((v, i) => v - cam.look[i]));
  return (
    <>
      <Stage bg={low} fog={[far + 4, far + 26]} ambient={0.85 + 0.15 * wet + 0.35 * day + 1.2 * bolt} cam={cam}>
        <Sky high={high} low={low} /><StarField t={t} k={(1 - 0.85 * wet) * (1 - day)} />
        <Hills near={tone('#1A2B4E', '#2F4058', '#7FA26A')} far={tone('#36548A', '#4D617E', '#D9C49A')} lights={(1 - day) * (1 - 0.4 * wet)} />
        <Spot from={[2.5, 7, 6]} at={[0, 1, 0]} color={blend('#D5E2FF', '#FFE4BC', day)} power={(pov ? 200 : 225) + 60 * day} angle={0.75} beam={0} />
        <directionalLight position={[-4, 3.5, 5]} color={blend('#9DB8EE', '#FFDDB0', day)} intensity={0.7 + 0.1 * day} /><Rim from={[-2.5, 4, -4]} color={blend('#A8C4FF', '#FFE2B8', day)} power={1.7} />
        {pov && <pointLight position={[-0.35, 2.2, 0.9]} color="#DDE8FF" intensity={3.2} distance={4} />}
        <Mirror on={wet > 0.03}>
          {!big && <><House /><Chair pos={t < AGAIN ? [HX + 0.24, 0, -0.27] : [HX, 0, 0]} yaw={Math.PI / 2} color="#8A5F42" />{[0, 1, 2, 3, 4, 5].map((i) => <group key={i}><Box pos={[step(i)[0], (step(i)[1] - 0.08) / 2, 0]} size={[0.07, step(i)[1] - 0.08, 0.07]} color="#8E9CB6" />{(i !== WEAK || t < FALL) && <Wood {...plank(t, i)} />}</group>)}<Wood {...plank(t, LAST)} />{t >= FALL && broken5(t).map((h, i) => <Half key={i} {...h} s={i ? 1 : -1} />)}</>}
          {big && <BigHouse t={t} />}{big && t > lands(11) && <group position={PORTRAIT} scale={seg(t, lands(12), lands(12) + 0.4)}><Photo pos={[0, 0, 0]} h={0.62} /></group>}
          <Stickman actor={F} color={DAD} outline={0.006} age={age(t)} face={face.father} time={t} blink={blinkOn(t, [1.2, 5.5, 8.5, 9.45, HELP + 0.55, RISE + 0.7, BACK + 1.05, RET + 2.05, BUILD + 0.3])} />
          {!pov && <group scale={k}><Stickman actor={S} outline={0.006 / k} face={face.son} time={t} blink={blinkOn(t, [1.5, 4.6, HIT + 0.35, RISE + 0.35, TOP + 2.35, SEES + 1.2, RET + 0.5])} /></group>}
          {!pov && <Scarf pos={sc.pos} yaw={sc.yaw} len={0.46} sway={sc.sway} back={sc.back} />}
        </Mirror>
        <Ground color={tone('#4B6188', '#3B4C68', '#9DB47A')} wet={wet} />
        <Grass color={tone('#4A7086', '#3E5B6C', '#86B25E')} flowers={day} />
        <Trees t={t} color={tone('#2F5566', '#2C4654', '#6FA052')} at={[[-4.9, -4.2, 1.25], [3.5, -5.6, 0.95], [-5.2, -5, 1.6], [4.6, -4.6, 1.05]]} />
        {storm > 0 && t < TOP && <pointLight position={t >= HELP && t < RISE ? [-0.9, 1.9, 2.4] : [cam.look[0] + 0.3, cam.look[1] + 0.2, 3.4]} color="#DDE8FF" intensity={7} distance={7} />}
        {!big && <Photo pos={photoAt(t)} rot={t < AGAIN ? [0, 0, 0] : t < RET ? [-0.16, Math.PI / 2, 0] : [-0.2, Math.PI / 2, 0]} h={t < AGAIN ? 0.3 : 0.4} />}
        {h > 0 && <><mesh position={[HX, 1.72, 0]}><sphereGeometry args={[0.055, 20, 14]} /><meshBasicMaterial color="#FFE0AE" /></mesh><pointLight position={[HX, 1.6, 0.15]} color="#FFB060" intensity={9 * h} distance={6} /><Glow pos={[HX, 1.7, 0.1]} size={2.6} k={0.62 * h} /></>}
        {!pov && <><Star pos={st} size={big ? 0.26 : ret ? 0.16 : 0.2} yaw={0} glow={1.25} light={big ? 2 : top ? 1.7 : 3} /><Glow pos={[st[0], st[1], st[2] - (top ? 0.12 : -0.05)]} size={(top ? 1.35 : big ? 2.1 : ret ? 0.8 : 1.9) * (1 + 0.05 * Math.sin(t * 3))} color="#FFD896" k={big ? 0.65 : 0.8} /></>}
        <ContactShadow pos={F.pos} size={[0.8, 0.6]} opacity={F.pos[1] > 0.02 ? 0.3 : 0.55} />
        {!pov && !top && <ContactShadow pos={[S.pos[0] * k, 0, S.pos[2] * k]} size={[0.6, 0.45]} opacity={S.pos[1] * k > 0.28 ? 0 : 0.5} />}
        {wet > 0.02 && <Rain t={t} count={storm ? 1500 : 1000} area={9} opacity={0.42 * wet} shelters={t < HELP + 1.3 && t >= MAN ? [{ pos: SLOTS[LAST].pos, r: 0.36 }] : []} />}
        {t > JOY && <><Sparks t={t} k={seg(t, JOY + 0.3, JOY + 1.3)} at={[BIG.x, 0, 1.2]} area={[4, 4.6, 2]} /><Glow pos={[-4.2, 3.2, -10]} size={11} color="#FFE2A8" k={0.5 * day} /></>}
      </Stage>
      <Grade vignette={0.5 - 0.3 * day} warm={day} />
      <TextLayer cues={planks.text} t={now} cam={cam} />
    </>
  );
};

/** A memory: the same picture, warmer, faded and slowly closer, born from a soft light. */
const Memory: React.FC<{ since: number; children: React.ReactNode }> = ({ since, children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: 'sepia(0.62) saturate(1.15) brightness(1.12) contrast(0.94)', transform: `scale(${1.03 + 0.05 * since})` }}>{children}</AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 62% 52% at 50% 48%, rgba(255,226,170,0) 45%, rgba(74,44,20,.78) 118%)' }} />
    <AbsoluteFill style={{ backgroundColor: '#FFE9C4', opacity: 0.75 * (1 - seg(since, 0, 0.2)) }} />
  </AbsoluteFill>
);
export const Planks: React.FC = () => {
  const now = useCurrentFrame() / FPS, k = CUT.take(now + 1e-7), t = CUT.film(now + 1e-7), hush = k.again ? -99 : now; // texts are drawn above the memory, not inside it
  const shot = inside(t) ? <Room t={t - OPEN} now={hush} /> : <Outside t={t} now={hush} />;
  return k.again ? <><Memory since={now - k.at}>{shot}</Memory><TextLayer cues={planks.text} t={now} cam={view(TOP)} /></> : shot;
};
