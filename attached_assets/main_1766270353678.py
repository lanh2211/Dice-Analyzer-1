# ===========================================
# PHÚC LÀNH TOOL – TÀI XỈU AI CHUẨN REPLIT
# ===========================================

import sqlite3
import requests
from fastapi import FastAPI
from fastapi.responses import JSONResponse
import uvicorn
import threading
import time
from datetime import datetime

ACCESS_TOKEN = ""  # Điền token thật của bạn
API_URL = f"https://taixiu.backend-98423498294223x1.online/api/luckydice/GetSoiCau?access_token={ACCESS_TOKEN}"
DB = "phuclanh_taixiu.db"

app = FastAPI(title="Phúc Lành Tool API")

# =========================
# Biến global
# =========================
last_saved_session = 0  # Lưu SessionId phiên cuối đã xử lý

# =========================
# Khởi tạo DB
# =========================
def init_db():
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS cau (
            session INTEGER UNIQUE,
            time TEXT,
            hour TEXT,
            result TEXT,
            predict TEXT,
            winlose TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()

# =========================
# Lưu phiên vào DB
# =========================
def save_session(session, result, predict, winlose):
    now = datetime.now()
    hour = now.strftime("%H:%M")
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("""
        INSERT OR IGNORE INTO cau (session, time, hour, result, predict, winlose)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (session, now.isoformat(), hour, result, predict, winlose))
    conn.commit()
    conn.close()

# =========================
# Dự đoán theo khung giờ
# =========================
def predict_by_hour(hour):
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("SELECT result FROM cau WHERE hour=? ORDER BY session DESC LIMIT 50", (hour,))
    rows = [r[0] for r in c.fetchall()]
    conn.close()
    if not rows:
        return None
    t = rows.count("T")
    x = rows.count("X")
    return "T" if t > x else "X"

# =========================
# Fetch phiên mới từ API
# =========================
def fetch_data():
    global last_saved_session
    try:
        res = requests.get(API_URL, timeout=5).json()
        if not res:
            return

        # Lọc các phiên chưa xử lý
        new_sessions = [s for s in res if s["SessionId"] > last_saved_session]
        if not new_sessions:
            return  # Chưa có phiên mới

        # Sắp xếp theo CreatedDate tăng dần
        new_sessions.sort(key=lambda x: x["CreatedDate"])
        for newest in new_sessions:
            sid = newest["SessionId"]
            bet_side = newest["BetSide"]
            result = "X" if bet_side == 1 else "T"

            # Dự đoán theo khung giờ
            hour = datetime.now().strftime("%H:%M")
            predict = predict_by_hour(hour)
            if predict is None:
                predict = "T" if result == "X" else "X"

            winlose = "Thắng" if predict == result else "Thua"

            # Lưu DB
            save_session(sid, result, predict, winlose)
            last_saved_session = sid

            print(f"🔥 Phiên mới: {sid} | KQ: {result} | Dự đoán: {predict} | {winlose}")

    except Exception as e:
        print("❌ Lỗi fetch:", e)

# =========================
# Auto chạy 24/7
# =========================
def auto_runner():
    while True:
        fetch_data()
        time.sleep(3)  # Check mỗi 3 giây

threading.Thread(target=auto_runner, daemon=True).start()

# =========================
# API xem lịch sử
# =========================
@app.get("/history")
def history():
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("""
        SELECT session, hour, result, predict, winlose
        FROM cau ORDER BY session DESC LIMIT 100
    """)
    rows = c.fetchall()
    conn.close()
    return JSONResponse({"tool": "Phúc Lành Tool", "history": rows})

# =========================
# Chạy server
# =========================
if __name__ == "__main__":
    print("🚀 Phúc Lành Tool đang chạy trên port 8080...")
    uvicorn.run(app, host="0.0.0.0", port=8080)