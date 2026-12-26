# Build guide feature map

| Guide | Feature | Implementation |
| --- | --- | --- |
| 1 | Login, mode and risk quiz | Cookie login, saved modes, five scored questions, server-side limits; `/risk` |
| 2 | Goal planner | Saved beginning-of-month SIP estimates, zero-return handling, ownership; `/goals` |
| 3 | Portfolio builder | Stock/fund lots, value, profit/loss, dated sources, expert sectors and diversification; `/portfolio` |
| 4 | Portfolio optimizer | Profile-based risk limit, weights, explicit warning when no sampled mix meets it; expert dashboard |
| 5 | Stock analysis | Historical candle chart, SMA 20/50, RSI and MACD; dashboards |
| 6 | Mutual funds | MFapi search, NAV chart, 1/3/5-year returns, comparison of up to three funds; `/funds` |
| 7 | Trade setup | Draft entry/stop/target lines and replay-derived plan inputs; dashboards |
| 8 | Risk calculator | Fee-aware share sizing, loss budget, virtual collateral and reward/risk; `/calculator` and order panel |
| 9 | Paper trading | Virtual wallet, beginner stop and risk rules, expert 1–5x intraday margin, transactional execution |
| 10 | Market replay | Shared historical timeline, reconnect snapshot, session closes, conservative stop/target ordering |
| 11 | Backtesting | 20/50 crossover, win rate, return, drawdown and buy/hold comparison; expert dashboard |
| 12 | Nifty/Sensex models | Own chronological logistic model, accuracy/baseline comparison, clearly synthetic demos, historical CSV import |
| 13 | AI assistant | Server-only OpenAI integration using calculated context and mode/language; `/assistant` |
| 14 | Emotional alerts | Five beginner trades per IST day, enforced transactionally; recent-loss cooldown warning in both modes |
| 15 | Watchlist and price alerts | Saved symbols, private socket notifications, once-only durable trigger state; `/alerts` |
| 16 | News sentiment | NewsAPI headlines, source links, OpenAI tone classification and cache; `/news`, Expert only |
| 17 | Lessons and quizzes | Seven lessons in three languages, three questions each, server scoring and saved attempts; `/learn` |
| 18 | PDF reports | Authenticated plan and trade/diary PDFs with embedded multilingual fonts |
| 19 | Hindi and Gujarati | English/Hindi/Gujarati JSON catalogs, translated lessons, saved language, language-aware AI and reports |
| 20 | Admin panel | Role-protected user listing, validated lesson creation, historical CSV import; `/admin` |
| B1 | Money goal form | Available money, profit target and horizon; Beginner dashboard |
| B2 | Reality check | Labelled red/amber/green results computed on the server |
| B3 | Three routes | Intraday, delivery and long-term scenarios |
| B4 | Trade picture | Entry, stop and target lines for drafts and open trades |
| B5 | Loss-first view | Possible losses precede gains in the plan, risk preview and plan PDF |
| B6 | Charges | Separate brokerage, exchange, SEBI, STT, stamp, demat and GST estimates |
| B7 | Practice first | Saved completed-practice counter, ten-trade progress, early Expert reminder |
| B8 | Tap to explain | Accessible term buttons and definitions in each language |
| B9 | Trade diary | Original note, closed result, fees and editable learning reflection; `/diary` |
| B10 | My plan PDF | Download the calculated plan from the Beginner dashboard |

## Deliberate boundaries

- This is a simulation. It does not submit real financial orders.
- Six seeded markets are synthetic. Real index forecasts require user-supplied historical CSV data. Historical imports require matching dates and at least 300 observations. Import is refused while practice positions are open.
- AI and news adapters are implemented and response-tested. They require the owner's configured service keys and internet access; missing configuration and upstream failures are displayed instead of fabricated results.
- Fee rates come from the supplied guide and are educational estimates, not an assertion of current brokerage or tax rates.
- Replay candles can be daily or timezone-qualified intraday timestamps. On a daily series, the next session closes intraday trades at the previous close. On a candle that touches both a stop and a target, the stop takes priority; gaps use the opening price when worse than a stop.
- Virtual losses are capped at posted collateral. An optimizer's lowest-volatility fallback is labelled when it exceeds the user's profile limit.
- The ten-trade counter counts completed trades with a stop-loss. Switching early to Expert is allowed with a reminder, matching the guide's starter behavior.
- Tests and the demo use temporary replica sets; persistent operation requires a configured MongoDB replica set and private runtime settings.
