import { GET as currentCard } from "@/app/cards/_current/route";
import { CAT_CARD } from "@/lib/paws/share/cat-card";

export async function GET(
  request: Request,
  context: Parameters<typeof currentCard>[1]
) {
  const { version } = await context.params;
  if (version === CAT_CARD.version) return currentCard(request, context);
  switch (version) {
    case "1":
    case "2":
    case "3":
    case "4":
    case "5":
    case "6":
    case "7": {
      const archive = await import("@/app/cards/_archive/build/handlers.mjs");
      return archive[`v${version}`](request, context);
    }
    default:
      return new Response(null, { status: 404 });
  }
}
