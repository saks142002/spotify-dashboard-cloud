"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Music, Disc, Users, TrendingUp } from "lucide-react";

interface DashboardStats {
  totalTracks: number;
  totalPlaylists: number;
  popularArtist: string;
  newSongs24h: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const kpiCards = [
    {
      title: "Total Tracks Processed",
      value: stats?.totalTracks.toLocaleString() || "0",
      icon: Music,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total Playlists",
      value: stats?.totalPlaylists.toLocaleString() || "0",
      icon: Disc,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Most Popular Artist",
      value: stats?.popularArtist || "-",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "New Songs (24h)",
      value: stats?.newSongs24h.toLocaleString() || "0",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Dashboard Overview" />
      <div className="p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((card, index) => (
            <Card key={index} className="border-none shadow-md">
              <CardContent className="p-6 flex items-center space-x-4">
                <div className={`p-3 rounded-full ${card.bgColor}`}>
                  <card.icon className={`h-6 w-6 ${card.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">{card.title}</p>
                  {loading ? (
                    <div className="h-6 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded bg-gray-100 flex items-center justify-center">
                        <Music className="h-4 w-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">New batch processed</p>
                        <p className="text-xs text-gray-500">2 hours ago</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                      Completed
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Gateway</span>
                  <span className="flex items-center text-sm text-green-600">
                    <span className="h-2 w-2 rounded-full bg-green-600 mr-2"></span>
                    Operational
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Lambda Functions</span>
                  <span className="flex items-center text-sm text-green-600">
                    <span className="h-2 w-2 rounded-full bg-green-600 mr-2"></span>
                    Operational
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Athena Query Engine</span>
                  <span className="flex items-center text-sm text-green-600">
                    <span className="h-2 w-2 rounded-full bg-green-600 mr-2"></span>
                    Operational
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
