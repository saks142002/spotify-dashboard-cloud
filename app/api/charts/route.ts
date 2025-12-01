import { NextResponse } from "next/server";
import { StartQueryExecutionCommand, GetQueryExecutionCommand, GetQueryResultsCommand, QueryExecutionState } from "@aws-sdk/client-athena";
import { athenaClient } from "@/lib/aws-client";

const ATHENA_DATABASE = process.env.ATHENA_DATABASE;
const ATHENA_OUTPUT_LOCATION = process.env.ATHENA_OUTPUT_LOCATION;

export async function GET() {
    if (!ATHENA_DATABASE || !ATHENA_OUTPUT_LOCATION) {
        return NextResponse.json(
            { error: "Missing ATHENA_DATABASE or ATHENA_OUTPUT_LOCATION env vars" },
            { status: 500 }
        );
    }

    try {
        const [topArtists, albumTypes, dailyTrend, popularSongs] = await Promise.all([
            // 1. Top 10 Artists (Joins songs_data and artist_data)
            runAthenaQuery(`
                SELECT a.artist_name, COUNT(s.song_id) AS song_count
                FROM "${ATHENA_DATABASE}"."songs_data" s
                JOIN "${ATHENA_DATABASE}"."artist_data" a
                    ON s.artist_id = a.artist_id
                GROUP BY a.artist_name
                ORDER BY song_count DESC
                LIMIT 10
            `),

            // 2. Album Type Distribution
            runAthenaQuery(`
                SELECT album_type, COUNT(*) AS total_albums
                FROM "${ATHENA_DATABASE}"."album_data"
                GROUP BY album_type
                ORDER BY total_albums DESC
            `),

            // 3. Daily Song Ingestion Trend
            runAthenaQuery(`
                SELECT DATE(song_added) AS added_date, COUNT(song_id) AS total_songs
                FROM "${ATHENA_DATABASE}"."songs_data"
                GROUP BY DATE(song_added)
                ORDER BY added_date ASC
            `),

            // 4. Most Popular Songs
            runAthenaQuery(`
                SELECT song_name, song_popularity
                FROM "${ATHENA_DATABASE}"."songs_data"
                ORDER BY song_popularity DESC
                LIMIT 15
            `)
        ]);

        return NextResponse.json({
            topArtists,
            albumTypes,
            dailyTrend,
            popularSongs
        });

    } catch (error) {
        console.error("Error fetching charts:", error);
        return NextResponse.json({ error: "Failed to fetch charts" }, { status: 500 });
    }
}

async function runAthenaQuery(query: string) {
    try {
        const startCommand = new StartQueryExecutionCommand({
            QueryString: query,
            QueryExecutionContext: { Database: ATHENA_DATABASE },
            ResultConfiguration: { OutputLocation: ATHENA_OUTPUT_LOCATION },
        });

        const { QueryExecutionId } = await athenaClient.send(startCommand);

        if (!QueryExecutionId) throw new Error("No QueryExecutionId returned");

        // Poll for completion
        let status: QueryExecutionState | string | undefined = QueryExecutionState.QUEUED;
        while (status === QueryExecutionState.QUEUED || status === QueryExecutionState.RUNNING) {
            await new Promise(resolve => setTimeout(resolve, 500)); // Faster polling
            const checkCommand = new GetQueryExecutionCommand({ QueryExecutionId });
            const { QueryExecution } = await athenaClient.send(checkCommand);
            status = QueryExecution?.Status?.State;

            if (status === QueryExecutionState.FAILED || status === QueryExecutionState.CANCELLED) {
                throw new Error(`Query failed: ${QueryExecution?.Status?.StateChangeReason}`);
            }
        }

        // Get results
        const resultsCommand = new GetQueryResultsCommand({ QueryExecutionId });
        const { ResultSet } = await athenaClient.send(resultsCommand);

        const rows = ResultSet?.Rows || [];
        if (rows.length < 2) return []; // No data (just header or empty)

        // Generic mapper: uses column headers from the first row to create objects
        const headers = rows[0].Data?.map(col => col.VarCharValue || "") || [];

        return rows.slice(1).map(row => {
            const obj: Record<string, string | number> = {};
            row.Data?.forEach((col, index) => {
                const key = headers[index];
                if (key) {
                    const val = col.VarCharValue || "";
                    // Attempt to parse numbers
                    const num = Number(val);
                    // Check if it's a valid number and the string wasn't empty or whitespace
                    if (!isNaN(num) && val.trim() !== "") {
                        obj[key] = num;
                    } else {
                        obj[key] = val;
                    }
                }
            });
            return obj;
        });

    } catch (error) {
        console.error("Athena Query Error:", error);
        return [];
    }
}
