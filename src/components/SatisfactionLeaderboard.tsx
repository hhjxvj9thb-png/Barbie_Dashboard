"use client";

import { useMemo, useState, useEffect } from "react";
import { Clan, ClanMember, Player } from "@/types/clash-royale";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Award, TrendingUp, Zap, Shield, UserCheck, ArrowLeft } from "lucide-react";
import { calculateClanAverages, calculatePlayerScore, PlayerScore } from "@/lib/scoring";
import { getBatchPlayerDetails } from "@/app/actions";

interface ScoredMember extends ClanMember {
    clanName: string;
    clanTag: string;
    score: PlayerScore;
}

function GradeBadge({ grade, total }: { grade: string, total: number }) {
    const colors = {
        S: "bg-yellow-100 text-yellow-700 border-yellow-300 ring-2 ring-yellow-50",
        A: "bg-green-100 text-green-700 border-green-200",
        B: "bg-blue-100 text-blue-700 border-blue-200",
        C: "bg-orange-100 text-orange-700 border-orange-200",
        D: "bg-red-100 text-red-700 border-red-200",
    };
    // @ts-expect-error key access
    const style = colors[grade] || colors.D;

    return (
        <span className={cn("w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm border shadow-sm", style)} title={`Score: ${total}/100`}>
            {grade}
        </span>
    );
}

