# Automatic search architecture findings

Google's official Custom Search JSON API documentation states that the API is closed to new customers and that existing customers have until January 1, 2027 to transition. Google points new use cases toward Vertex AI Search for up to 50 domains or asks full-web-search users to contact Google. Source: https://developers.google.com/custom-search/v1/overview

SerpApi's current pricing page lists a Free plan at $0 per month with 250 searches per month and 50 requests per hour, and its product navigation includes a Google Search API. This is a practical low-volume option for a Netlify Function, subject to SerpApi's current terms and account setup. Source: https://serpapi.com/pricing

Recommended implementation: call SerpApi from a Netlify serverless function so the API key remains private, query Google with `site:reddit.com <keyword>`, filter returned organic results to Reddit URLs, normalize/deduplicate the URLs, and return structured results to the React frontend. Keep traffic metrics separate until an approved provider/API is selected.
