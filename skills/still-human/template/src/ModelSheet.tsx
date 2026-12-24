// Brand/style test: front, three-quarter, side, seated, walking, slate variant, and the prop set.
import { C } from './engine/brand';
import { sit, sitSlumped, STAND, STAND_HIP } from './engine/rig';
import { Bench, Chair, Door, Phone, Table, Umbrella, WindowPane } from './engine/props';
import { ContactShadow, Floor, Rim, Spot, Stage } from './engine/Stage';
import { Stickman } from './engine/Stickman';
import { walk } from './engine/walk';

const midWalk = walk(1.02, { from: [0, 0], to: [2.6, 0], t0: 0, t1: 2.4 });
export const ModelSheet: React.FC = () => (
  <Stage cam={{ pos: [0, 1.7, 9.2], look: [0, 1.05, 0], fov: 32 }} ambient={0.8} fog={[12, 24]}>
    <Spot from={[-3, 5.5, 5]} at={[0, 0.6, 0]} power={260} angle={0.65} beam={0} color="#FFE3C2" />
    <Rim power={2} /><Floor color="#2A2D33" />
    <Stickman actor={{ pos: [-3.7, 0, 1], yaw: 0, pose: STAND }} />
    <Stickman actor={{ pos: [-2.8, 0, 1], yaw: 0.8, pose: STAND }} />
    <Stickman actor={{ pos: [-2.0, 0, 1], yaw: Math.PI / 2, pose: STAND }} />
    <Stickman actor={{ ...midWalk, pos: [-0.9, 0, 1] }} />
    <Bench pos={[0.55, 0, 1]} yaw={0.3} />
    <Stickman actor={{ pos: [0.3, 0, 1.08], yaw: 0.3, pose: sitSlumped() }} />
    <Stickman actor={{ pos: [0.86, 0, 0.9], yaw: 0.3, pose: sit() }} color={C.slate} />
    <Umbrella grip={[2.13, 1.2, 1.25]} axis={[0.05, 1, 0]} />
    <Stickman actor={{ pos: [2.3, 0, 1], yaw: 0, pose: { ...STAND, handR: [-0.17, 1.2, 0.25] } }} />
    <Stickman actor={{ pos: [3.5, 0, 1], yaw: -0.6, pose: { ...STAND, headPitch: 0.45, handR: [-0.05, STAND_HIP + 0.2, 0.33] } }} />
    <Phone pos={[3.27, STAND_HIP + 0.24, 1.27]} yaw={-0.6} />
    <Door pos={[-3.2, 0, -1.2]} open={0.7} /><WindowPane pos={[-1.6, 1.6, -1.2]} /><Table pos={[2.9, 0, -1]} /><Chair pos={[1.9, 0, -1]} yaw={0.9} />
    {[-3.7, -2.8, -2.0, -0.9, 2.3, 3.5].map((x) => <ContactShadow key={x} pos={[x, 0, 1]} />)}
  </Stage>
);
