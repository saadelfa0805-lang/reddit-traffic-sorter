import { FormEvent, useMemo, useState } from "react";
import { ArrowUpRight, BarChart3, Check, ClipboardPaste, ExternalLink, Filter, Link2, Play, Search, Sparkles } from "lucide-react";

// Editorial Signal style reminder: research-desk layout, warm ivory surfaces, ink typography, coral action cues, restrained motion.
type Result = {
  title: string;
  url: string;
  subreddit: string;
  traffic: number | null;
  status: "ready" | "needs metric";
};

const starterResults: Result[] = [];

function formatTraffic(value: number | null) {
  if (value === null) return "Pending";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function extractUrls(input: string): Result[] {
  const matches = input.match(/https?:\/\/[^\s<>"']+/g) ?? [];
  const seen = new Set<string>();
  return matches
    .map((raw) => raw.replace(/[),.;]+$/, ""))
    .filter((url) => {
      if (seen.has(url) || !url.includes("reddit.com")) return false;
      seen.add(url);
      return true;
    })
    .map((url, index) => ({
      title: `Reddit result ${index + 1}`,
      url,
      subreddit: url.match(/reddit\.com\/r\/([^/]+)/i)?.[1] ? `r/${url.match(/reddit\.com\/r\/([^/]+)/i)?.[1]}` : "Reddit",
      traffic: null,
      status: "needs metric",
    }));
}

export default function Home() {
  const [keyword, setKeyword] = useState("content marketing");
  const [results, setResults] = useState<Result[]>(starterResults);
  const [paste, setPaste] = useState("");
  const [sort, setSort] = useState<"traffic" | "newest">("traffic");
  const [hasRun, setHasRun] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sortedResults = useMemo(() => [...results].sort((a, b) => sort === "traffic" ? (b.traffic ?? -1) - (a.traffic ?? -1) : a.title.localeCompare(b.title)), [results, sort]);
  const readyCount = results.filter((result) => result.traffic !== null).length;

  async function handleSearch(event: FormEvent) {
    event.preventDefault();
    if (!keyword.trim()) return;
    setHasRun(true);
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/.netlify/functions/search-reddit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ keyword }) });
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("The search function is not active on this host. Deploy the project to Netlify and add SERPAPI_KEY in Netlify environment variables.");
      }
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Search failed.");
      setResults(payload.results || []);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Search failed.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function importLinks() {
    const imported = extractUrls(paste);
    if (imported.length) setResults(imported);
    setShowPaste(false);
  }

  function updateTraffic(index: number, value: string) {
    const numeric = Number(value.replace(/[^0-9]/g, ""));
    setResults((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, traffic: numeric || null, status: numeric ? "ready" : "needs metric" } : item));
  }

  return (
    <div className="min-h-screen bg-[#f6f1e8] text-[#1d2421]">
      <header className="border-b border-[#d7cec1] bg-[#f8f4ed]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#1d2421] text-[#f8f4ed] shadow-[0_5px_0_#d86b5a]">
              <span className="font-serif text-2xl leading-none">R/</span>
            </div>
            <div>
              <p className="font-serif text-xl leading-none">Signal Sorter</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7d847e]">Reddit opportunity desk</p>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#7d847e] md:flex">
            <span>Search</span><span className="text-[#c9bfb2]">/</span><span>Extract</span><span className="text-[#c9bfb2]">/</span><span>Sort</span>
          </div>
          <button className="flex items-center gap-2 rounded-full border border-[#cec4b6] bg-[#fbf8f2] px-4 py-2 text-xs font-bold text-[#47504b] transition hover:-translate-y-0.5 hover:border-[#ee6b5a]" onClick={() => setShowPaste((visible) => !visible)}>
            <ClipboardPaste size={15} /> Manual fallback
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1440px] gap-10 px-5 py-8 lg:grid-cols-[220px_1fr] lg:px-10 lg:py-12">
        <aside className="hidden lg:block">
          <div className="sticky top-8">
            <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a8f82]">Field notes / 01</p>
            <div className="space-y-5 border-l border-[#d6ccbd] pl-5 text-sm leading-6 text-[#69716a]">
              <p><span className="font-bold text-[#1d2421]">Find</span><br />Open the exact Google query in a new tab.</p>
              <p><span className="font-bold text-[#1d2421]">Collect</span><br />Paste Reddit URLs back here, one run at a time.</p>
              <p><span className="font-bold text-[#1d2421]">Rank</span><br />Add traffic estimates, then sort the ledger highest-first.</p>
            </div>
            <div className="mt-12 rounded-2xl bg-[#e8ded0] p-4">
              <Sparkles size={17} className="mb-3 text-[#ee6b5a]" />
              <p className="font-serif text-lg leading-6">A smaller list makes a sharper decision.</p>
              <p className="mt-2 text-xs leading-5 text-[#69716a]">Keep your scan focused on one keyword intent at a time.</p>
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="relative overflow-hidden rounded-[28px] border border-[#d7cec1] bg-[#fbf8f2] px-6 py-8 shadow-[0_18px_60px_rgba(64,47,31,0.08)] lg:px-10 lg:py-10">
            <img src="/manus-storage/editorial-signal-wave_a7856504.png" alt="" className="pointer-events-none absolute -right-6 -top-3 w-64 opacity-40 mix-blend-multiply" />
            <div className="relative max-w-3xl">
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#ee6b5a]">Traffic research / live worksheet</p>
              <h1 className="max-w-2xl font-serif text-4xl leading-[1.03] tracking-[-0.03em] text-[#1d2421] sm:text-6xl">Find the conversations already earning attention.</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#69716a]">Search Google for Reddit threads around a keyword, automatically collect the links, and turn a noisy result page into an ordered opportunity list.</p>
              <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <label className="flex min-h-14 flex-1 items-center gap-3 rounded-xl border border-[#cfc5b7] bg-white px-4 shadow-sm focus-within:border-[#ee6b5a] focus-within:ring-4 focus-within:ring-[#ee6b5a]/10">
                  <Search size={18} className="shrink-0 text-[#ee6b5a]" />
                  <span className="sr-only">Keyword</span>
                  <input value={keyword} onChange={(event) => setKeyword(event.target.value)} className="w-full bg-transparent text-base outline-none placeholder:text-[#9b9a92]" placeholder="e.g. content marketing" />
                </label>
                <button type="submit" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#ee6b5a] px-6 text-sm font-bold text-white shadow-[0_4px_0_#b94d40] transition hover:-translate-y-0.5 hover:bg-[#e55f4f] active:translate-y-0 active:shadow-none">
                  <Play size={16} fill="currentColor" /> {loading ? "Scanning Google…" : "Run the signal scan"}
                </button>
              </form>
              <p className="mt-3 text-xs text-[#8a8f88]">Automatically searches: <code className="rounded bg-[#eee7dc] px-1.5 py-0.5 text-[#4f5a53]">site:reddit.com {keyword || "keyword"}</code> and extracts Reddit links.</p>
              {error && <p className="mt-3 rounded-lg border border-[#e6b2a7] bg-[#fff1ed] px-3 py-2 text-xs font-semibold text-[#a44538]">{error}</p>}
            </div>
          </div>

          {showPaste && <div className="mt-5 rounded-2xl border border-[#d7cec1] bg-[#eee7dc] p-5">
            <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7d847e]">Step 02 / bring the links back</p><h2 className="mt-2 font-serif text-2xl">Paste Google result text or URLs</h2></div><Link2 className="text-[#ee6b5a]" size={20} /></div>
            <textarea value={paste} onChange={(event) => setPaste(event.target.value)} className="mt-4 min-h-28 w-full resize-y rounded-xl border border-[#cec4b6] bg-[#fbf8f2] p-4 text-sm leading-6 outline-none focus:border-[#ee6b5a]" placeholder="Paste copied Google results here. Reddit URLs will be extracted automatically." />
            <button onClick={importLinks} className="mt-3 rounded-lg bg-[#1d2421] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#39433d]">Extract Reddit links</button>
          </div>}

          <div className="mt-10 flex flex-col justify-between gap-4 border-b border-[#cfc5b7] pb-4 sm:flex-row sm:items-end">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a8f82]">Field notes / 02</p><h2 className="mt-2 font-serif text-3xl">Ranked opportunity ledger</h2></div>
            <div className="flex items-center gap-2 text-xs"><Filter size={14} className="text-[#8a8f88]" /><span className="text-[#7d847e]">Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value as "traffic" | "newest")} className="rounded-lg border border-[#d5cbbd] bg-[#fbf8f2] px-2 py-1.5 font-semibold outline-none"><option value="traffic">Highest traffic</option><option value="newest">Title A–Z</option></select></div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-2 text-xs text-[#7d847e]"><span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#ee6b5a]" /> {results.length} links extracted</span><span className="inline-flex items-center gap-2"><Check size={13} className="text-[#6b8870]" /> {readyCount} metrics ready</span><span className="ml-auto">Query: <b className="text-[#3f4942]">site:reddit.com {keyword}</b></span></div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-[#d7cec1] bg-[#fbf8f2]">
            <div className="hidden grid-cols-[52px_1fr_150px_170px] gap-4 border-b border-[#e0d8cc] bg-[#f3ede4] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a8f88] md:grid"><span>#</span><span>Reddit conversation</span><span>Traffic / month</span><span>Source</span></div>
            {sortedResults.map((result, index) => <div key={result.url} className="group grid gap-4 border-b border-[#e5ddd2] px-5 py-5 transition last:border-0 hover:bg-[#fffdf9] md:grid-cols-[52px_1fr_150px_170px] md:items-center" style={{ animationDelay: `${index * 35}ms` }}>
              <div className="flex items-center justify-between md:block"><span className="font-serif text-2xl text-[#ee6b5a]">{String(index + 1).padStart(2, "0")}</span><span className="rounded-full bg-[#eae2d7] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#778078] md:hidden">{result.subreddit}</span></div>
              <div className="min-w-0"><div className="flex items-center gap-2"><span className="hidden rounded-full bg-[#eae2d7] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#778078] md:inline-block">{result.subreddit}</span><h3 className="truncate font-semibold text-[#29332e]">{result.title}</h3></div><p className="mt-1 truncate text-xs text-[#92968f]">{result.url}</p></div>
              <div><label className="mb-1 block text-[10px] font-bold uppercase tracking-[0.15em] text-[#9a8f82] md:hidden">Estimated monthly traffic</label><div className="flex items-center gap-2"><input aria-label={`Traffic for ${result.title}`} value={result.traffic ?? ""} onChange={(event) => updateTraffic(results.indexOf(result), event.target.value)} placeholder="Add number" className="w-28 border-b border-[#cfc5b7] bg-transparent py-1 font-bold text-[#1d2421] outline-none placeholder:font-normal placeholder:text-[#aaa398] focus:border-[#ee6b5a]" /><span className="text-xs text-[#92968f]">{result.traffic !== null ? formatTraffic(result.traffic) : ""}</span></div></div>
              <a href={result.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-[#55625a] transition group-hover:text-[#ee6b5a]">Open thread <ExternalLink size={14} /></a>
            </div>)}
            {!sortedResults.length && <div className="px-5 py-12 text-center text-sm text-[#7d847e]">No Reddit links yet. Run the signal scan to retrieve Reddit results automatically.</div>}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#1d2421] p-5 text-[#f8f4ed]"><BarChart3 size={18} className="mb-8 text-[#ee6b5a]" /><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9fa9a1]">Top signal</p><p className="mt-2 font-serif text-3xl">{readyCount ? formatTraffic(Math.max(...results.map((item) => item.traffic ?? 0))) : "—"}</p><p className="mt-1 text-xs text-[#aab2ab]">estimated visits / month</p></div>
            <div className="rounded-2xl border border-[#d7cec1] bg-[#eee7dc] p-5"><Link2 size={18} className="mb-8 text-[#ee6b5a]" /><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a8f88]">Workflow status</p><p className="mt-2 font-serif text-3xl">{hasRun ? "In motion" : "Ready"}</p><p className="mt-1 text-xs text-[#7d847e]">Search → extract → rank</p></div>
            <div className="rounded-2xl border border-[#d7cec1] bg-[#fbf8f2] p-5"><div className="mb-8 h-[18px] w-[18px] rounded-full border-2 border-[#ee6b5a]" /><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a8f88]">Next action</p><p className="mt-2 font-serif text-2xl">Fill the gaps</p><p className="mt-1 text-xs leading-5 text-[#7d847e]">Traffic fields are intentionally editable until an approved provider is connected.</p></div>
          </div>

          <p className="mt-8 max-w-3xl text-xs leading-5 text-[#8a8f88]">Google results are retrieved through the server-side search function. Traffic fields remain editable until an approved traffic-data provider is connected.</p>
        </section>
      </main>
    </div>
  );
}
