"use client";

import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface BarChartProps {
    data: any[];
    dataKey: string;
    category: string;
    color?: string;
    layout?: "horizontal" | "vertical";
}

export function BarChart({ data, dataKey, category, color = "#1DB954", layout = "horizontal" }: BarChartProps) {
    return (
        <ResponsiveContainer width="100%" height={350}>
            <RechartsBarChart data={data} layout={layout}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                    type={layout === "vertical" ? "number" : "category"}
                    dataKey={layout === "vertical" ? undefined : category}
                    hide={layout === "vertical"}
                />
                <YAxis
                    type={layout === "vertical" ? "category" : "number"}
                    dataKey={layout === "vertical" ? category : undefined}
                    width={100}
                />
                <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
            </RechartsBarChart>
        </ResponsiveContainer>
    );
}
