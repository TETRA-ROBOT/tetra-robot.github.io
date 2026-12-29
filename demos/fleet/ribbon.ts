import { markDemoTodo, mountDemoBar } from '../shared/demo-bar';

/** 데모 안내 상자 (원본 화면 위에 덧붙임). 모양과 동작은 싱글관제 데모와 같은 demos/shared/demo-bar.ts */
export function mountDemoRibbon(): void {
  mountDemoBar({
    id: 'tetra-demo-ribbon',
    text: '브라우저 안의 가상 로봇입니다. 실제 로봇과 연결되지 않습니다.',
    todos: [
      { key: 'send', label: '[로봇 보내기]로 로봇에 일 시키기' },
      { key: 'map', label: '메뉴의 [지도]에서 움직이는 로봇 보기' },
      { key: 'stop', label: '[전체 비상정지]로 멈추고 [모두 운행 재개]' },
    ],
    isHome: (hash) => /^#\/monitor\/home(\?|$)/.test(hash),
    onRoute: (hash) => { if (hash.startsWith('#/monitor/map')) markDemoTodo('map'); },
  });
}
