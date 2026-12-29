/**
 * 시스템 관리 화면(AI 연결·백업·HTTPS·업데이트·외부 연동)이 처음 읽는 값. 데모에서는 보기만 되고 바꾸기는 막는다.
 */
import { demoOnly, get, num, post, put } from './router';
import { alerts, auditLogs, iso, maps, missions, pois, robots, users } from './state';

get('/api/fleet/ai/status', () => ({
  cli_installed: false,
  credential_source: 'NONE',
  cli_status: null,
  login_pending: false,
  model: 'claude-sonnet',
  code_proposals_available: false,
  provider: 'CONSOLE',
  claude_code: { available: false, cli_installed: false, model: null, login: null },
}));
get('/api/fleet/ai/actions', () => []);
get('/api/fleet/ai/proposals', () => []);
get('/api/fleet/ai/conversations', () => []);
for (const p of ['/api/fleet/ai/chat', '/api/fleet/ai/login/start', '/api/fleet/ai/login/finish', '/api/fleet/ai/verify']) post(p, () => demoOnly('AI 연결'));
put('/api/fleet/ai/provider', () => demoOnly('AI 연결'));

get('/api/fleet/database/summary', () => {
  const tables = [
    { tableName: 'robots', modelName: 'Robot', label: '로봇', description: '등록한 로봇', icon: 'mdi-robot', category: 'robot', count: robots.filter((r) => !r.is_virtual).length },
    { tableName: 'maps', modelName: 'Map', label: '지도', description: '구역 지도 버전', icon: 'mdi-map', category: 'core', count: maps.length },
    { tableName: 'locations', modelName: 'Location', label: '장소', description: '지도 위 장소', icon: 'mdi-map-marker', category: 'core', count: pois.length },
    { tableName: 'missions', modelName: 'Mission', label: '미션', description: '미션 기록', icon: 'mdi-clipboard-list', category: 'operation', count: missions.length },
    { tableName: 'alerts', modelName: 'Alert', label: '알림', description: '알림 기록', icon: 'mdi-bell', category: 'operation', count: alerts.length },
    { tableName: 'audit_logs', modelName: 'AuditLog', label: '조작 이력', description: '누가 무엇을 했는지', icon: 'mdi-history', category: 'operation', count: auditLogs.length },
    { tableName: 'users', modelName: 'User', label: '사용자', description: '관제 계정', icon: 'mdi-account', category: 'core', count: users.length },
  ];
  return { dbFileSize: 2_480_128, dbFileModified: iso(), totalTables: tables.length, totalRecords: tables.reduce((a, t) => a + t.count, 0), tables };
});
get('/api/fleet/database/backups', () => [{ filename: 'backup_full_db_20261120_0300.json', size: 1_204_331, createdAt: iso(Date.now() - 4 * 86_400_000), type: 'full', totalRecords: 1820 }]);
post('/api/fleet/database/backups', () => demoOnly('백업'));
post('/api/fleet/database/restore-upload', () => demoOnly('복원'));
post('/api/fleet/database/backups/:file/restore', () => demoOnly('복원'));

get('/api/fleet/system/https', () => ({ enabled: false, mode: 'OFF', port: 443, cert: null, problem: null, ca_available: false, auto_restart: false, local_names: ['localhost'] }));
put('/api/fleet/system/https', () => demoOnly('HTTPS 설정'));
post('/api/fleet/system/https', () => demoOnly('HTTPS 설정'));

get('/api/fleet/system/update', () => ({
  installType: 'other',
  autoRestart: false,
  version: null,
  release: { version: '26.11.1', display: '26.11.1 · 데모', exact: true, built_at: null },
  channel: 'stable',
  activeMissions: missions.filter((m) => ['ASSIGNED', 'RUNNING', 'PAUSED'].includes(m.status)).length,
  job: { state: 'idle', message: '', startedAt: '', finishedAt: '', fromVersion: null, toVersion: null, log: [] },
}));
post('/api/fleet/system/update', () => demoOnly('소프트웨어 업데이트'));

get('/api/fleet/integrations/tokens', () => []);
get('/api/fleet/integrations/webhooks', () => []);
post('/api/fleet/integrations/tokens', () => demoOnly('외부 연동 토큰'));
post('/api/fleet/integrations/webhooks', () => demoOnly('웹훅'));

