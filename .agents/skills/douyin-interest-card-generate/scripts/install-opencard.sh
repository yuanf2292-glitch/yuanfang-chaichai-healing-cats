#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_DIR="${SKILL_DIR}/templates/fragments/opencard"

usage() {
  cat <<'EOF'
Usage:
  ./scripts/install-opencard.sh <microapp_root> [--service-domain open|closed] [--force] [--reuse]

Description:
  Install the opencard template into an initialized microapp project.
  Also injects the server CardDataModule (dy_card/data).
  The opencard directory is installed as an independent pnpm project.
  --service-domain closed injects CardDataModule into closed-domain-server/
  and declares the card routes as closed-domain routes.
  --reuse preserves an existing opencard/ UI and only installs or migrates
  the server-side CardDataModule and routing configuration.
  This script only supports the latest microapp template that already exposes
  the root dev/build/lint scripts.
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

DEST_INPUT="$1"
shift

FORCE=false
REUSE_OPENCARD=false
SERVICE_DOMAIN=open
while [[ $# -gt 0 ]]; do
  case "$1" in
    --service-domain)
      SERVICE_DOMAIN="${2:-}"
      if [[ "$SERVICE_DOMAIN" != "open" && "$SERVICE_DOMAIN" != "closed" ]]; then
        echo "ERROR: --service-domain must be open or closed" >&2
        usage
        exit 1
      fi
      shift 2
      ;;
    --force)
      FORCE=true
      shift
      ;;
    --reuse)
      REUSE_OPENCARD=true
      shift
      ;;
    *)
      echo "ERROR: unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

DEST_ABS="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$DEST_INPUT")"
WORKSPACE_FILE="${DEST_ABS}/pnpm-workspace.yaml"
ROOT_PACKAGE="${DEST_ABS}/package.json"
OPENCARD_DIR="${DEST_ABS}/opencard"
SERVER_CARD_DATA_DIR="${DEST_ABS}/server/src/card-data"
APP_MODULE="${DEST_ABS}/server/src/app.module.ts"
SERVER_TSCONFIG="${DEST_ABS}/server/tsconfig.json"
CARD_ROUTING_CONFIG="${DEST_ABS}/config/card-routing.json"
SERVER_CARD_DATA_SRC="${TEMPLATE_DIR}/server-src/card-data"
CLOSED_DOMAIN_SERVER_DIR="${DEST_ABS}/closed-domain-server"
OPEN_CARD_DATA_DIR="${DEST_ABS}/server/src/card-data"
OPEN_APP_MODULE="${DEST_ABS}/server/src/app.module.ts"
CLOSED_CARD_DATA_DIR="${CLOSED_DOMAIN_SERVER_DIR}/src/card-data"
CLOSED_APP_MODULE="${CLOSED_DOMAIN_SERVER_DIR}/src/app.module.ts"

if [[ ! -d "$DEST_ABS" ]]; then
  echo "ERROR: project root not found: $DEST_ABS" >&2
  exit 1
fi

if [[ ! -d "$TEMPLATE_DIR" ]]; then
  echo "ERROR: opencard template directory not found: $TEMPLATE_DIR" >&2
  exit 1
fi

if [[ ! -f "$WORKSPACE_FILE" || ! -f "$ROOT_PACKAGE" ]]; then
  echo "ERROR: target is not a valid microapp root: $DEST_ABS" >&2
  exit 1
fi

if [[ "$SERVICE_DOMAIN" == "closed" ]]; then
  for required_path in \
    "${CLOSED_DOMAIN_SERVER_DIR}/package.json" \
    "${CLOSED_DOMAIN_SERVER_DIR}/src/app.module.ts"; do
    if [[ ! -e "$required_path" ]]; then
      echo "ERROR: closed-domain service is required for --service-domain closed: ${required_path}" >&2
      exit 1
    fi
  done
  SERVER_CARD_DATA_DIR="${CLOSED_DOMAIN_SERVER_DIR}/src/card-data"
  APP_MODULE="${CLOSED_DOMAIN_SERVER_DIR}/src/app.module.ts"
  SERVER_TSCONFIG="${CLOSED_DOMAIN_SERVER_DIR}/tsconfig.json"
else
  SERVER_CARD_DATA_DIR="${DEST_ABS}/server/src/card-data"
  APP_MODULE="${DEST_ABS}/server/src/app.module.ts"
  SERVER_TSCONFIG="${DEST_ABS}/server/tsconfig.json"
fi

