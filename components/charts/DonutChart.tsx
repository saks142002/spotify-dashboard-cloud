"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface DonutChartProps {
    data: any[];
    dataKey: string;
    category: string;
    colors?: string[];
}

const DEFAULT_COLORS = ["#1DB954", "#1ed760", "#2ce571", "#4af28a", "#6ef5a0"];

export function DonutChart({ data, dataKey, category, colors = DEFAULT_COLORS }: DonutChartProps) {
    return (
        <ResponsiveContainer width="100%" height={350}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey={dataKey}
                    nameKey={category}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
}
