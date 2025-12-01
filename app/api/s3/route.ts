import { NextResponse } from "next/server";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { s3Client } from "@/lib/aws-client";

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

export async function GET() {
    if (!BUCKET_NAME) {
        return NextResponse.json(
            { error: "S3_BUCKET_NAME environment variable is not set" },
            { status: 500 }
        );
    }

    try {
        console.log("Fetching S3 files from bucket:", BUCKET_NAME); // DEBUG LOG
        const command = new ListObjectsV2Command({
            Bucket: BUCKET_NAME,
        });

        const response = await s3Client.send(command);
        console.log("S3 Response Metadata:", response.$metadata); // DEBUG LOG
        console.log("S3 Files Found:", response.Contents?.length || 0); // DEBUG LOG

        const files = response.Contents || [];

        // Categorize files based on folder structure
        const raw = files
            .filter(f => f.Key?.startsWith("raw/") || f.Key?.endsWith(".json"))
            .map(f => ({
                key: f.Key!,
                size: formatBytes(f.Size || 0),
                lastModified: f.LastModified?.toISOString() || "Unknown" // Return full ISO string
            }));

        const transformed = files
            .filter(f => f.Key?.startsWith("transformed/") || f.Key?.endsWith(".parquet"))
            .map(f => ({
                key: f.Key!,
                size: formatBytes(f.Size || 0),
                lastModified: f.LastModified?.toISOString() || "Unknown" // Return full ISO string
            }));

        return NextResponse.json({ raw, transformed });
    } catch (error) {
        console.error("Error fetching S3 files:", error);
        return NextResponse.json({ error: "Failed to fetch S3 files" }, { status: 500 });
    }
}

function formatBytes(bytes: number, decimals = 2) {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
