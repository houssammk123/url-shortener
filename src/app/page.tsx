"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface LinkItem {
  id: string;
  url: string;
  shortCode: string;
  title: string | null;
  createdAt: string;
  _count: { clicks: number };
}

export default function Home() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  const fetchLinks = useCallback(async () => {
    const res = await fetch("/api/links");
    const data = await res.json();
    setLinks(data);
  }, []);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        customCode: customCode || undefined,
        title: title || undefined,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setLoading(false);
      return;
    }

    setUrl("");
    setCustomCode("");
    setTitle("");
    setLoading(false);
    fetchLinks();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this link?")) return;
    await fetch(`/api/links/${id}`, { method: "DELETE" });
    fetchLinks();
  };

  const handleCopy = (shortCode: string) => {
    navigator.clipboard.writeText(`${baseUrl}/${shortCode}`);
    setCopied(shortCode);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">
      <header className="mb-10">
        <h1 className="text-4xl font-bold mb-2">URL Shortener</h1>
        <p className="text-gray-400">
          Shorten your links and track every click.
        </p>
      </header>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-10"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              URL to shorten *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/very/long/url"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Custom short code (optional)
              </label>
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="my-link"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Title (optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My awesome link"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-3 rounded-lg transition"
          >
            {loading ? "Shortening..." : "Shorten URL"}
          </button>
        </div>
      </form>

      {/* Links List */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Your Links</h2>
        {links.length === 0 ? (
          <p className="text-gray-500">No links yet. Create your first one!</p>
        ) : (
          <div className="space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  {link.title && (
                    <p className="font-medium text-white mb-1">{link.title}</p>
                  )}
                  <p className="text-blue-400 font-mono text-sm">
                    {baseUrl}/{link.shortCode}
                  </p>
                  <p className="text-gray-500 text-sm truncate">{link.url}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm text-gray-400">
                    {link._count.clicks} clicks
                  </span>
                  <button
                    onClick={() => handleCopy(link.shortCode)}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition"
                  >
                    {copied === link.shortCode ? "Copied!" : "Copy"}
                  </button>
                  <Link
                    href={`/analytics/${link.id}`}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition"
                  >
                    Analytics
                  </Link>
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg text-sm transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
