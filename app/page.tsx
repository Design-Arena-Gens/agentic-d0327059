"use client";

import { useState } from "react";

type ScrapeResponse = {
  url: string;
  selector?: string;
  title?: string;
  items: { html: string; text: string }[];
  links: { href: string; text: string }[];
  meta: Record<string, string>;
  error?: string;
};

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [selector, setSelector] = useState("title");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ScrapeResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setData(null);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, selector }),
      });
      const json = (await res.json()) as ScrapeResponse;
      if (!res.ok) {
        throw new Error(json.error || "Request failed");
      }
      setData(json);
    } catch (e: any) {
      setErr(e?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 820, margin: "40px auto", padding: 24 }}>
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>Minimal Scraper</h1>
      <p style={{ color: "#555", marginBottom: 24 }}>
        Enter a URL and optional CSS selector. Results render below.
      </p>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          type="url"
          required
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ padding: 10, border: "1px solid #ddd", borderRadius: 8 }}
        />
        <input
          type="text"
          placeholder="CSS selector (default: title)"
          value={selector}
          onChange={(e) => setSelector(e.target.value)}
          style={{ padding: 10, border: "1px solid #ddd", borderRadius: 8 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid #000",
            background: "#111",
            color: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Scraping..." : "Scrape"}
        </button>
      </form>

      {err && (
        <div style={{ marginTop: 18, color: "#b00020" }}>
          <strong>Error:</strong> {err}
        </div>
      )}

      {data && (
        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Result</h2>
          <div style={{ fontSize: 14, color: "#555", marginBottom: 8 }}>
            <div>URL: {data.url}</div>
            {data.selector && <div>Selector: {data.selector}</div>}
            {data.title && <div>Title: {data.title}</div>}
          </div>

          {data.items.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16 }}>Matches ({data.items.length})</h3>
              <ul style={{ listStyle: "none", paddingLeft: 0, display: "grid", gap: 10 }}>
                {data.items.map((it, idx) => (
                  <li key={idx} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
                    <div style={{ color: "#666", marginBottom: 6 }}>Text:</div>
                    <div>{it.text || "(empty)"}</div>
                    <div style={{ color: "#666", margin: "8px 0 6px" }}>HTML:</div>
                    <pre style={{
                      background: "#fafafa",
                      border: "1px dashed #eee",
                      padding: 10,
                      overflowX: "auto",
                      borderRadius: 6,
                      whiteSpace: "pre-wrap"
                    }}>{it.html}</pre>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.links.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ fontSize: 16 }}>Links ({data.links.length})</h3>
              <ul>
                {data.links.map((l, i) => (
                  <li key={i}>
                    <a href={l.href} target="_blank" rel="noreferrer">{l.text || l.href}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {Object.keys(data.meta).length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ fontSize: 16 }}>Meta</h3>
              <ul>
                {Object.entries(data.meta).map(([k, v]) => (
                  <li key={k}><strong>{k}:</strong> {v}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
