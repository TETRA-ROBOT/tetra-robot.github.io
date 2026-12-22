/**
 * 데모 진입점: 브라우저 안의 가짜 관제 서버를 먼저 띄운 뒤(axios 어댑터·가짜 Socket.IO·가상 로봇 엔진)
 * 원본 화면(tetra-fleet-ui/src/main.ts)을 그대로 불러온다. 화면 코드는 고치지 않는다.
 */
import { startMockServer } from './mock/server';
import { mountDemoRibbon } from './ribbon';
import { followThemeColor } from '../shared/brand';

startMockServer();
mountDemoRibbon();
// 브라우저 막대 색: 원본은 어두운 배경색으로 고정이라 밝은 테마에서 상단 바와 어긋난다 (vuetify.ts 의 header 색)
followThemeColor({ dark: '#1b1b22', light: '#FFFFFF' });

void import('@fleet-ui/src/main.ts');
