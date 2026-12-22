/**
 * 두 데모가 함께 쓰는 겉모습: 브라우저 막대 색(theme-color)과 데모 안내 띠 색.
 * 아이콘은 빌드할 때 사이트 공용 TETRA 마크(site/assets/favicon.svg 등)로 덮는다 (demos/single/build.sh, demos/fleet/build.sh).
 */

/** 화면 테마별 브라우저 막대 색: 각 앱 상단 바와 같은 색 (원본은 한 색으로 고정이라 밝은 테마에서 어긋난다) */
export type ThemeColors = { dark: string; light: string };

/** <html data-theme> 이 바뀔 때마다 theme-color 를 그 테마의 상단 바 색으로 맞춘다 */
export function followThemeColor(colors: ThemeColors): void {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  const root = document.documentElement;
  const apply = () => { meta!.content = root.getAttribute('data-theme') === 'light' ? colors.light : colors.dark; };
  apply();
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}

/** 데모 안내 띠 공용 색 (휴림에이텍 CI 옐로를 "데모" 표시로, 사이트 소개 페이지와 같은 값) */
export const DEMO_BAR = {
  background: 'rgba(20, 22, 30, 0.86)',
  border: 'rgba(248, 182, 46, 0.65)',
  dot: '#f8b62e',
  /** 멀티관제 탭과 이어져 따라 하는 중 (사이트 --green) */
  dotLinked: '#00c4a7',
  link: '#9ad8ff',
  muted: '#bbbbbb',
  font: '500 12px/1.4 system-ui, -apple-system, "Segoe UI", "Noto Sans KR", sans-serif',
} as const;
