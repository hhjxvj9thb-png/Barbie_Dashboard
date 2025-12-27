"use client";

import { useState } from "react";
import { Clan } from "@/types/clash-royale";
import { Crown, Trophy, Swords } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import ExcludeRecommendationsWidget from "./ExcludeRecommendationsWidget";

interface ClanRankings {
    global?: number;
    local?: number;
    globalWar?: number;
    localWar?: number;
}

interface ClanGridProps {
    clans: Clan[];
    rankingsMap: Record<string, ClanRankings>;
}

type RankingMode = 'GLOBAL' | 'LOCAL';

export default function ClanGrid({ clans, rankingsMap }: ClanGridProps) {
    const [rankingMode, setRankingMode] = useState<RankingMode>('LOCAL');

    return (
        <div className="mb-12 animate-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-end gap-4 mb-6">

                <div className="flex bg-white/50 backdrop-blur p-1 rounded-xl border border-white/50 w-fit">
                    <button
                        onClick={() => setRankingMode("LOCAL")}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            rankingMode === "LOCAL"
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        🇫🇷 France
                    </button>
                    <button
                        onClick={() => setRankingMode("GLOBAL")}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            rankingMode === "GLOBAL"
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        🌍 Monde
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {clans.map((clan) => (
                    <ClanCard
                        key={clan.tag}
                        clan={clan}
                        rankings={rankingsMap[clan.tag]}
                        mode={rankingMode}
                    />
                ))}
                {clans.length === 0 && (
                    <p className="text-gray-500 italic">Chargement des clans...</p>
                )}
            </div>
        </div>
    );
}

function ClanCard({ clan, rankings, mode }: {
    clan: Clan;
    rankings?: ClanRankings;
    mode: RankingMode;
}) {
    const eloRank = mode === 'GLOBAL' ? rankings?.globalWar : rankings?.localWar;
    const scoreRank = mode === 'GLOBAL' ? rankings?.global : rankings?.local;

    return (
        <div className="flex flex-col bg-gradient-to-br from-white to-pink-50/50 rounded-2xl border border-white shadow-sm hover:shadow-md hover:border-pink-200 transition-all h-full">
            <Link href={`/clans/${clan.tag.replace("#", "")}`} className="block p-6 group">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-barbie-pink transition-colors truncate max-w-[150px]">{clan.name}</h3>
                    <span className="text-xs font-mono text-gray-400 bg-white px-2 py-1 rounded border border-gray-100">{clan.tag}</span>
                </div>

                <div className="space-y-4">
                    {/* 1. Elo Score (War Trophies) - Requested ABOVE Ladder Score */}
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500 flex items-center gap-2 font-medium">
                            <Swords size={16} className="text-purple-500" />
                            Score Elo
                        </span>
                        <div className="flex items-center gap-2">
                            {eloRank && (
                                <span className={cn(
                                    "text-[10px] px-1.5 py-0.5 rounded font-bold whitespace-nowrap",
                                    mode === 'GLOBAL' ? "bg-purple-100 text-purple-700" : "bg-purple-50 text-purple-600"
                                )}>
                                    {mode === 'GLOBAL' ? "🌍" : "🇫🇷"} #{eloRank}
                                </span>
                            )}
                            <span className="font-bold text-purple-600 text-lg">{clan.clanWarTrophies}</span>
                        </div>
                    </div>

                    {/* 2. Trophy Score (Ladder) */}
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500 flex items-center gap-2">
                            <Trophy size={14} />
                            Score
                        </span>
                        <div className="flex items-center gap-2">
                            {scoreRank && (
                                <span className={cn(
                                    "text-[10px] px-1.5 py-0.5 rounded font-bold whitespace-nowrap",
                                    mode === 'GLOBAL' ? "bg-blue-100 text-blue-700" : "bg-blue-50 text-blue-600"
                                )}>
                                    {mode === 'GLOBAL' ? "🌍" : "🇫🇷"} #{scoreRank}
                                </span>
                            )}
                            <span className="font-bold text-yellow-600">{clan.clanScore.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mt-2">
                        <div
                            className="bg-barbie-pink h-full rounded-full"
                            style={{ width: `${(clan.members / 50) * 100}%` }}
                        />
                    </div>
                    <div className="text-xs text-right text-gray-400">
                        {clan.members} / 50 membres
                    </div>
                </div>
            </Link>

            <div className="px-6 pb-6 mt-4">
                <ExcludeRecommendationsWidget members={clan.memberList} compact />
            </div>
        </div>
    )
}