if [[ "$SERVICE_DOMAIN" == "closed" ]]; then
  OTHER_CARD_DATA_DIR="$OPEN_CARD_DATA_DIR"
  OTHER_APP_MODULE="$OPEN_APP_MODULE"
else
  OTHER_CARD_DATA_DIR="$CLOSED_CARD_DATA_DIR"
  OTHER_APP_MODULE="$CLOSED_APP_MODULE"
fi

has_source_files() {
  local directory="$1"
  [[ -d "$directory" ]] && find "$directory" -type f -print -quit | grep -q .
}

remove_card_data_registration() {
  local app_module="$1"
  if [[ ! -f "$app_module" ]]; then
    return 0
  fi

  python3 - "$app_module" <<'PY'
from pathlib import Path
import re
import sys

path = Path(sys.argv[1])
content = path.read_text(encoding="utf-8")
content = re.sub(
    r"^import\s+\{\s*CardDataModule\s*\}\s+from\s+['\"]\./card-data/card-data\.module['\"];\s*\n",
    "",
    content,
    flags=re.MULTILINE,
)
imports_match = re.search(
    r"(?P<prefix>^[ \t]*imports\s*:\s*)\[(?P<items>[^\]]*)\](?P<suffix>,?[ \t]*\n)",
    content,
    flags=re.MULTILINE | re.DOTALL,
)
if imports_match:
    items = [
        item.strip()
        for item in imports_match.group("items").split(",")
        if item.strip() and item.strip() != "CardDataModule"
    ]
    replacement = (
        f"{imports_match.group('prefix')}[{', '.join(items)}]"
        f"{imports_match.group('suffix')}"
        if items
        else ""
    )
    content = content[:imports_match.start()] + replacement + content[imports_match.end():]
path.write_text(content, encoding="utf-8")
print(f"OK: removed CardDataModule from {path}")
PY
}

for required_script in dev build lint; do
  if grep -q "\"${required_script}\"" "$ROOT_PACKAGE"; then
    continue
  fi
  cat >&2 <<EOF
ERROR: current project does not expose the required root scripts.
Reason: ${ROOT_PACKAGE} is missing "${required_script}".
This script will not backport old templates.
Keep the existing project unchanged. Follow references/common/legacy-project-compatibility.md for an in-place upgrade.
EOF
  exit 1
done

if [[ -e "$OPENCARD_DIR" && "$REUSE_OPENCARD" != "true" && "$FORCE" != "true" ]]; then
  echo "ERROR: ${OPENCARD_DIR} already exists. Use --reuse to preserve it or --force to overwrite it." >&2
  exit 1
fi

if [[ "$REUSE_OPENCARD" == "true" && ! -d "$OPENCARD_DIR" ]]; then
  echo "ERROR: --reuse requires an existing opencard/ directory: ${OPENCARD_DIR}" >&2
  exit 1
fi

if [[ "$REUSE_OPENCARD" != "true" ]]; then
  mkdir -p "$OPENCARD_DIR"

  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete \
      --exclude='node_modules/' \
      --exclude='.swc/' \
      --exclude='dist/' \
      --exclude='dist-*/' \
      --exclude='server-src/' \
      "$TEMPLATE_DIR/" "$OPENCARD_DIR/"
  else
    find "$OPENCARD_DIR" -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null || true
    (
      cd "$TEMPLATE_DIR"
      find . -mindepth 1 -maxdepth 1 \
        ! -name 'node_modules' \
        ! -name '.swc' \
        ! -name 'dist' \
        ! -name 'dist-*' \
        ! -name 'server-src' \
        -exec cp -R {} "$OPENCARD_DIR/" \;
    )
  fi
else
  echo "OK: reusing existing opencard UI at ${OPENCARD_DIR}"
fi

if [[ "$REUSE_OPENCARD" != "true" ]]; then
  echo "OK: installed opencard template at ${OPENCARD_DIR}"
fi

if [[ ! -d "$SERVER_CARD_DATA_SRC" ]]; then
  echo "ERROR: server card-data fragment not found: $SERVER_CARD_DATA_SRC" >&2
  exit 1
fi

