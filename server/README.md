# MoneySplit Server (FastAPI)

Python 版本的後端，對外 API 與原本 Node 版完全相容（前端不用改）。

## 啟動
```bash
cd server
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 4000
```

## 環境變數
參考 `.env.example`；`.env` 會自動載入。

## API
* `GET  /api/health`
* `POST /api/auth/register|login`，`GET /api/auth/me`
* `GET/POST /api/groups`，`GET/PATCH/DELETE /api/groups/:id`
* `POST/PATCH/DELETE /api/groups/:id/members[/:mid]`
* `POST/PATCH/DELETE /api/groups/:id/expenses[/:eid]`
* `POST /api/groups/join/:inviteToken`

互動式文件：啟動後打開 <http://localhost:4000/docs>。