export default function SatisfactionLeaderboard({ clans }: { clans: Clan[] }) {
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
    const [visibleCount, setVisibleCount] = useState(50);
    const [selectedClan, setSelectedClan] = useState<string>("all");

    // 1. Calculate Averages per clan
    const clanAverages = useMemo(() => {
        const map: Record<string, { avgDonations: number, avgTrophies: number }> = {};
        clans.forEach(clan => {
            map[clan.tag] = calculateClanAverages(clan.memberList);
        });
        return map;
    }, [clans]);

    // 2. Flatten and Score all members
    const scoredMembers = useMemo(() => {
        let all: ScoredMember[] = [];

        // Filter clans based on selection
        const filteredClans = selectedClan === "all"
            ? clans
            : clans.filter(c => c.tag === selectedClan);

        filteredClans.forEach(clan => {
            // Global Rule: Exclude "Barbie War" unless explicitly selected
            if (selectedClan === "all" && clan.name.includes("Barbie War")) return;

            const avgs = clanAverages[clan.tag];
            const members = clan.memberList.map(m => ({
                ...m,
                clanName: clan.name,
                clanTag: clan.tag,
                score: calculatePlayerScore(m, avgs.avgDonations, avgs.avgTrophies, detailsMap[m.tag])
            }));
            all = [...all, ...members];
        });

        // Sort by Total Score Descending
        return all.sort((a, b) => b.score.total - a.score.total);
    }, [clans, clanAverages, detailsMap, selectedClan]);

    // Reset pagination on filter change
    useEffect(() => {
        setVisibleCount(50);
    }, [selectedClan]);

    // Fetch details for visible top players to ensure accurate "Skill" score (League bonus)
    useEffect(() => {
        const topTags = scoredMembers.slice(0, visibleCount).map(m => m.tag);
        const missing = topTags.filter(tag => !detailsMap[tag]);

        if (missing.length > 0) {
            const fetchBatches = async () => {
                const chunkSize = 20;
                for (let i = 0; i < missing.length; i += chunkSize) {
                    const chunk = missing.slice(i, i + chunkSize);
                    try {
                        const res = await getBatchPlayerDetails(chunk);
                        setDetailsMap(prev => {
                            const next = { ...prev };
                            Object.entries(res).forEach(([tag, data]) => {
                                if (data) next[tag] = data;
                            });
                            return next;
                        });
                    } catch (e) { console.error(e); }
                }
            };
            fetchBatches();
        }
    }, [visibleCount, scoredMembers, detailsMap]);

    return (
        <div className="bg-white/70 backdrop-blur-xl p-8 rounded-3xl border border-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <Award size={200} className="text-indigo-600" />
            </div>

            <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl hover:bg-indigo-200 transition-colors">
                            <ArrowLeft size={24} />
                        </Link>
                        <div>
                            <h2 className="text-3xl font-bold text-gray-800">Classement Satisfaction</h2>
                            <p className="text-gray-500">Performance relative au clan (Dons, Trophées, Activité)</p>
                        </div>
                    </div>

                    {/* Clan Filter Pills */}
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setSelectedClan("all")}
                            className={cn(
                                "px-4 py-2 rounded-full text-sm font-bold transition-all border",
                                selectedClan === "all"
                                    ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                                    : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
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
                                        "px-4 py-2 rounded-full text-sm font-bold transition-all border",
                                        selectedClan === clan.tag
                                            ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                                            : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
                                    )}
                                >
                                    {getShortName(clan.name)}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="overflow-x-auto bg-white/60 backdrop-blur rounded-2xl border border-indigo-50 shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-indigo-100 bg-indigo-50/50 text-indigo-900 text-xs uppercase tracking-wider font-semibold">
                                <th className="p-4 text-center w-16">#</th>
                                <th className="p-4">Joueur</th>
                                <th className="p-4">Note</th>
                                <th className="p-4 text-center text-xs text-gray-500" title="Générosité (max 40 pts)">
                                    <div className="flex flex-col items-center gap-1">
                                        <Zap size={14} className="text-emerald-500" />
                                        <span>Dons</span>
                                    </div>
                                </th>
                                <th className="p-4 text-center text-xs text-gray-500" title="Compétence (max 40 pts)">
                                    <div className="flex flex-col items-center gap-1">
                                        <TrendingUp size={14} className="text-yellow-500" />
                                        <span>Skill</span>
                                    </div>
                                </th>
                                <th className="p-4 text-center text-xs text-gray-500" title="Assiduité (max 20 pts)">
                                    <div className="flex flex-col items-center gap-1">
                                        <UserCheck size={14} className="text-blue-500" />
                                        <span>Actif</span>
                                    </div>
                                </th>
                                <th className="p-4 text-center">Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-indigo-50">
                            {scoredMembers.slice(0, visibleCount).map((m, idx) => (
                                <tr key={m.tag} className="hover:bg-white transition-colors group">
                                    <td className="p-4 text-center font-bold text-indigo-300 group-hover:text-indigo-600">
                                        {idx + 1}
                                    </td>
                                    <td className="p-4">
                                        <Link href={`/players/${m.tag.replace("#", "")}`} className="font-bold text-gray-800 hover:text-indigo-600 transition-colors">
                                            {m.name}
                                        </Link>
                                        <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                                            <Shield size={10} /> {m.clanName}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <GradeBadge grade={m.score.grade} total={m.score.total} />
                                    </td>
                                    <td className="p-4 text-center font-medium text-gray-600">
                                        {Math.round(m.score.breakdown.donations)} <span className="text-[10px] text-gray-400">/40</span>
                                    </td>
                                    <td className="p-4 text-center font-medium text-gray-600">
                                        {Math.round(m.score.breakdown.skill)} <span className="text-[10px] text-gray-400">/40</span>
                                    </td>
                                    <td className="p-4 text-center font-medium text-gray-600">
                                        {Math.round(m.score.breakdown.activity)} <span className="text-[10px] text-gray-400">/20</span>
                                    </td>
                                    <td className="p-4 text-center font-bold text-indigo-600 text-lg">
                                        {m.score.total}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {visibleCount < scoredMembers.length && (
                    <div className="mt-8 text-center">
                        <button
                            onClick={() => setVisibleCount(c => c + 50)}
                            className="px-8 py-3 bg-white border border-indigo-200 text-indigo-600 font-bold rounded-full hover:bg-indigo-50 transition-colors shadow-sm"
                        >
                            Voir plus (top {visibleCount + 50})
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
