# Command Center

Run `npm run dev --workspace @portfolio/command-center` from the repository root with Node 24. Run `npm run test --workspace @portfolio/command-center` for the Command Center tests.

The app serves `/`, `/login`, `/calendar`, `/composer`, and the other page routes on the current deployment host. The Supabase session cookies are scoped to that host. Sign in separately on each Vercel preview. The production origin for links sent through Telegram is `https://cc.liyuxuan.dev`.

Threads OAuth uses `/api/cc/threads/callback` on the host where the owner starts the flow. Register the exact HTTPS callback URL for each host where you need to connect Threads. Telegram webhook setup registers the production `/api/cc/telegram` endpoint. The existing scheduled endpoints are `/api/cc/metrics/sync` (hourly: public post counts and Threads insights), `/api/cc/keywords/run`, `/api/cc/reminders/run`, `/api/cc/rules/run`, and `/api/cc/publish/run`. `/api/cc/threads/sync` runs the Threads sync alone, on demand.

## Environment variables

| Feature | Variables |
| --- | --- |
| Database | `APP_DATABASE_URL` for the Command Center PostgreSQL role |
| Supabase Auth and Storage | `SUPABASE_DB_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Owner access | `CC_OWNER_EMAIL` and the Supabase Google provider |
| Scheduled jobs and webhook setup | `CC_CRON_SECRET` |
| Telegram | `CC_TELEGRAM_BOT_TOKEN`, `CC_TELEGRAM_CHAT_ID`, `CC_TELEGRAM_WEBHOOK_SECRET` |
| Threads | `CC_THREADS_APP_ID`, `CC_THREADS_APP_SECRET` |
| X | `CC_X_API_KEY`, `CC_X_API_SECRET`, `CC_X_ACCESS_TOKEN`, `CC_X_ACCESS_TOKEN_SECRET`, `CC_X_BEARER_TOKEN` |
| Bluesky | `CC_BLUESKY_HANDLE`, `CC_BLUESKY_APP_PASSWORD` |
| Instagram, LinkedIn, TikTok and YouTube publishing | `CC_UNIPOST_API_KEY` |

## Posting manually to Xiaohongshu

In Composer, download each uploaded asset and select **Copy + Open 小红书** to copy the caption and hashtags and open Xiaohongshu Creator Center. Copy the title from the **Title** field separately, then paste the title and caption and upload the media in Creator Center. Composer’s schedule sets the Command Center reminder. Once the post is live, use **Mark posted** in Command Center to record its URL.

## Scheduling Xiaohongshu through Freepost

1. Use a Free workspace. Pair Freepost Desktop with the workspace and connect the Xiaohongshu account in Desktop. Keep the computer awake and the app online and signed in at the chosen time. Freepost can run a queued job late after Desktop reconnects.
2. Set the server-only `CC_FREEPOST_API_KEY` and limit the key to the intended account. Grant `accounts:read`, `media:write`, `posts:read`, `posts:write`, and `schedules:write`. If the key sees multiple Xiaohongshu accounts, set `CC_FREEPOST_XIAOHONGSHU_ACCOUNT_ID` using the ID from `GET /api/v1/accounts`.
3. Save the note. Under **Schedule via Freepost**, choose a future time and select **Save time in CC**. Select the account and any video cover, then review the title, caption, files, account, and time in SGT. Check the confirmation box and select **Confirm Freepost schedule**. Composer shows **Scheduled in Freepost** once Freepost accepts the request.
4. Use **CC Schedule** to set a manual posting reminder. For a Freepost video cover, attach one video and one image in Composer, then select the image in **Schedule via Freepost**.

**Check Freepost account** reads the publishing account status from `GET /api/v1/accounts`. It uses `environmentKind` and the optional `runnerOffline` field from `GET /api/v1/accounts/{id}/warmup` to identify Desktop and block a reported offline runner. Passive warm-up is a separate feature. If Freepost omits runner status, verify the connection in Desktop before confirming. CC requires Freepost to report a Desktop connection. Cloud Browser scheduling requires the paid hosting add-on.

Freepost validates the draft and enforces its workspace limits. The Free plan allows 30 draft creations per month, six per UTC day, six queued posts, and 100 MB of media storage. The storage limit includes previous uploads, including files left by interrupted or cancelled attempts. Use Creator Center for unsupported fields, formats, or declarations, including the Xiaohongshu AI content declaration.

Composer shows any saved video alt text in the final review. That text stays in CC and is omitted from the Freepost submission. Use Creator Center for image or cover alt text.

CC locks the draft and time while Freepost is handling the schedule. An accepted Freepost schedule shows **Auto** in the Composer timeline. Use **Cancel Freepost schedule** before dispatch to unlock the draft for edits or manual handoff. If cancellation or delivery is uncertain, check the note in Freepost and Xiaohongshu, reconcile it in Freepost, and select **Check delivery**. The existing per-minute publish job checks the saved delivery ID. When Freepost confirms publication, CC marks the note posted and saves a verified Xiaohongshu note link if Freepost provides one. Without a verified link, Composer shows the Freepost delivery ID for reference.

[REST API](https://freepost.io/developers/api) · [OpenAPI](https://freepost.io/api/v1/openapi.json) · [Xiaohongshu limits](https://freepost.io/developers/platforms/xiaohongshu) · [Free plan limits](https://freepost.io/pricing) · [Desktop quickstart](https://freepost.io/guides/quickstart)

## Publishing through UniPost

Connect the owner’s Instagram professional account, LinkedIn profile or page, TikTok account and YouTube channel in UniPost. Add the workspace API key as a sensitive Production environment variable. In Composer, select a destination account and review its platform-specific options before turning on auto-post or using **Post now via API**.

The existing publish job checks submitted posts until UniPost confirms delivery. If the submission response was lost, CC retries briefly with the original request and key. Check UniPost before clearing an unresolved attempt. A change to an armed post in Composer turns auto-post off so the edited content can be reviewed and approved.

For TikTok, select the audience and confirm the content and music declaration. For YouTube, select the audience and visibility and attach one video. Set separate video covers or thumbnails in the native platform. Use the existing handoff for platforms and formats without a publishing integration.

## Auth and Storage

- Enable the Google provider in Supabase Auth. Allow the exact Command Center URL ending in `/api/cc/auth/google` for each deployment where the owner signs in.
- Set the server-managed `app_metadata.cc_storage_owner` flag on the existing owner. The app checks the verified Auth email against `CC_OWNER_EMAIL` and uses the owner's JWT to list assets and create signed upload, view, and download URLs for the private `command-center-assets` bucket. The browser uploads using the signed token. Sign in again after the owner metadata changes.
- Give the dedicated job account server-managed `app_metadata.cc_storage_worker = true` and read-only access to the same bucket. Sign the account in once through Supabase Auth and seed its refresh token privately in the singleton `command_center.storage_worker_session` row with `id = true`. The app refreshes and rotates the session under a row lock when a job needs media. Scheduled X and Bluesky publishing download files, scheduled Threads publishing signs media URLs, and Telegram reminders sign download links.
- The app uses `APP_DATABASE_URL` directly for the following operations and executes `command_center.reschedule_post`.

| Table in `command_center` | Client operations |
| --- | --- |
| `campaigns` | Select, insert, update, delete |
| `integrations` | Select, update, upsert, delete |
| `keyword_counts` | Select, upsert |
| `keywords` | Select, update, upsert |
| `notes` | Select, insert, delete |
| `post_metrics` | Select, insert, delete |
| `posts` | Select, insert, update, delete |
| `reminders` | Select, update, upsert, delete |
| `telegram_updates` | Insert, delete |
