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
| Xiaohongshu draft transfer | `CC_MYAIBOT_API_KEY` |

## Xiaohongshu draft transfer

Create a key in [MyAIBot API Key Management](https://www.myaibot.vip/dashboard/api-keys) and set it as the sensitive Production `CC_MYAIBOT_API_KEY` variable. Open a saved Xiaohongshu post, select **Prepare draft · 1 call** and confirm. CC sends the title, caption, hashtags and signed media URLs to MyAIBot. Open the phone link, scan its QR code or send it to the configured Telegram chat. The MyAIBot page opens the prefilled note in Xiaohongshu for review. Use the app’s draft option if offered, or choose the collection and schedule there. Mark it posted in CC once its live link is available.

If CC cannot confirm the phone link, **Check phone link** checks the saved attempt without sending another MyAIBot request. MyAIBot may already have charged for that attempt. **Retry with another call** requires confirmation. Older failed attempts may have left no record in CC. In that case, Composer shows **Prepare draft · 1 call** and warns about earlier charges when the user selects it.

**Open MyAIBot** opens the provider’s [browser tool](https://www.myaibot.vip/rednote-test) in a separate tab. Sign in and select an API key. Copy the draft text and use **Get media links** to copy URLs for the video and cover or each image in order. Paste them into the tool and open the resulting link on your phone before the media links expire after 30 minutes. Creating a link in the browser tool uses MyAIBot calls. MyAIBot’s **发布到小红书** button opens the prefilled note in the app. The owner controls saving, scheduling and publishing in Xiaohongshu.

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
