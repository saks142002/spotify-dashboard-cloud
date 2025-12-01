"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Search } from "lucide-react";

interface Album {
    id: number;
    name: string;
    artist: string;
    album: string; // This is Type
    addedAt: string; // This is Release Date
}

export default function TracksPage() {
    const [albums, setAlbums] = useState<Album[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchAlbums = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/tracks?q=${encodeURIComponent(search)}`);
                const data = await res.json();
                if (Array.isArray(data)) {
                    setAlbums(data);
                } else {
                    console.error("API returned non-array data:", data);
                    setAlbums([]);
                }
            } catch (error) {
                console.error("Failed to fetch albums", error);
                setAlbums([]);
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchAlbums, 300);
        return () => clearTimeout(debounce);
    }, [search]);

    return (
        <div className="min-h-screen bg-gray-50">
            <Header title="Albums Data" />
            <div className="p-6">
                <Card className="mb-6">
                    <CardContent className="p-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search albums or artists..."
                                className="w-full rounded-md border border-gray-200 pl-10 pr-4 py-2 focus:border-spotify-green focus:outline-none focus:ring-1 focus:ring-spotify-green"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Processed Albums</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">Album Name</th>
                                        <th className="px-6 py-3 font-medium">Artist</th>
                                        <th className="px-6 py-3 font-medium">Type</th>
                                        <th className="px-6 py-3 font-medium">Release Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 border-t border-gray-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                Loading albums...
                                            </td>
                                        </tr>
                                    ) : albums.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                No albums found.
                                            </td>
                                        </tr>
                                    ) : (
                                        albums.map((album) => (
                                            <tr key={album.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 font-medium text-gray-900">{album.name}</td>
                                                <td className="px-6 py-4 text-gray-600">{album.artist}</td>
                                                <td className="px-6 py-4 text-gray-600 capitalize">{album.album}</td>
                                                <td className="px-6 py-4 text-gray-600">{album.addedAt}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
