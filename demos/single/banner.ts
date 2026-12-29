/** 데모 안내 상자 (원본 화면은 고치지 않고 body 에 붙인다). 모양과 동작은 멀티관제 데모와 같은 demos/shared/demo-bar.ts */
import { mountDemoBar } from '../shared/demo-bar';

const ownText = (robotName: string): string => `데모 모드 · ${robotName} (가상 로봇)`;

/**
 * @param robotName 이 데모가 보여 주는 로봇 이름
 * @returns 문구 바꾸기: 멀티관제 데모 탭의 같은 로봇을 따라 하는 동안(mirroring)은 그렇다고 알린다
 */
export function mountDemoBanner(robotName: string): (mirroring: boolean) => void {
  const bar = mountDemoBar({
    id: 'tetra-demo-banner',
    text: ownText(robotName),
    todos: [
      { key: 'send', label: '지도의 장소를 눌러 보내기' },
      { key: 'stop', label: '위쪽 [비상정지]로 로봇 멈추기' },
      { key: 'clear', label: '같은 버튼을 길게 눌러 정지 풀기' },
    ],
    floatBottom: 132, // 지도 오른쪽 아래의 확대·축소 버튼과 [전체 보기] 위
    isHome: (hash) => /^#?\/?(\?|$)/.test(hash),
  });
  return (mirroring: boolean) => {
    bar.setText(mirroring ? `멀티관제 데모의 ${robotName} 를 따라 보여 줍니다` : ownText(robotName));
    // 따라 하는 동안은 초록 점 (멀티관제와 이어져 있음)
    bar.setLinked(mirroring);
  };
}
