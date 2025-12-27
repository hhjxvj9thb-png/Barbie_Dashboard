"use client";

import { useMemo, useState, useEffect } from "react";
import { Clan, ClanMember, Player } from "@/types/clash-royale";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Award, Zap, Crosshair, ArrowUpRight } from "lucide-react";
import { getBatchPlayerDetails } from "@/app/actions";

interface RankedMember extends ClanMember {
    clanName: string;
    clanTag: string;
    winRate: number;
    totalBattles: number;
}

export default function WinRateRankingWidget({ clans, initialClanTag }: { clans: Clan[], initialClanTag?: string }) {
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
    const [selectedClan, setSelectedClan] = useState<string>(initialClanTag || "all");
    const [isLoading, setIsLoading] = useState(true);
    const isClanView = !!initialClanTag;

    // 1. Candidate Selection
    const candidates = useMemo(() => {
        let all: (ClanMember & { clanName: string, clanTag: string })[] = [];

        const filteredClans = selectedClan === "all"
            ? clans
            : clans.filter(c => c.tag === selectedClan);

        filteredClans.forEach(clan => {
            // Global Rule: Exclude "Barbie War" unless explicitly selected (if in global mode)
            if (!isClanView && selectedClan === "all" && clan.name.includes("Barbie War")) return;

            const members = clan.memberList.map(m => ({
                ...m,
                clanName: clan.name,
                clanTag: clan.tag
            }));
            all = [...all, ...members];
        });

        // Heuristic: Sort by trophies desc to verify the "best" players first
        // We will fetch details for the Top 50 of the selection to find the Win Rate kings.
        return all.sort((a, b) => b.trophies - a.trophies).slice(0, 50);
    }, [clans, selectedClan, isClanView]);

    // 2. Fetch Details
    useEffect(() => {
        setIsLoading(true);
        const tagsToFetch = candidates
            .map(c => c.tag)
            .filter(tag => !detailsMap[tag]); // Only fetch missing

        if (tagsToFetch.length > 0) {
            getBatchPlayerDetails(tagsToFetch).then(res => {
                setDetailsMap(prev => {
                    const next = { ...prev };
                    Object.entries(res).forEach(([tag, data]) => {
                        if (data) next[tag] = data;
                    });
                    return next;
                });
                setIsLoading(false);
            });
        } else {
            setIsLoading(false);
        }
    }, [candidates, detailsMap]);

    // 3. Calculate Ranking
    const rankedMembers = useMemo(() => {
        const list: RankedMember[] = candidates.map(c => {
            const detail = detailsMap[c.tag];
            if (!detail) return { ...c, winRate: 0, totalBattles: 0 };

            // Avoid division by zero
            // Use battleCount if reliable, or wins + losses + draws?
            // Player object has: wins, losses, battleCount.
            // Win Rate = (wins / battleCount) * 100
            const battles = detail.battleCount || 0;
            const rate = battles > 0 ? (detail.wins / battles) * 100 : 0;

            return {
                ...c,
                winRate: rate,
                totalBattles: battles
            };
        });

        // Filter out those with 0 battles (or failed fetch)
        // Sort by Win Rate Descending
        return list
            .filter(m => m.totalBattles > 0)
            .sort((a, b) => b.winRate - a.winRate);
    }, [candidates, detailsMap]);

    const top3 = rankedMembers.slice(0, 3);
    const rest = rankedMembers.slice(3, 5);

    return (
        <div className="bg-white/60 backdrop-blur rounded-3xl p-8 border border-white shadow-xl relative overflow-hidden h-full flex flex-col">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <Crosshair size={200} className="text-red-600" />
            </div>

            <div className="relative z-10 flex flex-col h-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-red-100 text-red-600 rounded-2xl">
                            <Crosshair size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">Meilleurs Taux de Victoire</h2>
                            <p className="text-gray-500 text-sm">Basé sur les matchs à vie</p>
                        </div>
                    </div>

                    {!isClanView && (
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setSelectedClan("all")}
                                className={cn(
                                    "px-3 py-1 rounded-full text-xs font-bold transition-all border",
                                    selectedClan === "all"
                                        ? "bg-red-600 text-white border-red-600 shadow-md"
                                        : "bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:text-red-600"
                                )}
                            >
                                Global
                            </button>
                            {clans.map(clan => {
                                const getShortName = (name: string) => {
                                    if (name === "Barbie World") return "BW";
                                    if (name === "Barbie World II") return "BW II";
                                    if (name === "Barbie World III") return "BW III";
                                    if (name === "Barbie War") return "B WAR";
                                    return name.replace("Barbie", "B").trim();
                                };
                                return (
                                    <button
                                        key={clan.tag}
                                        onClick={() => setSelectedClan(clan.tag)}
                                        className={cn(
                                            "px-3 py-1 rounded-full text-xs font-bold transition-all border",
                                            selectedClan === clan.tag
                                                ? "bg-red-600 text-white border-red-600 shadow-md"
                                                : "bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:text-red-600"
                                        )}
                                    >
                                        {getShortName(clan.name)}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="flex-1 flex flex-col justify-center">
                    {/* Podium */}
                    {top3.length > 0 && (
                        <div className="flex items-end justify-center gap-2 sm:gap-6 mb-8 min-h-[180px]">
                            {/* 2nd Place */}
                            {top3[1] && <PodiumItem member={top3[1]} rank={2} />}
                            {/* 1st Place */}
                            {top3[0] && <PodiumItem member={top3[0]} rank={1} />}
                            {/* 3rd Place */}
                            {top3[2] && <PodiumItem member={top3[2]} rank={3} />}
                        </div>
                    )}
                    {isLoading && candidates.length > 0 && top3.length === 0 && (
                        <div className="text-center py-10 text-gray-400 animate-pulse">Calcul des statistiques...</div>
                    )}

                    {/* List 4 & 5 */}
                    <div className="space-y-3">
                        {rest.map((m, i) => (
                            <Link
                                href={`/players/${m.tag.replace("#", "")}`}
                                key={m.tag}
                                className="flex items-center justify-between p-3 bg-white/50 hover:bg-white rounded-xl border border-red-50 hover:border-red-200 transition-all group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-red-50 text-red-400 flex items-center justify-center font-bold text-sm">
                                        {i + 4}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-800 group-hover:text-red-700 transition-colors">{m.name}</div>
                                        <div className="text-xs text-gray-400">{m.clanName}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-xs text-gray-400 px-2 py-1 bg-gray-100 rounded-lg">{m.totalBattles} matchs</div>
                                    <div className="text-xl font-bold text-red-900">{m.winRate.toFixed(1)}%</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
                <div className="mt-4 pt-2 text-center">
                    <Link href="/rankings/win-rate" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-barbie-pink bg-gray-50 hover:bg-pink-50 px-4 py-2 rounded-xl transition-colors">
                        Voir tout le classement
                        <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

function PodiumItem({ member, rank }: { member: RankedMember, rank: number }) {
    const isFirst = rank === 1;
    const isSecond = rank === 2;

    return (
        <Link
            href={`/players/${member.tag.replace("#", "")}`}
            className={cn(
                "flex flex-col items-center group relative transition-transform hover:-translate-y-2",
                isFirst ? "w-1/3 z-10" : "w-1/4"
            )}
        >
            {isFirst && (
                <div className="mb-2 animate-bounce text-yellow-500">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 10.5L8 12L12 2L16 12L21.5 10.5L19 21H5L2.5 10.5Z" /></svg>
                </div>
            )}

            <div className={cn(
                "rounded-full flex items-center justify-center font-bold text-white shadow-lg border-4 border-white mb-3 transition-all relative",
                isFirst ? "w-20 h-20 text-xl bg-gradient-to-br from-yellow-300 to-yellow-500 ring-4 ring-yellow-100" :
                    isSecond ? "w-16 h-16 text-lg bg-gradient-to-br from-slate-300 to-slate-400 ring-4 ring-slate-100" :
                        "w-16 h-16 text-lg bg-gradient-to-br from-orange-300 to-orange-400 ring-4 ring-orange-100"
            )}>
                {member.winRate.toFixed(1)}%
            </div>

            <div className="text-center w-full">
                <div className="font-bold text-gray-800 text-sm truncate w-full group-hover:text-red-600 transition-colors">
                    {member.name}
                </div>
                <div className="text-[10px] text-gray-400 truncate w-full">
                    {member.clanName}
                </div>
                <div className="text-[10px] text-gray-400 mt-1">
                    {member.totalBattles} matchs
                </div>
            </div>
        </Link>
    )
}
