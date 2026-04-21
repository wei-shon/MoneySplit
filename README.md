# MoneySplit 💰

類 **lightsplit** 的記帳／分帳 App：群組成員管理、支出記錄、自動結算、統計圖表。
前端 React / 後端 FastAPI / 資料庫 MongoDB。

## 🛠 技術棧
**Client**
- React 18 + TypeScript + Vite 5
- Tailwind CSS 3
- React Router v6
- Recharts / lucide-react

**Server**
- Python 3.10+ / FastAPI + Uvicorn
- MongoDB + Motor + Beanie (async ODM)
- PyJWT + passlib[bcrypt]
- Pydantic v2 做 request validation，自動 `/docs` Swagger

## 📂 專案結構
```
moneysplit/
├── package.json          # 根 workspace
├── client/               # React 前端 (vite proxy /api → :4000)
│   └── src/
│       ├── api/client.ts         # fetch wrapper + token
│       ├── store/
│       │   ├── AuthContext.tsx
│       │   └── StoreContext.tsx
│       └── pages/…
└── server/               # Python / FastAPI 後端
    ├── requirements.txt
    ├── .env              # Mongo / JWT / CORS
    └── app/
        ├── main.py              # FastAPI app + middleware
        ├── config.py            # pydantic-settings
        ├── db.py                # Motor + Beanie
        ├── core/
        │   ├── security.py      # bcrypt + JWT
        │   └── deps.py          # 取得當前使用者
        ├── models/
        │   ├── user.py          # Beanie Document
        │   └── group.py         # Beanie Document + Member/Expense
        └── routes/
            ├── auth.py          # register / login / me
            └── groups.py        # groups / members / expenses / join
```

## 🚀 啟動方式

### 1. 前端相依
```bash
npm install --workspaces
```

### 2. 後端 Python venv
```bash
cd server
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 3. 設定 MongoDB
`server/.env` 已經有範本：

- **本機 mongod**：預設 `MONGODB_URI=mongodb://localhost:27017/moneysplit` 即可。
- **MongoDB Atlas**：改成 `mongodb+srv://<user>:<pwd>@<cluster>/moneysplit`。
- **完全沒有 MongoDB**：最簡單的做法是 `docker run -d -p 27017:27017 mongo:7`。

> ⚠️ 記得把 `JWT_SECRET` 改成自己的隨機長字串再上線。

### 4. 啟動 dev server
```bash
# 前後端一起跑（需要啟動 venv 後再下這個指令）
npm run dev

# 或分開跑：
# client
npm run dev:client        # http://localhost:5173
# server (venv 內)
uvicorn app.main:app --reload --port 4000
```

前端 Vite 會把 `/api/*` proxy 到 `http://localhost:4000`，打開 **http://localhost:5173** 就能用了。

### 5. 健康檢查 / API 文件
```bash
curl http://localhost:4000/api/health
# => {"ok":true,"time":"..."}
```
Swagger UI: <http://localhost:4000/docs>

## 🔑 API 概觀
所有 `/api/groups/*` 都需要 `Authorization: Bearer <token>`。

| Method | Path | 說明 |
|---|---|---|
| POST | /api/auth/register | 註冊，回傳 `{ token, user, defaultGroupId }` |
| POST | /api/auth/login    | 登入 |
| GET  | /api/auth/me       | 取目前登入者 |
| GET  | /api/groups        | 我加入的所有群組 |
| POST | /api/groups        | 建立群組 |
| GET  | /api/groups/:id    | 群組細節（含成員、支出） |
| PATCH| /api/groups/:id    | 更新名稱 / 公告 / bannerColor |
| DELETE| /api/groups/:id   | 刪除（僅 owner） |
| POST | /api/groups/:id/members          | 新增成員 |
| PATCH| /api/groups/:id/members/:mid     | 改名 |
| DELETE| /api/groups/:id/members/:mid    | 移除（同時清該成員相關支出） |
| POST | /api/groups/:id/expenses         | 新增支出 |
| PATCH| /api/groups/:id/expenses/:eid    | 修改支出 |
| DELETE| /api/groups/:id/expenses/:eid   | 刪除支出 |
| POST | /api/groups/join/:inviteToken    | 加入別人分享的群組 |

## 🎯 分帳演算法
`client/src/utils/settlement.ts` 的 `settle()` 用貪婪法：每次讓欠最多的人還給被欠最多的人，直到全部歸零。多數情境下接近「最少筆數」的最優解，複雜度 O(n log n)。

## 🧪 疑難排解
- **後端啟動噴 `pymongo.errors.ServerSelectionTimeoutError`**：確認 `mongod` 有跑起來，或改用 Atlas / Docker。
- **前端 401**：token 可能過期，重新登入即可（`client.ts` 已經會自動清理失效 token）。
- **CORS**：預設允許 `http://localhost:5173`。新增來源請改 `server/.env` 的 `CLIENT_ORIGIN`（逗號分隔多個）。
- **`ImportError: cannot import name 'EmailStr'`**：忘了 `pip install email-validator`，或重跑 `pip install -r requirements.txt`。
