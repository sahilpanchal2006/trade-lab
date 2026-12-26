# TradeLab application

The full setup guide, local demo accounts, integration configuration and deployment instructions are in [the repository README](../README.md).

From this folder:

```sh
npm run setup
npm run demo
```

Open http://localhost:5173. The local demo uses a temporary MongoDB replica set and synthetic prices.

For persistent data, copy `server/.env.example` to `server/.env`, configure your MongoDB replica set and a JWT secret of at least 32 characters, then run `npm run seed` and `npm run dev`.

`npm test` runs isolated database and calculation tests. `npm run build` builds the React client; `npm start` serves the built app and API together.

See the [30-feature map](../FEATURES.md) for implemented screens, server rules and integration requirements.
