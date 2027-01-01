# Run the Community Edition locally

The standalone game uses Bun, Next.js, PostgreSQL and Socket.IO. You can run it without a Cloudflare account, hosted artwork or a mail provider. The following steps assume a local, isolated development machine with Bun, Node.js and PostgreSQL. The archive was tested with Bun 1.4.2, Node 22 and PostgreSQL 16.

1. Create an empty PostgreSQL database owned by a development role that can apply migrations. Use a loopback connection.
2. Copy `.env.sample` to `.env`. Set both `POSTGRES_PRISMA_URL` and `POSTGRES_URL_NON_POOLING` to the same development database URL. Set `NEXTAUTH_URL` and `NEXT_PUBLIC_URL_ROOT` to `http://127.0.0.1:3000`. Set `HOSTNAME=127.0.0.1` and `PORT=3000`.
3. Generate a different random value for each of `NEXTAUTH_SECRET`, `IDENTITY_HASH_SECRET`, `EMAIL_UNSUBSCRIBE_SECRET` and `TASK_SECRET` (for example, run `openssl rand -hex 32` separately for each). Keep the file private and out of Git.
4. For offline development set `NEXT_PUBLIC_ARTWORK_MODE=pure`, `NEXT_PUBLIC_DISABLE_TURNSTILE=true` and leave CAPTCHA keys unset. Keep `DO_TURN_UPDATES`, `DO_DAILY_UPDATES` and `DO_BOT_UPDATES` false during setup. Never carry the local CAPTCHA bypass or seed accounts into a public deployment.
5. From the project root run the following commands.

```sh
bun install --frozen-lockfile
bunx prisma migrate deploy
bun run dev:seed
bun run dev
```

Open http://127.0.0.1:3000/account/register and create a player. The optional [development seed](README.md#development-seeding-bun-run-devseed) supplies combat accounts and an administrator. Keep generated passwords private. Use a normally registered player as the recruitment target because seed accounts store synthetic links. Open that player's profile in a signed-out browser to test external recruitment.

## Run a built copy

With the same development database, build with `bun run build`, then start the custom server with `NODE_ENV=production bun run src/server/index.ts`. The plain `bun run start` script serves Next.js alone on port 3001. The custom server starts Socket.IO and the background workers described in [operations](docs/operations.md).

## Advance the world

Starting the server alone does not grant turns. Use a single private scheduler. Enable `DO_TURN_UPDATES=true` and schedule POST requests to `/api/cronJobs/turns` every 30 minutes at the default interval. Enable `DO_DAILY_UPDATES=true` and POST to `/api/cronJobs/daily` once per game day. Send the raw value of `TASK_SECRET` in the Authorization header, without a Bearer prefix. Keep it out of logs and browser code. Restart after changing server settings.

See [world clock and jobs](docs/mechanics/world-clock-and-jobs.md) for account status, chat moderation, optional bots and retry behavior. Configure your own mail, CAPTCHA, public URLs, policies, branding and support channels before opening a fork to others. The archived documentation checker expects original Git history unavailable in a source download.
