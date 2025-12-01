import { NextResponse } from "next/server";
import { StartQueryExecutionCommand, GetQueryExecutionCommand, GetQueryResultsCommand, QueryExecutionState } from "@aws-sdk/client-athena";
import { athenaClient } from "@/lib/aws-client";

const ATHENA_DATABASE = process.env.ATHENA_DATABASE;
const ATHENA_OUTPUT_LOCATION = process.env.ATHENA_OUTPUT_LOCATION;

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (!ATHENA_DATABASE || !ATHENA_OUTPUT_LOCATION) {
        return NextResponse.json(
            { error: "Missing ATHENA_DATABASE or ATHENA_OUTPUT_LOCATION env vars" },
            { status: 500 }
        );
    }

    try {
        // Debug query to check if table has data and what columns exist
        let sql = `SELECT * FROM "${ATHENA_DATABASE}"."album_data" LIMIT 10`;

        console.log("Executing Athena Query:", sql); // DEBUG LOG
        const rows = await runAthenaQuery(sql);
        console.log("Athena Rows:", JSON.stringify(rows, null, 2)); // DEBUG LOG

        // Map to frontend interface dynamically based on what we find
        const tracks = rows.map((row, index) => ({
            id: row.album_id || row.id || index,
            name: row.album_name || row.name || "Unknown Album",
            artist: row.artist_name || row.artist || "Unknown Artist",
            album: row.album_type || row.type || "Unknown Type",
            popularity: 0,
            addedAt: row.release_date || row.date || "Unknown Date"
        }));

        return NextResponse.json(tracks);
    } catch (error) {
        console.error("Error fetching tracks:", error);
        return NextResponse.json({ error: "Failed to fetch tracks" }, { status: 500 });
    }
}

async function runAthenaQuery(query: string) {
    try {
        console.log("Executing Athena Query:", query); // DEBUG LOG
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
                console.error("Athena Query Failed Reason:", QueryExecution?.Status?.StateChangeReason); // DEBUG LOG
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
            const obj: Record<string, string | number> = {};
            row.Data?.forEach((col, index) => {
                const key = headers[index];
                if (key) {
                    const val = col.VarCharValue || "";
                    const num = Number(val);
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