MOVED_CARD_DATA=false
if has_source_files "$OTHER_CARD_DATA_DIR"; then
  if [[ "$FORCE" != "true" ]]; then
    echo "ERROR: CardDataModule already exists in the other service: ${OTHER_CARD_DATA_DIR}" >&2
    echo "Use --force --reuse to migrate the existing server module without replacing opencard UI." >&2
    exit 1
  fi
  if has_source_files "$SERVER_CARD_DATA_DIR"; then
    echo "ERROR: CardDataModule exists in both service domains; resolve the duplicate manually." >&2
    exit 1
  fi
  mkdir -p "$(dirname "$SERVER_CARD_DATA_DIR")"
  mv "$OTHER_CARD_DATA_DIR" "$SERVER_CARD_DATA_DIR"
  remove_card_data_registration "$OTHER_APP_MODULE"
  MOVED_CARD_DATA=true
  echo "OK: migrated CardDataModule to ${SERVICE_DOMAIN}-domain service"
fi

mkdir -p "$(dirname "$SERVER_CARD_DATA_DIR")"
if [[ "$MOVED_CARD_DATA" != "true" && "$REUSE_OPENCARD" != "true" ]]; then
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "$SERVER_CARD_DATA_SRC/" "$SERVER_CARD_DATA_DIR/"
  else
    cp -R "$SERVER_CARD_DATA_SRC/." "$SERVER_CARD_DATA_DIR/"
  fi
elif [[ "$MOVED_CARD_DATA" != "true" ]]; then
  if has_source_files "$SERVER_CARD_DATA_DIR"; then
    echo "OK: reusing existing CardDataModule at ${SERVER_CARD_DATA_DIR}"
  elif command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "$SERVER_CARD_DATA_SRC/" "$SERVER_CARD_DATA_DIR/"
  else
    cp -R "$SERVER_CARD_DATA_SRC/." "$SERVER_CARD_DATA_DIR/"
  fi
fi
echo "OK: installed server CardDataModule at ${SERVER_CARD_DATA_DIR}"

python3 - "$APP_MODULE" <<'PY'
from pathlib import Path
import re
import sys

path = Path(sys.argv[1])
content = path.read_text(encoding="utf-8")
if "CardDataModule" in content:
    print("SKIP: CardDataModule already registered in app.module.ts")
    sys.exit(0)

card_data_import = "import { CardDataModule } from './card-data/card-data.module';"
imports = list(re.finditer(r"^import .*?;\n", content, re.MULTILINE))
if imports:
    insert_at = imports[-1].end()
    content = content[:insert_at] + card_data_import + "\n" + content[insert_at:]
else:
    content = card_data_import + "\n" + content

if not re.search(r"@Module\(\{[\s\S]*?imports:\s*\[", content):
    content = re.sub(
        r"@Module\(\{\n",
        "@Module({\n  imports: [CardDataModule],\n",
        content,
        count=1,
    )
else:
    content = re.sub(
        r"(imports:\s*\[)",
        r"\1CardDataModule, ",
        content,
        count=1,
    )

path.write_text(content, encoding="utf-8")
print("OK: registered CardDataModule in app.module.ts")
PY

python3 - "$SERVER_TSCONFIG" <<'PY'
import json
from pathlib import Path
import sys

path = Path(sys.argv[1])
data = json.loads(path.read_text(encoding="utf-8"))
compiler = data.setdefault("compilerOptions", {})
compiler.pop("paths", None)
compiler["rootDir"] = "./src"
compiler["tsBuildInfoFile"] = "./dist/tsconfig.build.tsbuildinfo"
data["include"] = ["src/**/*"]
path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("OK: patched server/tsconfig.json (rootDir=src, include src only)")
PY

python3 - "$CARD_ROUTING_CONFIG" "$SERVICE_DOMAIN" "$REUSE_OPENCARD" <<'PY'
import json
from pathlib import Path
import sys

path = Path(sys.argv[1])
service_domain = sys.argv[2]
# Preserve routing declarations and extension fields, including cardType, in every install mode.
data = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
if not isinstance(data, dict):
    raise SystemExit("ERROR: card-routing.json must contain an object")
data.setdefault("version", 1)
card_data = data.setdefault("cardData", {})
if not isinstance(card_data, dict):
    raise SystemExit("ERROR: cardData must contain an object")
card_path = card_data.setdefault("path", "/api/dy_card/data")
routes = card_data.setdefault("routes", [])
if not isinstance(routes, list) or not all(isinstance(route, str) for route in routes):
    raise SystemExit("ERROR: cardData.routes must contain an array of paths")
for route in [card_path, "/api/dy_card/data"]:
    if route not in routes:
        routes.append(route)
card_data["serviceDomain"] = service_domain
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"OK: declared {service_domain}-domain card routing in config/card-routing.json")
PY

echo "Next step:"
echo "pnpm dev"