// ------------------------------------------------------------------ 데모에 없는 기능의 빈 값
// router.ts 의 emptyFor 는 주소 끝의 s 로 목록인지 짐작한다. 짐작이 틀리는 주소는 여기서 원본 화면이 기대하는 모양으로 답한다
// (화재 경보가 {} 로 와서 목록으로 쓰다 첫 화면이 깨졌다)
for (const p of [
  '/api/fleet/fire-alarm', '/api/fleet/alert-escalation', '/api/fleet/settings/robot-charge',
  '/api/fleet/devices/robots/:id', '/api/fleet/messages/robots/:id',
]) get(p, () => []);
get('/api/fleet/event-rules', () => ({ rules: [], fires: [] }));
get('/api/fleet/messages/settings', () => ({ enabled: false, ca_fingerprint: null }));
get('/api/fleet/sound/robots/:id', () => ({ sounds: [] }));
get('/api/fleet/push', () => ({ public_key: '', devices: [] }));
get('/api/fleet/system/single-console', () => ({ same_origin: true }));
get('/api/fleet/missions/:id/handover-pins', () => null);
get('/api/fleet/network', () => ({ closed: false, locked: false, updated_by: null, updated_at: null }));
get('/api/fleet/email', () => ({ enabled: false, host: '', port: 587, security: 'STARTTLS', username: null, password_set: false, from: '', recipients: [], last_error: null, last_sent_at: null }));
get('/api/fleet/reports/schedule', () => ({ enabled: false, period: 'WEEKLY', hour: 9, weekday: 1, lang: 'ko', tz_offset_min: new Date().getTimezoneOffset(), last_sent_at: null, last_error: null, recipients: 0 }));
get('/api/fleet/sms', () => ({ enabled: false, url: '', content_type: 'JSON', body_template: '{"to":"{{to}}","from":"{{from}}","text":"{{text}}"}', auth_header: null, auth_value_set: false, sender: '', prefix: '[TETRA]', last_error: null, last_sent_at: null }));
get('/api/fleet/media', () => ({ enabled: false, api_url: '', webrtc_url: '', record: true, record_days: 90 }));
get('/api/fleet/devices/safety', () => ({ approval: 'ONE', warning_sound_id: null, warning_sec: 3, require_heat: false }));
get('/api/fleet/robot-autonomy', () => ({ config: { watchdog_enabled: false, timeout_sec: 30, action: 'stop', schedule_sync: false }, robots: [], runs: [] }));
get('/api/fleet/work-hours/sites/:id', () => ({ enabled: false, days: [1, 2, 3, 4, 5], start: '09:00', end: '18:00', allow_urgent: true }));
get('/api/fleet/plc/opcua/certificate', () => ({ available: false, error: null, thumbprint: null, subject: null }));
get('/api/fleet/records/retention', () => {
  const days = { missions: 180, simMissions: 30, alerts: 180, simAlerts: 30, audit: 365, logs: 30, tracks: 30, measurements: 90, messages: 90 };
  return { days, defaults: days, env: days, saved: {}, last_run: null };
});
get('/api/fleet/replay', ({ query }) => ({ site_id: num(query.site_id), site_name: '', from: num(query.from), to: num(query.to), robots: [], spaces: [], missions: [], alerts: [] }));
get('/api/fleet/system/remote', () => ({ ssh: false, sftp: false, targets: [], sessions: [] }));
put('/api/fleet/system/remote', () => demoOnly('원격 접속'));
post('/api/fleet/system/remote/sessions', () => demoOnly('원격 접속'));
get('/api/fleet/system/vpn', () => ({
  kind: 'WIREGUARD', interface: 'tetra-vpn', ready: true, setup_problem: null, setup_command: '', enabled: false, running: false, problem: null, last_apply: null,
  server: { kind: 'WIREGUARD', enabled: false, port: 51820, subnet: '10.8.0.0/24', endpoint: null, peer_to_peer: false, address: '10.8.0.1', public_key: null, endpoint_full: null },
  local_addresses: [], peers: [],
}));
put('/api/fleet/system/vpn', () => demoOnly('VPN 서버'));
for (const p of ['/api/fleet/system/vpn/apply', '/api/fleet/system/vpn/server-key', '/api/fleet/system/vpn/peers']) post(p, () => demoOnly('VPN 서버'));
get('/api/fleet/system/robot-updates', () => ({ active: false, run: null, robots: [] }));
post('/api/fleet/system/robot-updates', () => demoOnly('로봇 소프트웨어 업데이트'));
// 관제 PC 사용률: 값이 없으면 화면에 "—" 만 보인다
get('/api/fleet/stats/server', () => ({
  at: iso(), cpu_usage: Math.round(18 + 6 * Math.sin(Date.now() / 20_000)), memory_usage: 41, disk_usage: 37,
  cpu_count: 8, memory_total: 16 * 1024 ** 3, process_memory: 310 * 1024 ** 2, load_1m: 0.62,
}));
