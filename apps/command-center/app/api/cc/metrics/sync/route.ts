import { syncPublicMetrics } from "@/lib/cc/metric-sync/sync-public-metrics";
import { getThreadsApp } from "@/lib/cc/threads/get-threads-app";
import { syncThreadsMetrics } from "@/lib/cc/threads/sync-threads-metrics";

export const maxDuration = 300;

export async function POST(request: Request) {
  const secret = process.env.CC_CRON_SECRET;
  if (
    secret === undefined ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return new Response("Unauthorized", { status: 401 });
  }
  const now = new Date();
  const [publicMetrics, threads] = await Promise.all([
    syncPublicMetrics({ now }),
    getThreadsApp() === undefined
      ? { saved: [], skipped: "threads not set up" }
      : syncThreadsMetrics({ now }),
  ]);
  return Response.json({ public: publicMetrics, threads });
}
