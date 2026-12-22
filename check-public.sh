#!/bin/sh
# قبل كل نشر: نزّل الصفحة اللي اتنشرت من غير تسجيل دخول واتأكد إن مفيش بيانات شخصية.
# الاستخدام: sh check-public.sh [URL]
set -u
URL="${1:-https://yousfobaid086-cpu.github.io/muhasaba/}"
TMP="$(mktemp)"
curl -s -H 'Cache-Control: no-cache' "$URL?n=$(date +%s)" -o "$TMP"
echo "fetched $(wc -c < "$TMP") bytes from $URL"
BAD=$(grep -o -E 'HIST_SEED|20[0-9]{2}-[0-9]{2}-[0-9]{2}|بنش|دمبل عالي|سحب أرضي|سحب علوي|leg extension|machine squat|leg curl|\+?201[0-9]{9}|yousf' "$TMP" | sort -u)
if [ -n "$BAD" ]; then
  echo "STOP: personal data found in the built page:"
  echo "$BAD"
  rm -f "$TMP"
  exit 1
fi
echo "OK: no personal data in the built page"
rm -f "$TMP"
