#!/usr/bin/env bash
# ============================================================
# Pasang domain resmi untuk situs GitHub Pages repo ini.
#
# Jalankan SETELAH record DNS aktif dan domain sudah terdaftar:
#
#   bash scripts/setup-domain.sh                 # periksa DNS, pasang domain, aktifkan HTTPS
#   bash scripts/setup-domain.sh --check         # hanya periksa DNS (tanpa mengubah apa pun)
#   bash scripts/setup-domain.sh --yes           # tanpa konfirmasi interaktif
#   bash scripts/setup-domain.sh --skip-dns      # lewati pemeriksaan DNS
#   bash scripts/setup-domain.sh --https-only    # hanya tunggu sertifikat + Enforce HTTPS
#   bash scripts/setup-domain.sh --domain contoh.or.id
#
# Prasyarat: `gh` sudah login (gh auth login) dan punya akses admin repo,
# serta `dig` tersedia (bawaan macOS/Linux).
# ============================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

DOMAIN="wahdahkonawe.or.id"
ASSUME_YES=0
CHECK_ONLY=0
SKIP_DNS=0
HTTPS_ONLY=0
CERT_TIMEOUT=1200
BRANCH="main"

A_RECORDS=(
  185.199.108.153
  185.199.109.153
  185.199.110.153
  185.199.111.153
)
AAAA_RECORDS=(
  "2606:50c0:8000::153"
  "2606:50c0:8001::153"
  "2606:50c0:8002::153"
  "2606:50c0:8003::153"
)

while [ $# -gt 0 ]; do
  case "$1" in
    --domain) DOMAIN="${2:?Nilai --domain kosong}"; shift 2 ;;
    --check) CHECK_ONLY=1; shift ;;
    --yes|-y) ASSUME_YES=1; shift ;;
    --skip-dns) SKIP_DNS=1; shift ;;
    --https-only) HTTPS_ONLY=1; shift ;;
    --timeout) CERT_TIMEOUT="${2:?Nilai --timeout kosong}"; shift 2 ;;
    --branch) BRANCH="${2:?Nilai --branch kosong}"; shift 2 ;;
    -h|--help) sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Argumen tidak dikenal: $1" >&2; exit 2 ;;
  esac
done

ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
bad()  { printf '  \033[31m✗\033[0m %s\n' "$*"; }
step() { printf '\n\033[1m%s\033[0m\n' "$*"; }

need() {
  command -v "$1" >/dev/null 2>&1 || { echo "Perintah '$1' tidak ditemukan." >&2; exit 1; }
}

need dig
need gh
need git
need curl

if ! gh auth status >/dev/null 2>&1; then
  echo "gh belum login. Jalankan: gh auth login" >&2
  exit 1
fi

REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
USER="$(gh api user --jq .login)"
PAGES_HOST="${USER}.github.io"

