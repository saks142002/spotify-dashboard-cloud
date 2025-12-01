"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { LineChart } from "@/components/charts/LineChart";

interface ChartsData {
    topArtists: any[];
    albumTypes: any[];
    dailyTrend: any[];
    popularSongs: any[];
}

export default function ChartsPage() {
    const [data, setData] = useState<ChartsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch("/api/charts");
                const json = await res.json();
                if (res.ok && !json.error) {
                    setData(json);
                } else {
                    console.error("Failed to fetch chart data:", json.error || "Unknown error");
                }
            } catch (error) {
                console.error("Failed to fetch chart data", error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header title="Analytics Charts" />
                <div className="p-6 flex items-center justify-center h-[calc(100vh-100px)]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header title="Analytics Charts" />
            <div className="p-6 grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Top 10 Artists</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarChart
                            data={data?.topArtists || []}
                            dataKey="song_count"
                            category="artist_name"
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Album Type Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DonutChart
                            data={data?.albumTypes || []}
                            dataKey="total_albums"
                            category="album_type"
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Daily Song Ingestion Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <LineChart
                            data={data?.dailyTrend || []}
                            dataKey="total_songs"
                            category="added_date"
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Most Popular Songs</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarChart
                            data={data?.popularSongs || []}
                            dataKey="song_popularity"
                            category="song_name"
                            layout="vertical"
                            color="#1DB954"
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
