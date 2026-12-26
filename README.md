# TradeLab

A MERN learning and paper-trading app with Beginner and Expert modes. The app implements the 30 features in [the build guide](TradeLab_MERN_Build_Guide.pdf). All orders use virtual money; there is no broker connection.

## Run the local demo

Install Node.js 22.12 or newer, then run from this repository:

```sh
npm run setup
npm run demo
```

Open **http://localhost:5173**. The first demo/test run downloads a local MongoDB binary from MongoDB's distribution service. The demo uses a temporary, single-node replica set; its data disappears when it stops. No Atlas account or API keys are needed for the core tools.

| Account | Password | Access |
| --- | --- | --- |
| beginner@tradelab.test | demo-pass-123 | Beginner, ₹10,000 virtual cash |
| expert@tradelab.test | demo-pass-123 | Expert, ₹1,00,000 virtual cash |
| admin@tradelab.test | demo-pass-123 | Admin tools, local demo only |

Use a normal window and an incognito window for two separate users. Tabs in one browser profile share the login cookie. The demo's six symbols, including `DEMO-NIFTY50` and `DEMO-SENSEX`, are explicitly synthetic.

## Use a persistent database

1. Create an Atlas cluster or another MongoDB **replica set**. Transactions keep cash, trade creation, and trade closure consistent.
2. Copy `tradelab/server/.env.example` to `tradelab/server/.env`.
3. Set `MONGO_URI` and a `JWT_SECRET` of at least 32 characters. Generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
4. Run `npm run seed --prefix tradelab`, then `npm run dev`.

Seeding preserves existing wallets, trades, goals, and learning progress. The regular seed creates two demo users and 21 lessons; it does **not** create an administrator. Promote your own account deliberately in MongoDB:

```js
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "admin" } })
```

## Data and integrations

- **Historical stocks and indices:** Admin → Import historical prices, or `npm run import --prefix tradelab/server -- path/to/prices.csv`. Provide at least 300 matching historical dates per real symbol. CSV columns: `symbol,date,open,high,low,close,volume`. For five-minute candles, put a timezone-qualified ISO timestamp in `date`, or add a `time` column such as `09:15:00+05:30`. The app's data policy excludes candles newer than 30 days. Real symbols take precedence in the replay while synthetic records remain stored.
- **Nifty 50 and Sensex:** Import genuine `NIFTY50` and `SENSEX` historical candles to replace the clearly labelled synthetic index demonstrations. No real index history is bundled or invented.
- **Mutual funds:** Express reads scheme search and dated NAV history from [MFapi](https://www.mfapi.in/docs/), with a one-day cache. Requires internet access, without an API key.
- **AI explanations:** Set `OPENAI_API_KEY` and `OPENAI_MODEL` on the server. The [Responses API](https://developers.openai.com/api/docs/guides/text) receives only the question and the relevant simulation summary. The application never sends login passwords or email in that summary. Keys are never bundled into React. Missing configuration is shown explicitly.
- **News sentiment:** Also set `NEWS_API_KEY` for [NewsAPI](https://newsapi.org/docs/endpoints/everything). Headlines link to their originals, and their AI-generated tone labels are identified as context rather than trading signals. Results are cached for 15 minutes.
- **Reports:** PDFKit and the included SIL Open Font License Noto fonts support ₹, Hindi, and Gujarati. Reports contain only the signed-in user's data.

## Verification

```sh
npm test
npm run build
```

Tests cover formulas, risk boundaries, CSV validation, real MongoDB transactions, owner scoping, concurrent orders and closes, replay exits, alerts, learning progress, admin permissions, all report languages, and external-provider response parsing. Tests use an isolated temporary database and mocked paid integrations, and do not call paid AI services.

With `npm run demo` running in another terminal, `npm run test:smoke` checks the Vite proxy, two actual socket connections, private alert delivery, and a live public MFapi lookup. It uses the local demo accounts and does not place a trade or call a paid AI API.

The feature-to-route map and operational limits are in [FEATURES.md](FEATURES.md).

## Production

`npm run build` builds React, and `npm start` serves both Express and the built client. A Render blueprint is included in `render.yaml`; its database and API credentials must be provided in the hosting environment. The default server port is 5000 and `PORT` is respected. Configure `APP_ORIGIN` to the public HTTPS origin. Replace or remove seeded public demo accounts before operating a shared persistent deployment.

The file `client/src/main.jsx` at the repository root is an empty original file retained from the supplied folder. The running React app is in `tradelab/client/`.
