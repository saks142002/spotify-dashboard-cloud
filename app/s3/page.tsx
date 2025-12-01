"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { FileJson, FileCode, Download, Folder } from "lucide-react";

interface S3Files {
    raw: Array<{ key: string; size: string; lastModified: string }>;
    transformed: Array<{ key: string; size: string; lastModified: string }>;
}

export default function S3Page() {
    const [files, setFiles] = useState<S3Files | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchFiles() {
            try {
                const res = await fetch("/api/s3");
                const data = await res.json();
                if (res.ok && data.raw && data.transformed) {
                    setFiles(data);
                } else {
                    console.error("Failed to fetch S3 files:", data.error || "Invalid response format");
                }
            } catch (error) {
                console.error("Failed to fetch S3 files", error);
            } finally {
                setLoading(false);
            }
        }
        fetchFiles();
    }, []);

    const handleDownload = (key: string) => {
        window.location.href = `/api/s3/download?key=${encodeURIComponent(key)}`;
    };

    const FileList = ({ items, type }: { items: any[], type: "raw" | "transformed" }) => (
        <div className="space-y-3">
            {items.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100">
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${type === "raw" ? "bg-yellow-100 text-yellow-600" : "bg-blue-100 text-blue-600"}`}>
                            {type === "raw" ? <FileJson className="h-5 w-5" /> : <FileCode className="h-5 w-5" />}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-[200px] sm:max-w-xs">
                                {type === "raw" ? "raw_data" : "transformed_data"} - {new Date(file.lastModified).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500">
                                {file.size} • {new Date(file.lastModified).toLocaleString()}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => handleDownload(file.key)}
                        className="p-2 text-gray-400 hover:text-spotify-green transition-colors"
                        title="Download File"
                    >
                        <Download className="h-5 w-5" />
                    </button>
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <Header title="S3 Data Browser" />
            <div className="p-6 grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-lg font-medium">
                            <div className="flex items-center">
                                <Folder className="mr-2 h-5 w-5 text-yellow-500" />
                                Raw Data (JSON)
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="h-16 bg-gray-100 animate-pulse rounded-lg"></div>
                                ))}
                            </div>
                        ) : (
                            <FileList items={files?.raw || []} type="raw" />
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-lg font-medium">
                            <div className="flex items-center">
                                <Folder className="mr-2 h-5 w-5 text-blue-500" />
                                Transformed Data (Parquet)
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="h-16 bg-gray-100 animate-pulse rounded-lg"></div>
                                ))}
                            </div>
                        ) : (
                            <FileList items={files?.transformed || []} type="transformed" />
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
