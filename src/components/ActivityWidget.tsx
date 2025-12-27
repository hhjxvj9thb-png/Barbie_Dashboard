"use client";

import { ClanMember } from "@/types/clash-royale";
import { formatLastSeen } from "@/lib/utils";
import { UserCheck, UserX, Clock } from "lucide-react";
import Link from "next/link";

interface ActivityWidgetProps {
    members: ClanMember[];
}

export default function ActivityWidget({ members }: ActivityWidgetProps) {
    const now = new Date().getTime();

    // Helper to get minutes diff
    const getDiffMins = (lastSeen: string) => {
        if (!lastSeen) return Infinity; // Treat unknown as very old
        const year = parseInt(lastSeen.substring(0, 4));
        const month = parseInt(lastSeen.substring(4, 6)) - 1;
        const day = parseInt(lastSeen.substring(6, 8));
        const hour = parseInt(lastSeen.substring(9, 11));
        const minute = parseInt(lastSeen.substring(11, 13));
        const date = new Date(Date.UTC(year, month, day, hour, minute, 0));
        return (now - date.getTime()) / 60000;
    };

    // Filter Logic
    const onlinePlayers = members
        .map(m => ({ ...m, diffMins: getDiffMins(m.lastSeen) }))
        .filter(m => m.diffMins < 35) // < 35 mins considered "Online" (buffer for 30m)
        .sort((a, b) => a.diffMins - b.diffMins); // Most recent first

    const inactivePlayers = members
        .map(m => ({ ...m, diffMins: getDiffMins(m.lastSeen) }))
        .filter(m => m.diffMins > 24 * 60) // > 24 hours (1440 mins)
        .sort((a, b) => b.diffMins - a.diffMins); // Longest absence first

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Online Section */}
            <div className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl border border-white shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4 relative z-10">
                    <span className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <UserCheck size={20} />
                    </span>
                    En Ligne
                    <span className="ml-auto text-xs font-normal bg-green-100 text-green-700 px-2 py-0.5 rounded-full animate-pulse">
                        {onlinePlayers.length} actifs
                    </span>
                </h3>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 relative z-10 custom-scrollbar">
                    {onlinePlayers.length > 0 ? (
                        onlinePlayers.map(player => (
                            <Link href={`/players/${player.tag.replace("#", "")}`} key={player.tag}>
                                <div className="flex items-center justify-between p-3 bg-white/50 rounded-xl hover:bg-white hover:shadow-sm transition-all cursor-pointer group border border-transparent hover:border-green-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                        <div className="text-sm font-bold text-gray-700 group-hover:text-green-600 transition-colors">
                                            {player.name}
                                        </div>
                                    </div>
                                    <div className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
                                        {formatLastSeen(player.lastSeen)}
                                    </div>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-400 text-sm italic">
                            Personne n'est connecté actuellement.
                        </div>
                    )}
                </div>
            </div>

            {/* Inactive Section */}
            <div className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl border border-white shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-100 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4 relative z-10">
                    <span className="p-2 bg-red-100 text-red-600 rounded-lg">
                        <UserX size={20} />
                    </span>
                    Absents (+24h)
                    <span className="ml-auto text-xs font-normal bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                        {inactivePlayers.length} inactifs
                    </span>
                </h3>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 relative z-10 custom-scrollbar">
                    {inactivePlayers.length > 0 ? (
                        inactivePlayers.map(player => (
                            <Link href={`/players/${player.tag.replace("#", "")}`} key={player.tag}>
                                <div className="flex items-center justify-between p-3 bg-white/50 rounded-xl hover:bg-white hover:shadow-sm transition-all cursor-pointer group border border-transparent hover:border-red-100">
                                    <div className="text-sm font-bold text-gray-700 group-hover:text-red-600 transition-colors truncate max-w-[120px]">
                                        {player.name}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {/* Clan Rank Badge or Role could go here */}
                                        <div className="text-xs text-red-500 font-medium bg-red-50 px-2 py-1 rounded flex items-center gap-1">
                                            <Clock size={12} />
                                            {formatLastSeen(player.lastSeen).replace("Il y a ", "")}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-400 text-sm italic">
                            Tout le monde est actif !
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
