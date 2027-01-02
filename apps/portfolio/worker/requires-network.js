// Workbox serializes this function into sw.js without its module scope.
module.exports = function requiresNetwork({ url, sameOrigin }) {
  function route(target) {
    return decodeURIComponent(target.pathname)
      .replace(/[/\\]+/g, "/")
      .replace(/^\/_next\/data\/[^/]+\//i, "/")
      .replace(/(?:\.json|(?:\.prefetch)?\.rsc|\.segments\/.*)$/i, "");
  }

  function matches(target) {
    const path = route(target);
    if (target.origin !== url.origin || !sameOrigin) {
      return (
        target.hostname.endsWith(".supabase.co") &&
        /^\/storage\/v1\/(object|render\/image)\/(?!public\/)/i.test(path)
      );
    }

    if (/^\/api(\/|$)/i.test(path)) {
      return !/^\/api\/(alerts|prompts|faqs|changelogs)\/joodle(\/|$)/.test(
        path
      );
    }

    return /^\/(studio|preview|posts|tags|media|auth|newsletter|subscribe|unsubscribe|sitemap\.xml|rss(?:\.xml)?|feed(?:\.xml)?)(\/|$)/i.test(
      path
    );
  }

  try {
    if (sameOrigin && /^\/_next\/image\/?$/i.test(route(url))) {
      return url.searchParams
        .getAll("url")
        .some((source) => matches(new URL(source, url)));
    }
    return matches(url);
  } catch {
    return true;
  }
};
