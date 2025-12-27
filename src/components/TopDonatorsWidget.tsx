"use client";

import { useEffect, useState } from "react";
import { ClanMember, Player } from "@/types/clash-royale";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Gift, Zap, Calendar, Database, ArrowUpRight } from "lucide-react";
import { getBatchPlayerDetails } from "@/app/actions";

type DonationTab = "WEEKLY" | "TOTAL";

export default function TopDonatorsWidget({ members }: { members: ClanMember[] }) {
    const [activeTab, setActiveTab] = useState<DonationTab>("WEEKLY");
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [hasFetched, setHasFetched] = useState(false);

    // Fetch Details for Total Donations on demand
    useEffect(() => {
        if (activeTab === "TOTAL" && !hasFetched && !isLoading) {
            const fetchDetails = async () => {
                setIsLoading(true);
                // We fetch details for the top 50 weekly donators + top 50 trophy players to get a good spread of active players
                // Merging lists to find high total donors
                const topWeekly = [...members].sort((a, b) => b.donations - a.donations).slice(0, 50);
                const topTrophies = [...members].sort((a, b) => b.trophies - a.trophies).slice(0, 50);

                const candidates = Array.from(new Set([...topWeekly, ...topTrophies].map(m => m.tag)));

                const missingTags = candidates.filter(tag => !detailsMap[tag]);

                if (missingTags.length > 0) {
                    // Fetch in chunks of 20 to be safe
                    const chunkSize = 20;
                    for (let i = 0; i < missingTags.length; i += chunkSize) {
                        const chunk = missingTags.slice(i, i + chunkSize);
                        try {
                            const results = await getBatchPlayerDetails(chunk);
                            setDetailsMap(prev => {
                                const next = { ...prev };
                                Object.entries(results).forEach(([tag, data]) => {
                                    if (data) next[tag] = data;
                                });
                                return next;
                            });
                        } catch (e) {
                            console.error("Error fetching donator details", e);
                        }
                    }
                }
                setHasFetched(true);
                setIsLoading(false);
            };
            fetchDetails();
        }
    }, [activeTab, members, hasFetched, isLoading, detailsMap]);

    // Derived Lists
    const sortedMembers = [...members].sort((a, b) => {
        if (activeTab === "WEEKLY") {
            return b.donations - a.donations;
        } else {
            const valA = detailsMap[a.tag]?.totalDonations || 0;
            const valB = detailsMap[b.tag]?.totalDonations || 0;
            return valB - valA;
        }
    });

    const topDonators = sortedMembers.slice(0, 5);
    const top3 = topDonators.slice(0, 3);
    const rest = topDonators.slice(3);

    return (
        <div className="bg-white/60 backdrop-blur rounded-2xl p-6 border border-white shadow-xl relative overflow-hidden h-full flex flex-col transition-all duration-500">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <Gift size={120} className="text-emerald-500" />
            </div>

            <div className="relative z-10 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                            <Gift size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">
                            Top Donateurs
                        </h3>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-white/50 rounded-lg p-1 border border-white/50">
                        <button
                            onClick={() => setActiveTab("WEEKLY")}
                            className={cn(
                                "flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-all",
                                activeTab === "WEEKLY"
                                    ? "bg-white text-emerald-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <Calendar size={14} /> Semaine
                        </button>
                        <button
                            onClick={() => setActiveTab("TOTAL")}
                            className={cn(
                                "flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-all",
                                activeTab === "TOTAL"
                                    ? "bg-white text-emerald-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <Database size={14} /> Total
                        </button>
                    </div>
                </div>

                <div className="space-y-4 flex-1">
                    {/* Loading State */}
                    {activeTab === "TOTAL" && isLoading && !hasFetched && (
                        <div className="text-center py-8 text-emerald-600 animate-pulse flex flex-col items-center gap-2">
                            <Zap className="animate-spin" />
                            Chargement de l'historique...
                        </div>
                    )}

                    {(!isLoading || hasFetched || activeTab === "WEEKLY") && (
                        <>
                            {/* Podium View */}
                            {top3.length > 0 && (
                                <div className="flex items-end justify-center gap-4 mb-6 min-h-[160px]">
                                    {/* 2nd Place */}
                                    {top3[1] && <DonatorPodiumItem player={top3[1]} rank={2} activeTab={activeTab} details={detailsMap[top3[1].tag]} />}

                                    {/* 1st Place */}
                                    {top3[0] && <DonatorPodiumItem player={top3[0]} rank={1} activeTab={activeTab} details={detailsMap[top3[0].tag]} />}

                                    {/* 3rd Place */}
                                    {top3[2] && <DonatorPodiumItem player={top3[2]} rank={3} activeTab={activeTab} details={detailsMap[top3[2].tag]} />}
                                </div>
                            )}

                            {/* List for Rest */}
                            <div className="space-y-2">
                                {rest.map((player, i) => {
                                    const index = i + 3;
                                    const value = activeTab === "WEEKLY" ? player.donations : (detailsMap[player.tag]?.totalDonations || 0);

                                    return (
                                        <Link
                                            href={`/players/${player.tag.replace("#", "")}`}
                                            key={player.tag}
                                            className="block"
                                        >
                                            <div className="flex items-center gap-4 p-2.5 rounded-xl bg-white/50 hover:bg-white hover:scale-102 transition-all shadow-sm border border-transparent hover:border-emerald-200 cursor-pointer group">
                                                <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1 overflow-hidden">
                                                    <p className="font-bold text-gray-800 truncate text-sm group-hover:text-emerald-700 transition-colors">
                                                        {player.name}
                                                    </p>
                                                    <p className="text-[10px] text-gray-500 truncate">
                                                        {player.role}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold text-emerald-600 text-sm flex items-center justify-end gap-1">
                                                        {value.toLocaleString()}
                                                        <Zap size={14} className="fill-current" />
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    )
                                })}
                            </div>
                        </>
                    )}
                </div>
                <div className="mt-4 text-center">
                    <Link href="/rankings/donations" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-barbie-pink bg-gray-50 hover:bg-pink-50 px-4 py-2 rounded-xl transition-colors">
                        Voir tout le classement
                        <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

function DonatorPodiumItem({ player, rank, activeTab, details }: { player: ClanMember, rank: number, activeTab: DonationTab, details?: Player }) {
    const isFirst = rank === 1;
    const isSecond = rank === 2;

    const value = activeTab === "WEEKLY" ? player.donations : (details?.totalDonations || 0);

    return (
        <Link href={`/players/${player.tag.replace("#", "")}`} className={cn(
            "flex flex-col items-center group relative transition-transform hover:-translate-y-1",
            isFirst ? "w-1/3 z-10" : "w-1/4"
        )}>
            {/* Avatar Circle */}
            <div className={cn(
                "rounded-full flex items-center justify-center font-bold text-white shadow-lg border-2 border-white mb-2 transition-all relative",
                isFirst ? "w-16 h-16 text-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 ring-4 ring-emerald-100" :
                    isSecond ? "w-12 h-12 text-xl bg-gradient-to-br from-teal-300 to-teal-500 ring-2 ring-teal-100" :
                        "w-12 h-12 text-xl bg-gradient-to-br from-green-300 to-green-500 ring-2 ring-green-100"
            )}>
                {rank}
            </div>

            <div className="text-center w-full bg-white/50 backdrop-blur-sm rounded-lg p-2 border border-white/50 shadow-sm group-hover:bg-white group-hover:scale-105 transition-all">
                <p className="font-bold text-gray-800 text-xs truncate w-full">
                    {player.name}
                </p>
                <p className="font-bold text-emerald-600 text-xs flex items-center justify-center gap-0.5 mt-0.5">
                    {value.toLocaleString()}
                    <Zap size={12} className="fill-current" />
                </p>
            </div>
        </Link>
    )
}
