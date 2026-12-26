#!/bin/bash
# 모의매매 서버 설치 (Ubuntu 24.04 / Debian 12, root). 여러 번 실행해도 기록과 비밀번호는 유지됨
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
REPO=https://github.com/mangoslush7/paper APP=/opt/paper DATA=/var/lib/paper CONF=/etc/paper.env
[ "$(id -u)" = 0 ] || { echo "sudo로 실행해 주세요"; exit 1; }

# 작은 서버(512MB)를 위한 스왑
if [ ! -f /swapfile ]; then fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi

apt-get update -q
apt-get install -yq git curl ca-certificates xz-utils openssl caddy

# Node.js 22 (공식 배포본, 체크섬 확인)
case "$(uname -m)" in x86_64) A=x64;; aarch64) A=arm64;; *) echo "지원하지 않는 CPU"; exit 1;; esac
if ! /opt/node/bin/node -e 'require("node:sqlite")' 2>/dev/null; then
  T=$(mktemp -d); cd "$T"; U=https://nodejs.org/dist/latest-v22.x
  curl -fsSL "$U/SHASUMS256.txt" -o sums; F=$(awk '{print $2}' sums | grep -E "^node-v22[0-9.]*-linux-$A\.tar\.xz$")
  curl -fsSL "$U/$F" -o "$F"; grep " $F\$" sums | sha256sum -c -
  rm -rf /opt/node; mkdir -p /opt/node; tar -xJf "$F" -C /opt/node --strip-components=1; cd /; rm -rf "$T"
fi

id paper >/dev/null 2>&1 || useradd --system --home "$DATA" --shell /usr/sbin/nologin paper
install -d -o paper -g paper -m 700 "$DATA"
if [ -d "$APP/.git" ]; then git -C "$APP" pull -q --ff-only; else git clone -q --depth 1 "$REPO" "$APP"; fi
if [ ! -f "$CONF" ]; then (umask 077; echo "PAPER_PASSWORD=$(openssl rand -hex 32 | cut -c1-16)" > "$CONF"); fi

cat > /etc/systemd/system/paper.service <<'UNIT'
[Unit]
Description=Paper trading server
After=network-online.target
Wants=network-online.target
[Service]
User=paper
EnvironmentFile=/etc/paper.env
Environment=PAPER_DATA=/var/lib/paper PORT=8080 NODE_NO_WARNINGS=1 TZ=Asia/Seoul
ExecStart=/opt/node/bin/node --max-old-space-size=220 /opt/paper/server.js
Restart=always
RestartSec=5
MemoryMax=420M
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/paper
[Install]
WantedBy=multi-user.target
UNIT

# 부팅할 때마다 현재 공인 IP로 https 주소를 만듦 (sslip.io: IP를 도메인처럼 쓰게 해주는 무료 서비스)
cat > /usr/local/sbin/paper-address <<'ADDR'
#!/bin/bash
set -eu
for i in $(seq 30); do
  T=$(curl -fsS -m 3 -X PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' 2>/dev/null || true)
  IP=$(curl -fsS -m 3 -H "X-aws-ec2-metadata-token: $T" http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || curl -fsS -m 5 https://checkip.amazonaws.com || true)
  [[ "$IP" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] && break; IP=; sleep 2
done
[ -n "$IP" ] || { echo "공인 IP를 찾지 못했어요"; exit 1; }
H="${IP//./-}.sslip.io"; echo "$H" > /etc/caddy/paper-host
printf '%s {\n\tencode gzip\n\treverse_proxy 127.0.0.1:8080\n}\n' "$H" > /etc/caddy/Caddyfile
ADDR
chmod 755 /usr/local/sbin/paper-address
cat > /etc/systemd/system/paper-address.service <<'UNIT'
[Unit]
Description=Set https address for paper
After=network-online.target
Wants=network-online.target
Before=caddy.service
[Service]
Type=oneshot
ExecStart=/usr/local/sbin/paper-address
[Install]
WantedBy=multi-user.target
UNIT

cat > /usr/local/bin/paper-info <<'INFO'
#!/bin/bash
[ "$(id -u)" = 0 ] || exec sudo "$0" "$@"
C=$(curl -s -m 10 -o /dev/null -w '%{http_code}' https://fapi.binance.com/fapi/v1/time || true)
case "$C" in 200) B="정상";; 451|403) B="막힘 (HTTP $C): 이 서버 지역에서는 바이낸스를 쓸 수 없어요";; *) B="응답 없음 (HTTP $C)";; esac
echo; echo "주소      https://$(cat /etc/caddy/paper-host 2>/dev/null)"
echo "비밀번호  $(sed -n 's/^PAPER_PASSWORD=//p' /etc/paper.env)"
echo "바이낸스  $B"
echo "매매 서버 $(systemctl is-active paper)   시세 $(curl -s -m 5 http://127.0.0.1:8080/health || echo 없음)"
echo "저장 용량 $(du -sh /var/lib/paper 2>/dev/null | cut -f1) 사용, $(df -h / | awk 'NR==2{print $4}') 남음"; echo
INFO
cat > /usr/local/bin/paper-update <<'UPD'
#!/bin/bash
[ "$(id -u)" = 0 ] || exec sudo "$0" "$@"
set -e; git -C /opt/paper pull -q --ff-only; systemctl restart paper; git -C /opt/paper log -1 --format='업데이트 완료: %h %s'
UPD
chmod 755 /usr/local/bin/paper-info /usr/local/bin/paper-update

systemctl daemon-reload
systemctl enable -q paper-address paper caddy
systemctl restart paper-address paper caddy
sleep 8; paper-info
