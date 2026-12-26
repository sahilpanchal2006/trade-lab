# TradeLab starter

One MERN website, one login, two modes: Beginner and Expert. All prices are old or made up, for education only.

## Run it

1. Install Node.js 22.12 or newer.
2. Make a free MongoDB Atlas database and copy its connection string.
3. Copy `server/.env.example` to `server/.env`, then fill in `MONGO_URI` and `JWT_SECRET`.
4. In this folder, run:

```
npm run setup
npm run seed
npm run dev
```

5. Open http://localhost:5173

## Demo accounts

| Mode | Email | Password |
|---|---|---|
| Beginner | beginner@tradelab.test | demo-pass-123 |
| Expert | expert@tradelab.test | demo-pass-123 |

To use both at the same time, open one in a normal window and one in an incognito window.
Change or delete these accounts before you put the website online.

## Other commands

- `npm test` checks the money calculations.
- `npm run build` and then `npm start` runs the finished website on http://localhost:5000
- In the `server` folder, `npm run import -- prices.csv` adds your own old prices.
