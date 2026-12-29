import { markDemoTodo, mountDemoBar } from '../shared/demo-bar';

/** 데모 안내 상자 (원본 화면 위에 덧붙임). 모양과 동작은 싱글관제 데모와 같은 demos/shared/demo-bar.ts */
export function mountDemoRibbon(): void {
  mountDemoBar({
    id: 'tetra-demo-ribbon',
    text: '가상 로봇이라 마음껏 눌러도 됩니다.',
    todos: [
      { key: 'send', label: '[로봇 보내기]로 일 시키기' },
      { key: 'map', label: '메뉴의 [지도]에서 로봇 보기' },
      { key: 'stop', label: '[전체 비상정지]로 멈췄다 풀기' },
    ],
    isHome: (hash) => /^#\/monitor\/home(\?|$)/.test(hash),
    onRoute: (hash) => { if (hash.startsWith('#/monitor/map')) markDemoTodo('map'); },
  });
}