if [ "$HTTPS_ONLY" -eq 0 ]; then
  step "Repo: $REPO  •  Domain: $DOMAIN"

  # ---------------------------------------------------------------- DNS
  if [ "$SKIP_DNS" -eq 0 ]; then
    step "1. Memeriksa DNS $DOMAIN"

    A_FOUND="$(dig +short A "$DOMAIN" | grep -E '^[0-9.]+$' | sort -u || true)"
    AAAA_FOUND="$(dig +short AAAA "$DOMAIN" | grep -E '^[0-9a-fA-F:]+$' | sort -u || true)"
    WWW_CNAME="$(dig +short CNAME "www.$DOMAIN" | sed 's/\.$//' | sort -u || true)"

    DNS_ERRORS=0

    for ip in "${A_RECORDS[@]}"; do
      if printf '%s\n' "$A_FOUND" | grep -qx "$ip"; then
        ok "A  @  $ip"
      else
        bad "A  @  $ip  (belum ada)"
        DNS_ERRORS=1
      fi
    done

    EXTRA_A="$(printf '%s\n' "$A_FOUND" | grep -v -F -x -e "${A_RECORDS[0]}" -e "${A_RECORDS[1]}" -e "${A_RECORDS[2]}" -e "${A_RECORDS[3]}" || true)"
    if [ -n "$EXTRA_A" ]; then
      warn "Record A lain terdeteksi (bisa mengganggu): $(echo "$EXTRA_A" | tr '\n' ' ')"
    fi

    AAAA_OK=1
    for ip in "${AAAA_RECORDS[@]}"; do
      if printf '%s\n' "$AAAA_FOUND" | grep -qx "$ip"; then
        ok "AAAA  @  $ip"
      else
        AAAA_OK=0
      fi
    done
    if [ "$AAAA_OK" -eq 0 ]; then
      if [ -z "$AAAA_FOUND" ]; then
        warn "AAAA belum ada — opsional, IPv6 tidak akan aktif."
      else
        warn "AAAA ada tetapi tidak lengkap/mengarah ke tempat lain — sebaiknya disamakan atau dihapus."
      fi
    fi

    if [ -z "$WWW_CNAME" ]; then
      warn "CNAME www belum ada (disarankan: www → $PAGES_HOST)."
    elif printf '%s\n' "$WWW_CNAME" | grep -qx "$PAGES_HOST"; then
      ok "CNAME  www  $PAGES_HOST"
    else
      bad "CNAME  www  mengarah ke '$WWW_CNAME' (seharusnya $PAGES_HOST)"
      DNS_ERRORS=1
    fi

    TXT_NAME="_github-pages-challenge-${USER}.${DOMAIN}"
    TXT_VALUE="$(dig +short TXT "$TXT_NAME" | tr -d '"' | head -1 || true)"
    if [ -n "$TXT_VALUE" ]; then
      ok "TXT verifikasi domain ada ($TXT_NAME)"
    else
      warn "TXT verifikasi belum ada: $TXT_NAME"
      warn "Buat di GitHub → Settings → Pages → Add a domain, lalu pasang nilainya di DNS."
    fi

    if [ "$DNS_ERRORS" -ne 0 ]; then
      echo
      echo "DNS belum siap. Perbaiki record di atas lalu jalankan ulang skrip ini." >&2
      exit 1
    fi
    echo
    ok "DNS mengarah ke GitHub Pages."
    if [ -z "${TXT_VALUE:-}" ]; then
      warn "Lanjut tanpa TXT verifikasi — domain tetap bisa dipakai, tetapi kurang aman dari takeover."
    fi
  else
    warn "Pemeriksaan DNS dilewati (--skip-dns)."
  fi

  if [ "$CHECK_ONLY" -eq 1 ]; then
    step "Selesai (mode --check): tidak ada perubahan pada Pages."
    exit 0
  fi

  # ---------------------------------------------------------- konfirmasi
  if [ "$ASSUME_YES" -eq 0 ]; then
    echo
    echo "Skrip akan: menambah file CNAME, memasang custom domain, dan mengaktifkan Enforce HTTPS."
    printf "Lanjutkan? [y/N] "
    read -r answer || answer=""
    case "$answer" in
      y|Y|ya|YA) ;;
      *) echo "Dibatalkan."; exit 0 ;;
    esac
  fi

  # ------------------------------------------------------------ CNAME file
  step "2. Menambahkan file CNAME"
  if [ -f CNAME ] && [ "$(tr -d '[:space:]' < CNAME)" = "$DOMAIN" ]; then
    ok "CNAME sudah berisi $DOMAIN"
  else
    printf '%s\n' "$DOMAIN" > CNAME
    git add CNAME
    git commit -q -m "Arahkan GitHub Pages ke domain $DOMAIN"
    git push origin "$BRANCH"
    ok "CNAME dibuat dan di-push."
  fi

  # ------------------------------------------------------- custom domain
  step "3. Memasang custom domain di GitHub Pages"
  gh api -X PUT "repos/$REPO/pages" \
    -f "cname=$DOMAIN" \
    -f "build_type=legacy" \
    -f "source[branch]=$BRANCH" \
    -f "source[path]=/" >/dev/null
  CURRENT="$(gh api "repos/$REPO/pages" --jq '.cname')"
  if [ "$CURRENT" = "$DOMAIN" ]; then
    ok "Custom domain terpasang: $CURRENT"
  else
    bad "GitHub melaporkan cname='$CURRENT' (diharapkan '$DOMAIN')."
    exit 1
  fi

  step "4. Menunggu build GitHub Pages"
  for _ in $(seq 1 30); do
    STATUS="$(gh api "repos/$REPO/pages/builds/latest" --jq '.status' 2>/dev/null || echo "")"
    [ "$STATUS" = "built" ] && break
    sleep 10
  done
  ok "Build terakhir: ${STATUS:-tidak diketahui}"
fi

# --------------------------------------------------------------- HTTPS
step "5. Menunggu sertifikat HTTPS (maks ${CERT_TIMEOUT}s)"
ELAPSED=0
CERT_STATE=""
while [ "$ELAPSED" -lt "$CERT_TIMEOUT" ]; do
  CERT_STATE="$(gh api "repos/$REPO/pages" --jq '.https_certificate.state // "none"' 2>/dev/null || echo "none")"
  case "$CERT_STATE" in
    approved|issued|uploaded) break ;;
  esac
  printf '  ... status sertifikat: %s\r' "$CERT_STATE"
  sleep 20
  ELAPSED=$((ELAPSED + 20))
done
echo
case "$CERT_STATE" in
  approved|issued|uploaded)
    ok "Sertifikat siap ($CERT_STATE)."
    step "6. Mengaktifkan Enforce HTTPS"
    gh api -X PUT "repos/$REPO/pages" \
      -f "cname=$DOMAIN" \
      -F "https_enforced=true" >/dev/null
    if [ "$(gh api "repos/$REPO/pages" --jq '.https_enforced')" = "true" ]; then
      ok "Enforce HTTPS aktif."
    else
      bad "Enforce HTTPS belum aktif; coba lagi beberapa menit kemudian dengan:"
      echo "     bash scripts/setup-domain.sh --https-only"
    fi
    ;;
  *)
    warn "Sertifikat belum terbit (status: $CERT_STATE)."
    warn "Tunggu beberapa menit lalu jalankan: bash scripts/setup-domain.sh --https-only"
    exit 3
    ;;
esac

# ------------------------------------------------------------- verifikasi
step "7. Verifikasi alamat"
CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://$DOMAIN/" || true)"
if [ "$CODE" = "200" ]; then
  ok "https://$DOMAIN/ → 200"
else
  bad "https://$DOMAIN/ → ${CODE:-gagal}"
fi
WWW_CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://www.$DOMAIN/" || true)"
if [ "$WWW_CODE" = "200" ] || [ "$WWW_CODE" = "301" ] || [ "$WWW_CODE" = "302" ]; then
  ok "https://www.$DOMAIN/ → $WWW_CODE"
else
  warn "https://www.$DOMAIN/ → ${WWW_CODE:-gagal} (cek CNAME www)"
fi

echo
echo "Selesai. Situs: https://$DOMAIN/"
