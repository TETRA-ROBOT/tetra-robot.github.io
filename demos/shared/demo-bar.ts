import { DEMO_BAR } from './brand';

/**
 * 두 데모가 함께 쓰는 안내 상자 (원본 화면은 고치지 않고 body 에 붙인다).
 * - 로그인 화면: 위쪽 가운데에 "아무 글자나 넣으면 들어갑니다" 를 늘 보인다.
 * - 들어온 뒤: 왼쪽 상태 창의 맨 아래에 데모라는 것과 해 볼 일 3가지를 보인다. 접으면 작은 "데모" 단추만 남는다.
 *   상태 창이 닫혀 있으면(좁은 화면) 오른쪽 아래에 접어 둔다. 왼쪽 아래에는 싱글관제 지도의 [3D 지도]·자 버튼이 있다.
 *   첫 화면이 아니거나 화면이 좁으면 저절로 접는다. 예전에는 아래 가운데에 늘 떠서 [이 로봇 비상정지]와 알림을 가렸다.
 * 원본 버튼을 가리지 않는지는 scripts/smoke_test.cjs 가 본다.
 */
export interface DemoTodo {
  key: string;
  label: string;
}

export interface DemoBarOptions {
  id: string;
  text: string;
  todos: DemoTodo[];
  /** 해시 주소가 첫 화면인지 (첫 화면에서만 저절로 펼친다) */
  isHome: (hash: string) => boolean;
  /** 주소가 바뀔 때마다 (해 볼 일 표시용) */
  onRoute?: (hash: string) => void;
  /** 상태 창이 닫혀 오른쪽 아래에 띄울 때 바닥에서 띄울 높이 (px). 그 자리에 원본 버튼이 있으면 그 위로 */
  floatBottom?: number;
}

export interface DemoBar {
  setText(text: string): void;
  /** 멀티관제 데모와 이어졌을 때 초록 점 */
  setLinked(linked: boolean): void;
}

const LOGIN_TEXT = '체험용 화면입니다. 아이디와 비밀번호에 <b>아무 글자나</b> 넣고 로그인하세요.';
/** 상태 창이 늘 열려 있는 너비. 이보다 좁으면 화면을 덮으므로 접은 채로 둔다 */
const WIDE = '(min-width: 1280px)';
const DONE_EVENT = 'tetra-demo:done';

/** 가짜 서버가 부른다: 해 볼 일 하나를 해 봤다 */
export function markDemoTodo(key: string): void {
  window.dispatchEvent(new CustomEvent(DONE_EVENT, { detail: key }));
}

/** 라우터는 pushState·replaceState 로 주소를 바꾸므로 hashchange 만으로는 모른다 (그래서 로그인 안내가 안 나올 때가 있었다) */
function onRouteChange(fn: () => void): void {
  for (const name of ['pushState', 'replaceState'] as const) {
    const original = history[name];
    history[name] = function (this: History, ...args: Parameters<History['pushState']>) {
      original.apply(this, args);
      fn();
    };
  }
  window.addEventListener('hashchange', fn);
  window.addEventListener('popstate', fn);
}

