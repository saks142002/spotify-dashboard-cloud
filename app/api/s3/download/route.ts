import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "@/lib/aws-client";
import { Readable } from "stream";

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const key = searchParams.get("key");

    if (!BUCKET_NAME || !key) {
        return NextResponse.json(
            { error: "Missing S3_BUCKET_NAME or key" },
            { status: 400 }
        );
    }

    try {
        const command = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key,
        });

        const response = await s3Client.send(command);

        // Convert the stream to a Web ReadableStream
        // @ts-ignore - The types for AWS SDK streams and Web Streams are slightly different but compatible for this use case
        const stream = response.Body as ReadableStream;

        const headers = new Headers();
        headers.set("Content-Type", response.ContentType || "application/octet-stream");
        headers.set("Content-Disposition", `attachment; filename="${key.split('/').pop()}"`);
        headers.set("Content-Length", response.ContentLength?.toString() || "");

        return new NextResponse(stream, {
            status: 200,
            headers,
        });

    } catch (error) {
        console.error("Error downloading S3 file:", error);
        return NextResponse.json({ error: "Failed to download file" }, { status: 500 });
    }
}
