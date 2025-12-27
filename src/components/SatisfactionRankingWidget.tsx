"use client";

import { useMemo, useState, useEffect } from "react";
import { Clan, ClanMember, Player } from "@/types/clash-royale";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Award, TrendingUp, Zap, Shield, UserCheck, ArrowUpRight } from "lucide-react";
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

export default function SatisfactionRankingWidget({ clans, initialClanTag }: { clans: Clan[], initialClanTag?: string }) {
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
    const [selectedClan, setSelectedClan] = useState<string>(initialClanTag || "all");
    const isClanView = !!initialClanTag;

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

    // Fetch details for top 5 (Podium + 2)
    useEffect(() => {
        const topTags = scoredMembers.slice(0, 5).map(m => m.tag);
        const missing = topTags.filter(tag => !detailsMap[tag]);

        if (missing.length > 0) {
            getBatchPlayerDetails(missing).then(res => {
                setDetailsMap(prev => {
                    const next = { ...prev };
                    Object.entries(res).forEach(([tag, data]) => {
                        if (data) next[tag] = data;
                    });
                    return next;
                });
            });
        }
    }, [scoredMembers, detailsMap]);

    const top3 = scoredMembers.slice(0, 3);
    const rest = scoredMembers.slice(3, 5); // Show 4th and 5th

    return (
        <div className="bg-white/60 backdrop-blur rounded-3xl p-8 border border-white shadow-xl relative overflow-hidden h-full flex flex-col">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <Award size={200} className="text-indigo-600" />
            </div>

            <div className="relative z-10 flex flex-col h-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
                            <Award size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">Classement Satisfaction</h2>
                            {!isClanView && <p className="text-gray-500 text-sm">Basé sur la performance relative</p>}
                        </div>
                    </div>

                    {/* Clan Filter Pills (Hidden if on Clan Page) */}
                    {!isClanView && (
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setSelectedClan("all")}
                                className={cn(
                                    "px-3 py-1 rounded-full text-xs font-bold transition-all border",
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
                                            "px-3 py-1 rounded-full text-xs font-bold transition-all border",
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

                    {/* List 4 & 5 */}
                    <div className="space-y-3">
                        {rest.map((m, i) => (
                            <Link
                                href={`/players/${m.tag.replace("#", "")}`}
                                key={m.tag}
                                className="flex items-center justify-between p-3 bg-white/50 hover:bg-white rounded-xl border border-indigo-50 hover:border-indigo-200 transition-all group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-400 flex items-center justify-center font-bold text-sm">
                                        {i + 4}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-800 group-hover:text-indigo-700 transition-colors">{m.name}</div>
                                        <div className="text-xs text-gray-400">{m.clanName}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <GradeBadge grade={m.score.grade} total={m.score.total} />
                                    <div className="text-xl font-bold text-indigo-900">{m.score.total}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <Link
                        href="/satisfaction"
                        className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-barbie-pink bg-gray-50 hover:bg-pink-50 px-4 py-2 rounded-xl transition-colors"
                    >
                        Voir tout le classement
                        <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

function PodiumItem({ member, rank }: { member: ScoredMember, rank: number }) {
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
                isFirst ? "w-20 h-20 text-3xl bg-gradient-to-br from-yellow-300 to-yellow-500 ring-4 ring-yellow-100" :
                    isSecond ? "w-16 h-16 text-2xl bg-gradient-to-br from-slate-300 to-slate-400 ring-4 ring-slate-100" :
                        "w-16 h-16 text-2xl bg-gradient-to-br from-orange-300 to-orange-400 ring-4 ring-orange-100"
            )}>
                {rank}
                <div className="absolute -bottom-2 bg-white text-indigo-900 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-gray-100">
                    {member.score.total} pts
                </div>
            </div>

            <div className="text-center w-full">
                <div className="font-bold text-gray-800 text-sm truncate w-full group-hover:text-indigo-600 transition-colors">
                    {member.name}
                </div>
                <div className="text-[10px] text-gray-400 truncate w-full">
                    {member.clanName}
                </div>
                <div className="mt-1 flex justify-center">
                    <GradeBadge grade={member.score.grade} total={member.score.total} />
                </div>
            </div>
        </Link>
    )
}
