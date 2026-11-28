#!/bin/bash
# ==============================================================================
# اسکریپت متوقف‌سازی کامل و تمیز تمام سرویس‌های سامانه آزمون تستی
# Robust Self-Contained Shutdown Script
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." >/dev/null 2>&1 && pwd)"

DATA_DIR="$PROJECT_ROOT/data"
POSTGRES_DATA="$DATA_DIR/postgres"
PID_DIR="$DATA_DIR/pids"

echo "=========================================================="
echo "  متوقف‌سازی سرویس‌های سامانه کوییز (PostgreSQL, Django, Vite)"
echo "=========================================================="

# 1. متوقف‌سازی فرانت‌اند Vite
echo "[1/3] متوقف‌سازی فرانت‌اند Vite..."
if [ -f "$PID_DIR/vite.pid" ]; then
    VITE_PID=$(cat "$PID_DIR/vite.pid")
    kill $VITE_PID 2>/dev/null || true
    rm -f "$PID_DIR/vite.pid"
fi
fuser -k 5173/tcp 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
echo "  فرانت‌اند Vite متوقف شد."

# 2. متوقف‌سازی بک‌اند جنگو
echo "[2/3] متوقف‌سازی سرور بک‌اند جنگو..."
if [ -f "$PID_DIR/django.pid" ]; then
    DJANGO_PID=$(cat "$PID_DIR/django.pid")
    kill $DJANGO_PID 2>/dev/null || true
    rm -f "$PID_DIR/django.pid"
fi
fuser -k 8000/tcp 2>/dev/null || true
pkill -f "runserver" 2>/dev/null || true
echo "  سرور بک‌اند جنگو متوقف شد."

# 3. متوقف‌سازی PostgreSQL
echo "[3/3] متوقف‌سازی سرور پایگاه داده PostgreSQL..."
if [ -f "$PID_DIR/postgres.pid" ]; then
    PG_PID=$(cat "$PID_DIR/postgres.pid")
    kill -9 $PG_PID 2>/dev/null || true
    rm -f "$PID_DIR/postgres.pid"
fi
pg_ctl -D "$POSTGRES_DATA" -m immediate stop 2>/dev/null || true
fuser -k 5433/tcp 2>/dev/null || true
pkill -x postgres 2>/dev/null || true
rm -f /tmp/.s.PGSQL.5433* "$POSTGRES_DATA/postmaster.pid" 2>/dev/null || true
echo "  سرور PostgreSQL متوقف شد."

echo "=========================================================="
echo "  تمام سرویس‌ها با موفقیت خاموش شدند."
echo "=========================================================="
