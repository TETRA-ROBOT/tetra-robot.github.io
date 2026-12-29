/**
 * 탭 사이 동기화: 실제 로봇(가상 로봇 제외)의 위치·배터리·상태를 BroadcastChannel 로 0.2초마다 내보낸다.
 * "로봇 화면 열기"로 연 싱글관제 데모 탭이 이것을 받아 같은 로봇을 같은 자리에 보여 준다 (single/world/drive.ts).
 * 같은 출처의 탭끼리만 닿고, 받는 탭이 없으면 아무 일도 하지 않는다.
 * 거꾸로 그 탭에서 누른 비상정지(걸기·풀기)는 여기서 받아 같은 로봇에 건다. 비상정지를 눌렀는데 계속 달려 보이면 안 되기 때문이다.
 */
import { FLEET_SYNC_CHANNEL, type FleetSyncMessage, type SingleStopMessage } from '../../shared/world';
import { emergencyStop } from './dispatch';
import { requestSnapshot } from './events';
import { robots, MAP_ID } from './state';

const SEND_MS = 200;
const round = (v: number, digits = 3) => Math.round(v * 10 ** digits) / 10 ** digits;

export function startFleetSync(): void {
  if (typeof BroadcastChannel === 'undefined') return;
  const channel = new BroadcastChannel(FLEET_SYNC_CHANNEL);
  channel.onmessage = (event: MessageEvent<SingleStopMessage>) => {
    if (event.data?.kind !== 'single-estop') return;
    const robot = robots.find((r) => r.id === event.data.robotId && !r.is_virtual);
    if (!robot || robot.estop_latched === event.data.active) return;
    if (event.data.active) emergencyStop([robot]);
    else {
      // 실제와 같이 로봇 쪽 정지만 풀린다. 멈춘 미션과 새 일은 멀티관제에서 [운행 재개]를 눌러야 이어진다 (dispatch_hold 는 그대로)
      robot.estop_latched = false;
      robot.servo = true;
      requestSnapshot();
    }
  };
  setInterval(() => {
    const message: FleetSyncMessage = {
      kind: 'fleet-robots',
      sentAt: Date.now(),
      robots: robots
        .filter((r) => !r.is_virtual && r.map_id === MAP_ID && r.online)
        .map((r) => ({
          id: r.id,
          name: r.name,
          model: r.model_type,
          x: round(r.pose.x),
          y: round(r.pose.y),
          yaw: round(r.pose.yaw),
          battery: Math.round(r.battery),
          speed: round(r.speed, 2),
          state: r.nav_state,
          estop: r.estop_latched,
          path: (r.path ?? []).map((p) => [round(p.x, 2), round(p.y, 2)] as [number, number]),
        })),
    };
    channel.postMessage(message);
  }, SEND_MS);
}
