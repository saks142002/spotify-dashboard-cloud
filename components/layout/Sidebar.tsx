"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart2, ListMusic, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Charts", href: "/charts", icon: BarChart2 },
    { name: "Tracks", href: "/tracks", icon: ListMusic },
    { name: "S3 Browser", href: "/s3", icon: HardDrive },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="flex h-full w-64 flex-col bg-black text-white">
            <div className="flex h-16 items-center px-6">
                <h1 className="text-xl font-bold text-spotify-green">Spotify Pipeline</h1>
            </div>
            <nav className="flex-1 space-y-1 px-2 py-4">
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "group flex items-center rounded-md px-4 py-3 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-spotify-light text-spotify-green"
                                    : "text-gray-300 hover:bg-spotify-light hover:text-white"
                            )}
                        >
                            <item.icon
                                className={cn(
                                    "mr-3 h-5 w-5 flex-shrink-0",
                                    isActive ? "text-spotify-green" : "text-gray-400 group-hover:text-white"
                                )}
                            />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
            <div className="border-t border-spotify-light p-4">
                <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-spotify-green flex items-center justify-center text-black font-bold">
                        U
                    </div>
                    <div className="ml-3">
                        <p className="text-sm font-medium text-white">Admin User</p>
                        <p className="text-xs text-gray-400">admin@example.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
