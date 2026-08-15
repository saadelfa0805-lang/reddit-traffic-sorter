# Signal Sorter

Signal Sorter is a Netlify-compatible React frontend with a Netlify serverless function for automatically retrieving Google results for a keyword such as `site:reddit.com content marketing`, filtering the results to Reddit links, and sorting them by traffic estimates.

## Deploy on Netlify Free

The automatic search function runs on Netlify, not on the Manus preview domain. If you test `/.netlify/functions/search-reddit` on a `manus.space` URL, the static app fallback returns `index.html`, which is not JSON. Deploy this repository to Netlify before testing automatic search.

Import this repository into Netlify. The included `netlify.toml` configures the build command as `pnpm build`, the publish directory as `dist/public`, and the serverless-function directory as `netlify/functions`.

Before deploying, create a SerpApi account and obtain an API key. In Netlify, open **Site configuration → Environment variables** and add:

| Variable | Value |
|---|---|
| `SERPAPI_KEY` | Your SerpApi key |

The key is read only by `netlify/functions/search-reddit.mjs`; it is never placed in React frontend code.

## Automatic workflow

Enter a keyword and choose **Run the signal scan**. The browser sends the keyword to the Netlify Function. The function calls SerpApi, searches Google using `site:reddit.com <keyword>`, filters and deduplicates Reddit URLs, and returns structured rows to the interface. Add monthly traffic estimates to the returned rows and choose **Highest traffic** to sort them.

The **Manual fallback** control remains available for cases where the search provider is unavailable. It accepts copied Google result text and extracts Reddit URLs locally.

## Provider and pricing note

Google's current Custom Search JSON API documentation says that it is closed to new customers, so the implementation uses a separate structured search provider rather than scraping Google HTML. SerpApi currently lists a free plan with a limited monthly allowance; verify its current limits and terms before relying on it for production volume.

The current version does not automate Ahrefs page checks. Traffic values remain editable until an approved traffic-data API is selected. If you later add one, call it from a Netlify Function and keep its credential in Netlify environment variables.

## Local development

```bash
pnpm install
pnpm dev
```

`pnpm check` runs TypeScript validation and `pnpm build` creates the production frontend output. Netlify deploys the function from `netlify/functions`.
