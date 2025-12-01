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
        const [totalTracksRes, totalAlbumsRes, popularArtistRes, newSongsRes] = await Promise.all([
            // 1. Total Tracks
            runAthenaQuery(`SELECT COUNT(*) as count FROM "${ATHENA_DATABASE}"."songs_data"`),

            // 2. Total Albums (Proxy for Playlists)
            runAthenaQuery(`SELECT COUNT(*) as count FROM "${ATHENA_DATABASE}"."album_data"`),

            // 3. Most Popular Artist
            runAthenaQuery(`
                SELECT a.artist_name, COUNT(s.song_id) AS song_count
                FROM "${ATHENA_DATABASE}"."songs_data" s
                JOIN "${ATHENA_DATABASE}"."artist_data" a
                    ON s.artist_id = a.artist_id
                GROUP BY a.artist_name
                ORDER BY song_count DESC
                LIMIT 1
            `),

            // 4. New Songs (Last 24h) - Assumes 'song_added' is a timestamp/date
            // Using a safe fallback if date parsing fails or format differs
            runAthenaQuery(`
                SELECT COUNT(*) as count 
                FROM "${ATHENA_DATABASE}"."songs_data" 
                WHERE CAST(song_added AS TIMESTAMP) > current_timestamp - interval '24' hour
            `)
        ]);

        const stats = {
            totalTracks: parseInt(totalTracksRes[0]?.count || "0"),
            totalPlaylists: parseInt(totalAlbumsRes[0]?.count || "0"),
            popularArtist: popularArtistRes[0]?.artist_name || "Unknown",
            newSongs24h: parseInt(newSongsRes[0]?.count || "0"),
        };

        return NextResponse.json(stats);
    } catch (error) {
        console.error("Error fetching stats:", error);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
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
            await new Promise(resolve => setTimeout(resolve, 500));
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
        if (rows.length < 2) return []; // No data

        const headers = rows[0].Data?.map(col => col.VarCharValue || "") || [];

        return rows.slice(1).map(row => {
            const obj: Record<string, string> = {};
            row.Data?.forEach((col, index) => {
                const key = headers[index];
                if (key) {
                    obj[key] = col.VarCharValue || "";
                }
            });
            return obj;
        });

    } catch (error) {
        console.error("Athena Query Error:", error);
        return [];
    }
}
