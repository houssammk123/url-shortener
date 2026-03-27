"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";

interface Stats {
  totalClicks: number;
  clicksPerDay: Record<string, number>;
  browsers: Record<string, number>;
  os: Record<string, number>;
  countries: Record<string, number>;
}

interface ClickItem {
  id: string;
  ip: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  referer: string | null;
  createdAt: string;
}

interface LinkData {
  link: {
    id: string;
    url: string;
    shortCode: string;
    title: string | null;
    createdAt: string;
    clicks: ClickItem[];
  };
  stats: Stats;
}

function BarChart({
  data,
  label,
}: {
  data: Record<string, number>;
  label: string;
}) {
  const entries = Object.entries(data).sort(([a], [b]) => a.localeCompare(b));
  const max = Math.max(...entries.map(([, v]) => v), 1);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="text-lg font-semibold mb-4">{label}</h3>
      <div className="space-y-2">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-center gap-3">
            <span className="text-sm text-gray-400 w-24 shrink-0 truncate">
              {key}
            </span>
            <div className="flex-1 bg-gray-800 rounded-full h-6 overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full flex items-center justify-end pr-2 transition-all"
                style={{ width: `${Math.max((value / max) * 100, 8)}%` }}
              >
                <span className="text-xs font-medium">{value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  useEffect(() => {
    fetch(`/api/links/${id}`)
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Loading analytics...</p>
      </div>
    );
  }

  if (!data || !data.link) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Link not found.</p>
      </div>
    );
  }

  const { link, stats } = data;

  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm mb-6 inline-block">
        &larr; Back to all links
      </Link>

      {/* Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
        <h1 className="text-2xl font-bold mb-1">
          {link.title || link.shortCode}
        </h1>
        <p className="text-blue-400 font-mono text-sm mb-1">
          {baseUrl}/{link.shortCode}
        </p>
        <p className="text-gray-500 text-sm truncate mb-4">{link.url}</p>
        <div className="flex gap-6">
          <div className="bg-gray-800 rounded-lg px-5 py-3 text-center">
            <p className="text-3xl font-bold text-blue-400">
              {stats.totalClicks}
            </p>
            <p className="text-sm text-gray-400">Total Clicks</p>
          </div>
          <div className="bg-gray-800 rounded-lg px-5 py-3 text-center">
            <p className="text-3xl font-bold text-green-400">
              {Object.keys(stats.browsers).length}
            </p>
            <p className="text-sm text-gray-400">Browsers</p>
          </div>
          <div className="bg-gray-800 rounded-lg px-5 py-3 text-center">
            <p className="text-3xl font-bold text-purple-400">
              {Object.keys(stats.countries).length}
            </p>
            <p className="text-sm text-gray-400">Countries</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <BarChart data={stats.clicksPerDay} label="Clicks (Last 7 Days)" />
        <BarChart data={stats.browsers} label="Browsers" />
        <BarChart data={stats.os} label="Operating Systems" />
        <BarChart data={stats.countries} label="Countries" />
      </div>

      {/* Recent Clicks Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-lg font-semibold mb-4">Recent Clicks</h3>
        {link.clicks.length === 0 ? (
          <p className="text-gray-500">No clicks yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left py-2 pr-4">Time</th>
                  <th className="text-left py-2 pr-4">Browser</th>
                  <th className="text-left py-2 pr-4">OS</th>
                  <th className="text-left py-2 pr-4">Country</th>
                  <th className="text-left py-2">IP</th>
                </tr>
              </thead>
              <tbody>
                {link.clicks.map((click) => (
                  <tr
                    key={click.id}
                    className="border-b border-gray-800/50 text-gray-300"
                  >
                    <td className="py-2 pr-4">
                      {new Date(click.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2 pr-4">{click.browser || "-"}</td>
                    <td className="py-2 pr-4">{click.os || "-"}</td>
                    <td className="py-2 pr-4">{click.country || "-"}</td>
                    <td className="py-2 font-mono text-xs">
                      {click.ip || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
