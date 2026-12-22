#!/usr/bin/env bash
# TETRA 싱글 관제 UI 정적 데모를 site/single/ 로 빌드한다.
#   SINGLE_UI_DIR  원본 UI 폴더 (기본: scripts/update_demos.sh 가 받아 둔 .upstream/single/tetra-single-ui)
#   SINGLE_OUT_DIR 출력 폴더 (기본: ../../site/single)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export SINGLE_UI_DIR="$(cd "${SINGLE_UI_DIR:-$HERE/../../.upstream/single/tetra-single-ui}" && pwd)"
export SINGLE_OUT_DIR="${SINGLE_OUT_DIR:-$HERE/../../site/single}"

if [ ! -d "$SINGLE_UI_DIR/node_modules" ]; then
  echo "[single-demo] installing upstream dependencies in $SINGLE_UI_DIR"
  (cd "$SINGLE_UI_DIR" && npm ci --no-audit --no-fund)
fi

# 이 폴더의 설정·대역 파일이 원본과 같은 패키지(axios 등)를 쓰도록 원본 node_modules 를 가리킨다
# (같은 파일인지 -ef 로 본다: Windows Git Bash 는 같은 폴더를 /tmp/… 와 /c/… 로 달리 적어 readlink 비교가 늘 어긋난다)
if ! [ "$HERE/node_modules/axios/package.json" -ef "$SINGLE_UI_DIR/node_modules/axios/package.json" ]; then
  rm -rf "$HERE/node_modules"
  case "$(uname -s)" in
    # Git Bash 의 ln -s 는 관리자·개발자 모드가 아니면 링크 대신 복사본을 만든다 → 교차점(junction). NTFS 에서만 된다 (exFAT 은 안 됨)
    MINGW*|MSYS*|CYGWIN*) cmd //c mklink //J "$(cygpath -w "$HERE/node_modules")" "$(cygpath -w "$SINGLE_UI_DIR/node_modules")" > /dev/null ;;
    *) ln -s "$SINGLE_UI_DIR/node_modules" "$HERE/node_modules" ;;
  esac
  if ! [ "$HERE/node_modules/axios/package.json" -ef "$SINGLE_UI_DIR/node_modules/axios/package.json" ]; then
    echo "[single-demo] $HERE/node_modules 를 원본 node_modules 링크로 만들지 못했습니다 (복사본이면 목업이 요청을 못 받아 404 가 납니다)" >&2
    exit 1
  fi
fi

cd "$HERE"
"$SINGLE_UI_DIR/node_modules/.bin/vite" build --config "$HERE/vite.config.ts"
BRAND="$(cd "$HERE/../../site/assets" && pwd)"  # 사이트 공용 아이콘 (TETRA ROBOT 조직 아이콘)
cp "$BRAND/../favicon.ico" "$SINGLE_OUT_DIR/favicon.ico"
cp "$BRAND/favicon.svg" "$SINGLE_OUT_DIR/favicon.svg"
cp "$BRAND/apple-touch-icon.png" "$SINGLE_OUT_DIR/apple-touch-icon.png"
echo "[single-demo] built into $(cd "$SINGLE_OUT_DIR" && pwd)"
