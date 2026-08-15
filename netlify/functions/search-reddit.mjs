
export default async function handler(request) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "content-type": "application/json" },
    });
  }

  const { keyword } = await request.json().catch(() => ({}));
  const cleanKeyword = typeof keyword === "string" ? keyword.trim().slice(0, 120) : "";

  if (!cleanKeyword) {
    return new Response(JSON.stringify({ error: "Enter a keyword first." }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const apiKey = Netlify.env.get("SERPAPI_KEY");

  if (!apiKey) {
    return new Response(JSON.stringify({
      error: "SERPAPI_KEY is not configured in Netlify.",
    }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });
  }

  const searchUrl = new URL("https://serpapi.com/search.json" );
  searchUrl.searchParams.set("engine", "google");
  searchUrl.searchParams.set("q", `site:reddit.com ${cleanKeyword}`);
  searchUrl.searchParams.set("num", "20");
  searchUrl.searchParams.set("api_key", apiKey);

  try {
    const response = await fetch(searchUrl);
    const data = await response.json();

    if (!response.ok || data.error) {
      return new Response(JSON.stringify({
        error: data.error || "Search provider request failed.",
      }), {
        status: 502,
        headers: { "content-type": "application/json" },
      });
    }

    const seen = new Set();
    const results = (data.organic_results || [])
      .filter((item) => item.link && /(^|\.)reddit\.com\//i.test(item.link))
      .filter((item) => {
        const normalized = item.link.split("?")[0].replace(/\/$/, "");
        if (seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      })
      .map((item) => {
        const subredditMatch = item.link.match(/reddit\.com\/r\/([^/]+)/i);
        return {
          title: item.title || "Reddit result",
          url: item.link.split("?")[0],
          subreddit: subredditMatch ? `r/${subredditMatch[1]}` : "Reddit",
          traffic: null,
          status: "needs metric",
        };
      });

    return new Response(JSON.stringify({
      query: `site:reddit.com ${cleanKeyword}`,
      results,
    }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({
      error: "Unable to reach the search provider.",
    }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }
}
