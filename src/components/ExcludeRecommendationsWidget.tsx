"use client";

import { ClanMember, Player } from "@/types/clash-royale";
import { useMemo, useState, useEffect } from "react";
import { calculatePlayerScore, calculateClanAverages } from "@/lib/scoring";
import { getBatchPlayerDetails } from "@/app/actions";
import { AlertTriangle, UserMinus, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

// Custom helper because API returns specialized format "20241227T130000.000Z"
function parseRoyaleDate(dateStr: string): Date {
    const year = parseInt(dateStr.substring(0, 4));
    const month = parseInt(dateStr.substring(4, 6)) - 1;
    const day = parseInt(dateStr.substring(6, 8));
    const hour = parseInt(dateStr.substring(9, 11));
    const minute = parseInt(dateStr.substring(11, 13));
    const second = parseInt(dateStr.substring(13, 15));
    return new Date(Date.UTC(year, month, day, hour, minute, second));
}

// Optimization: Only fetch full details for players who are potentially "at risk"
// trying to score "S" or high "A" players is wasteful here, we care about "C", "D" and Inactive.
function isRiskCandidate(member: ClanMember): boolean {
    // 1. Inactivity Risk
    if (member.lastSeen) {
        const date = parseRoyaleDate(member.lastSeen);
        const hoursInactive = (Date.now() - date.getTime()) / (1000 * 60 * 60);
        if (hoursInactive > 48) return true; // > 2 days
    }
    // 2. Donation Risk (Low)
    // We don't know the exact average here easily without calc, but < 50 is generally low for active clans
    if (member.donations < 50) return true;

    // 3. Trophy Risk (Low) - Arbitrary, maybe < 5000? 
    // Let's rely on donations and activity mostly for the "Fetch" trigger to save calls.
    return false;
}

export default function ExcludeRecommendationsWidget({ members, compact = false }: { members: (ClanMember & { clanName?: string })[], compact?: boolean }) {
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});

    // Fetch details for scoring (needed for League/Skill score accuracy)
    useEffect(() => {
        // Fetch ALL members details? Or just those who might be kicked (low trophies/low donations)?
        // Filter to only fetch details for "risk" candidates to save API calls
        const riskMembers = members.filter(isRiskCandidate);
        const tags = riskMembers.map(m => m.tag);
        const missing = tags.filter(t => !detailsMap[t]);

        if (missing.length > 0) {
            getBatchPlayerDetails(missing).then(res => {
                setDetailsMap(prev => {
                    const next = { ...prev };
                    Object.entries(res).forEach(([tag, data]) => {
                        if (data) next[tag] = data; // Only add if data exists (not null)
                    });
                    return next;
                });
            });
        }
    }, [members, detailsMap]);

    const kickCandidates = useMemo(() => {
        const avg = calculateClanAverages(members);

        return members.map(m => {
            // Only calc full score if we have details OR if it's a simple case (inactive)
            // If we don't have details, the score might be inaccurate (League bonus missing).
            // But if they weren't "risk candidates", they probably have high activity/donations anyway.
            // We can try to calculate score even without details (fallback logic in scoring.ts handles undefined details).
            const score = calculatePlayerScore(m, avg.avgDonations, avg.avgTrophies, detailsMap[m.tag]);

            // Check Inactivity
            let hoursInactive = 0;
            if (m.lastSeen) {
                const seenDate = parseRoyaleDate(m.lastSeen);
                hoursInactive = (Date.now() - seenDate.getTime()) / (1000 * 60 * 60);
            }

            const isInactive = hoursInactive > 72;
            const isLowScore = score.grade === "C" || score.grade === "D";

            // Urgency Level
            let urgency = 0;
            if (isInactive && isLowScore) urgency = 3; // Critical
            else if (isInactive) urgency = 2;          // High (Inactive)
            else if (score.grade === "D") urgency = 1; // Medium (Very bad score)

            return {
                ...m,
                score,
                hoursInactive,
                urgency
            };
        })
            .filter(c => c.urgency > 0)
            .sort((a, b) => b.urgency - a.urgency || b.hoursInactive - a.hoursInactive);
    }, [members, detailsMap]);

    if (kickCandidates.length === 0) return null;

    if (compact) {
        return (
            <div className="mt-1 bg-red-50/80 rounded-xl p-3 border border-red-100/50">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-bold text-red-600 uppercase tracking-wider flex items-center gap-1">
                        <UserMinus size={12} /> Exclusions ({kickCandidates.length})
                    </p>
                </div>
                <div className="space-y-2">
                    {kickCandidates.slice(0, 3).map(candidate => (
                        <div key={candidate.tag} className="flex items-center justify-between bg-white/60 p-1.5 rounded-lg border border-red-100/30">
                            <div className="flex items-center gap-2 overflow-hidden">
                                <Link href={`/players/${candidate.tag.replace("#", "")}`} className="text-xs font-bold text-gray-800 truncate hover:text-red-600 transition-colors max-w-[80px]">
                                    {candidate.name}
                                </Link>
                                {candidate.hoursInactive > 72 && (
                                    <span className="text-[9px] text-red-500 bg-red-100/50 px-1 rounded flex items-center gap-0.5 whitespace-nowrap">
                                        <Clock size={8} /> {Math.floor(candidate.hoursInactive / 24)}j
                                    </span>
                                )}
                            </div>
                            <div className={cn(
                                "w-1.5 h-1.5 rounded-full shrink-0",
                                candidate.urgency === 3 ? "bg-red-500 animate-pulse" :
                                    candidate.urgency === 2 ? "bg-orange-400" : "bg-yellow-400"
                            )} />
                        </div>
                    ))}
                    {kickCandidates.length > 3 && (
                        <p className="text-[9px] text-center text-red-400 font-medium cursor-pointer hover:text-red-500">
                            + {kickCandidates.length - 3} autres
                        </p>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="bg-red-50/50 backdrop-blur-xl rounded-3xl p-6 border border-red-100 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                    <UserMinus size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Recommandations d&apos;Exclusion</h3>
                    <p className="text-red-500 text-sm font-medium">Basé sur l&apos;inactivité (+72h) et la satisfaction</p>
                </div>
            </div>

            <div className="space-y-3">
                {kickCandidates.slice(0, 5).map(candidate => (
                    <div key={candidate.tag} className="bg-white p-4 rounded-xl shadow-sm border border-red-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm",
                                candidate.urgency === 3 ? "bg-red-600 text-white animate-pulse" :
                                    candidate.urgency === 2 ? "bg-orange-500 text-white" :
                                        "bg-yellow-500 text-white"
                            )}>
                                {candidate.urgency === 3 ? "!!!" : "!"}
                            </div>
                            <div>
                                <Link href={`/players/${candidate.tag.replace("#", "")}`} className="font-bold text-gray-800 hover:underline">
                                    {candidate.name}
                                </Link>
                                <div className="flex flex-col">
                                    {candidate.clanName && (
                                        <span className="text-[10px] uppercase font-bold text-gray-400">{candidate.clanName}</span>
                                    )}
                                    <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                                        {candidate.hoursInactive > 72 && (
                                            <span className="text-red-500 flex items-center gap-1">
                                                <Clock size={10} /> {Math.floor(candidate.hoursInactive / 24)}j
                                            </span>
                                        )}
                                        <span className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">
                                            Note: {candidate.score.grade} ({candidate.score.total})
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="text-right">
                            <button className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg border border-red-200 transition-colors font-medium">
                                Voir
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {kickCandidates.length > 5 && (
                <div className="mt-4 text-center text-xs text-red-400 font-medium">
                    + {kickCandidates.length - 5} autres candidats
                </div>
            )}
        </div>
    );
}
