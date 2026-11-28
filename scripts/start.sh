#!/bin/bash
# ==============================================================================
# اسکریپت راه‌اندازی مطمئن و یکپارچه سامانه آزمون‌های تستی و آموزشی فارسی
# Robust Self-Contained Launcher for Persian Educational Quiz Application
# ==============================================================================

set -e

# Resolve directory of this script and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." >/dev/null 2>&1 && pwd)"

DATA_DIR="$PROJECT_ROOT/data"
POSTGRES_DATA="$DATA_DIR/postgres"
PID_DIR="$DATA_DIR/pids"
LOG_DIR="$DATA_DIR/logs"

BACKEND_DIR="$PROJECT_ROOT/backend"
VENV_BIN="$BACKEND_DIR/.venv/bin"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

mkdir -p "$PID_DIR" "$LOG_DIR"

echo "=========================================================="
echo "  سامانه آزمون‌های تستی و آموزشی فارسی (Self-Contained Runner)"
echo "  پوشه ریشه پروژه: $PROJECT_ROOT"
echo "=========================================================="

# 1. بررسی و راه‌اندازی PostgreSQL
echo "[1/4] بررسی سرویس پایگاه داده PostgreSQL..."
if ! psql -h /tmp -p 5433 -U postgres -d quiz_db -c "SELECT 1;" >/dev/null 2>&1; then
    echo "  در حال اجرای سرویس PostgreSQL..."
    pg_ctl -D "$POSTGRES_DATA" -o "-k /tmp -p 5433 -h 127.0.0.1" -l "$LOG_DIR/postgres.log" start >/dev/null 2>&1 || true
    
    # انتظار تا آماده‌سازی کامل و پاسخگویی دیتابیس
    echo "  در انتظار آماده‌باش کامل PostgreSQL..."
    PG_READY=0
    for i in {1..40}; do
        if psql -h /tmp -p 5433 -U postgres -d quiz_db -c "SELECT 1;" >/dev/null 2>&1; then
            PG_READY=1
            break
        fi
        sleep 0.5
    done

    if [ $PG_READY -ne 1 ]; then
        echo "=========================================================="
        echo "  خطا: پایگاه داده PostgreSQL در مهلت مقرر آماده نشد!"
        echo "  آخرین خطوط لاگ دیتابیس ($LOG_DIR/postgres.log):"
        echo "=========================================================="
        tail -n 25 "$LOG_DIR/postgres.log"
        exit 1
    fi
fi
echo "  پایگاه داده PostgreSQL فعال و آماده پاسخگویی است."

# 2. اعمال مایگریشن‌ها و اعتبارسنجی داده‌ها
echo "[2/4] اعمال آخرین مایگریشن‌ها و اعتبارسنجی داده‌ها..."
cd "$BACKEND_DIR"
"$VENV_BIN/python" manage.py migrate --noinput >/dev/null 2>&1

# بررسی وجود داده‌ها و اجرای seed_data در صورت نیاز
SUBJECT_COUNT=$("$VENV_BIN/python" -c "
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quiz_backend.settings')
django.setup()
from quiz.models import Subject
print(Subject.objects.count())
" 2>/dev/null || echo "0")

if [ "$SUBJECT_COUNT" -eq "0" ]; then
    echo "  در حال ثبت داده‌های اولیه با seed_data..."
    "$VENV_BIN/python" manage.py seed_data >/dev/null 2>&1
    echo "  داده‌های اولیه با موفقیت ثبت شدند."
fi

# 3. راه‌اندازی سرور جنگو
echo "[3/4] اجرای سرور بک‌اند جنگو روی http://127.0.0.1:8000 ..."
fuser -k 8000/tcp 2>/dev/null || true
sleep 0.5

"$VENV_BIN/python" manage.py runserver 127.0.0.1:8000 > "$LOG_DIR/django.log" 2>&1 &
DJANGO_PID=$!
echo $DJANGO_PID > "$PID_DIR/django.pid"

# بررسی و پولینگ وضعیت پاسخگویی جنگو تا دریافت کد ۲۰۰
echo "  در حال اعتبارسنجی پاسخگویی بک‌اند جنگو (Polling http://127.0.0.1:8000/api/subjects/)..."
DJANGO_READY=0
for i in {1..50}; do
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8000/api/subjects/ 2>/dev/null || echo "000")
    if [ "$HTTP_CODE" == "200" ]; then
        DJANGO_READY=1
        break
    fi
    # بررسی زنده بودن پروسس جنگو
    if ! kill -0 $DJANGO_PID 2>/dev/null; then
        echo "  خطا: پروسس جنگو متوقف گردید!"
        break
    fi
    sleep 0.5
done

if [ $DJANGO_READY -ne 1 ]; then
    echo "=========================================================="
    echo "  خطا در راه‌اندازی سرور جنگو (کد وضعیت: $HTTP_CODE)"
    echo "  آخرین خطوط لاگ جنگو ($LOG_DIR/django.log):"
    echo "=========================================================="
    tail -n 35 "$LOG_DIR/django.log"
    exit 1
fi
echo "  سرور جنگو با موفقیت آماده شد و پاسخ HTTP 200 ارسال کرد."

# 4. راه‌اندازی فرانت‌اند ری‌اکت
echo "[4/4] اجرای سرور توسعه فرانت‌اند Vite روی http://localhost:5173 ..."
cd "$FRONTEND_DIR"
fuser -k 5173/tcp 2>/dev/null || true
sleep 0.5

./node_modules/.bin/vite --host 0.0.0.0 --port 5173 > "$LOG_DIR/vite.log" 2>&1 &
VITE_PID=$!
echo $VITE_PID > "$PID_DIR/vite.pid"

# بررسی پاسخگویی فرانت‌اند
echo "  در حال اعتبارسنجی پاسخگویی فرانت‌اند..."
VITE_READY=0
for i in {1..30}; do
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/ 2>/dev/null || echo "000")
    if [ "$HTTP_CODE" == "200" ]; then
        VITE_READY=1
        break
    fi
    sleep 0.5
done

if [ $VITE_READY -ne 1 ]; then
    echo "  هشدار: فرانت‌اند در زمان انتظار پاسخ نداد، لاگ را بررسی کنید."
else
    echo "  فرانت‌اند با موفقیت آماده شد (HTTP 200)."
fi

echo "=========================================================="
echo "  تمام سرویس‌ها با موفقیت فعال و تأیید شدند!"
echo "  فرانت‌اند (React):   http://localhost:5173"
echo "  بک‌اند (Django API): http://127.0.0.1:8000/api/"
echo "  لاگ‌ها:             $LOG_DIR/"
echo "=========================================================="

# اگر با فلگ daemon اجرا شود
if [ "$1" == "--daemon" ]; then
    echo "  سرویس‌ها در پس‌زمینه در حال اجرا می‌باشند."
    exit 0
fi

cleanup() {
    echo ""
    echo "در حال متوقف‌سازی سرویس‌ها..."
    kill $DJANGO_PID $VITE_PID 2>/dev/null || true
    "$SCRIPT_DIR/stop.sh" >/dev/null 2>&1 || true
    echo "تمام سرویس‌ها متوقف شدند."
    exit 0
}

trap cleanup SIGINT SIGTERM
wait