const style = (id: string, floatBottom: number): string => `
#${id}{position:fixed;right:8px;bottom:${floatBottom}px;z-index:2147483000;box-sizing:border-box;width:256px;max-width:calc(100vw - 16px);
  padding:8px 10px;border-radius:12px;background:${DEMO_BAR.background};border:1px solid ${DEMO_BAR.border};color:#fff;font:${DEMO_BAR.font};
  box-shadow:0 2px 10px rgba(0,0,0,.35);backdrop-filter:blur(4px);word-break:keep-all}
#${id} .head{display:flex;align-items:center;gap:8px}
#${id} .dot{width:7px;height:7px;border-radius:50%;background:${DEMO_BAR.dot};flex:none;transition:background .3s}
#${id} .title{font-weight:700;flex:1}
#${id} button{all:unset;cursor:pointer;color:${DEMO_BAR.muted};padding:4px 8px;border-radius:999px}
#${id} button:hover{background:rgba(255,255,255,.12)}
#${id} button:focus-visible{outline:2px solid ${DEMO_BAR.link}}
#${id} .msg,#${id} .login{display:block;margin:2px 0}
#${id} ol{margin:4px 0;padding:0 0 0 18px}
#${id} li{margin:2px 0}
#${id} li.done{opacity:.65}
#${id} li.done::after{content:' ✓';color:${DEMO_BAR.dotLinked};font-weight:700}
#${id} a{color:${DEMO_BAR.link};text-decoration:none}
#${id} a:hover{text-decoration:underline}
#${id} .login{display:none}
#${id}.min{width:auto;padding:0;border-radius:999px}
#${id}.min .title,#${id}.min .msg,#${id}.min ol,#${id}.min a{display:none}
#${id}.min .head{padding-left:10px}
@media ${WIDE}{
  body:has(.v-navigation-drawer--left.v-navigation-drawer--active) #${id}:not(.on-login){right:auto;left:8px;bottom:8px}
  /* 상태 창 맨 아래 내용이 상자에 가리지 않고 끝까지 내려 볼 수 있게 자리를 비운다 */
  body:has(#${id}:not(.on-login)) .v-navigation-drawer--left .v-navigation-drawer__content{padding-bottom:44px}
  body:has(#${id}:not(.on-login):not(.min)) .v-navigation-drawer--left .v-navigation-drawer__content{padding-bottom:180px}
}
#${id}.on-login{right:auto;left:50%;top:12px;bottom:auto;transform:translateX(-50%);width:auto;padding:10px 16px;text-align:center;font-size:14px}
#${id}.on-login .head,#${id}.on-login .msg,#${id}.on-login ol,#${id}.on-login a{display:none}
#${id}.on-login .login{display:block;margin:0}
#${id}.on-login .login b{color:${DEMO_BAR.dot}}
/* 좁은 화면: 멀티관제의 로봇 자세히 창이 아래에서 화면을 덮는 동안은 그 버튼을 가리지 않게 숨긴다 */
@media not all and ${WIDE}{body:has(.v-navigation-drawer--bottom.v-navigation-drawer--active) #${id}:not(.on-login){display:none}}
@media print{#${id}{display:none}}
`;

export function mountDemoBar({ id, text, todos, isHome, onRoute, floatBottom = 8 }: DemoBarOptions): DemoBar {
  const css = document.createElement('style');
  css.textContent = style(id, floatBottom);
  document.head.appendChild(css);

  const bar = document.createElement('div');
  bar.id = id;
  bar.setAttribute('role', 'note');
  bar.innerHTML = `<div class="head"><span class="dot"></span><span class="title">데모 · 해 볼 일 ${todos.length}가지</span><button type="button"></button></div>`
    + `<span class="msg"></span><ol>${todos.map((t) => `<li data-key="${t.key}">${t.label}</li>`).join('')}</ol>`
    + `<a href="../">← 소개 페이지</a><span class="login">${LOGIN_TEXT}</span>`;
  const message = bar.querySelector<HTMLElement>('.msg')!;
  const dot = bar.querySelector<HTMLElement>('.dot')!;
  const toggle = bar.querySelector('button')!;
  message.textContent = text;

  /** 사람이 접거나 편 뒤에는 그대로 둔다 (이 탭에서만) */
  const memory = `${id}:open`;
  const remembered = (): boolean | null => {
    try { const v = sessionStorage.getItem(memory); return v === null ? null : v === '1'; } catch { return null; }
  };
  const wide = matchMedia(WIDE);
  const update = (): void => {
    const onLogin = location.hash.startsWith('#/login');
    const open = remembered() ?? (wide.matches && isHome(location.hash));
    bar.classList.toggle('on-login', onLogin);
    bar.classList.toggle('min', !onLogin && !open);
    toggle.textContent = open ? '접기' : '데모';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '데모 안내 접기' : '데모 안내 펴기');
  };
  toggle.addEventListener('click', () => {
    const open = bar.classList.contains('min');
    try { sessionStorage.setItem(memory, open ? '1' : '0'); } catch { bar.classList.toggle('min', !open); }
    update();
  });
  window.addEventListener(DONE_EVENT, (event) => {
    bar.querySelector(`li[data-key="${(event as CustomEvent<string>).detail}"]`)?.classList.add('done');
  });
  onRouteChange(() => { update(); onRoute?.(location.hash); });
  wide.addEventListener('change', update);
  update();

  const attach = () => document.body.appendChild(bar);
  if (document.body) attach();
  else document.addEventListener('DOMContentLoaded', attach);
  return {
    setText: (value) => { message.textContent = value; },
    setLinked: (linked) => { dot.style.background = linked ? DEMO_BAR.dotLinked : ''; },
  };
}
