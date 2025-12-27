"use client";

import { useEffect, useState, useMemo } from "react";
import { ClanMember, Player } from "@/types/clash-royale";
import { getBatchPlayerDetails } from "@/app/actions";
import { Trophy, Swords, Zap, Crown, Flame, Award, Loader2, Medal, Clock, Star } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function HallOfFameClient({ members }: { members: ClanMember[] }) {
    const [details, setDetails] = useState<Player[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const tags = members.map(m => m.tag);
            try {
                const res = await getBatchPlayerDetails(tags);
                const validPlayers = Object.values(res).filter((p): p is Player => !!p);
                setDetails(validPlayers);
            } catch (e) {
                console.error("Hall of Fame fetch error", e);
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, [members]);

    const { podiums, founders } = useMemo(() => {
        if (details.length === 0) return { podiums: null, founders: null };

        // Helper for Podiums
        const getTop3 = (selector: (p: Player) => number) => {
            return [...details]
                .sort((a, b) => selector(b) - selector(a))
                .slice(0, 3)
                .map(p => ({ player: p, value: selector(p) }));
        };

        const getTop3Ranked = () => {
            return [...details]
                .sort((a, b) => {
                    const leagueA = a.bestPathOfLegendSeasonResult?.leagueNumber || 0;
                    const leagueB = b.bestPathOfLegendSeasonResult?.leagueNumber || 0;
                    if (leagueA !== leagueB) return leagueB - leagueA;

                    const trophiesA = a.bestPathOfLegendSeasonResult?.trophies || 0;
                    const trophiesB = b.bestPathOfLegendSeasonResult?.trophies || 0;
                    return trophiesB - trophiesA;
                })
                .slice(0, 3)
                .map(p => ({
                    player: p,
                    value: p.bestPathOfLegendSeasonResult?.trophies || 0,
                    extra: `Ligue ${p.bestPathOfLegendSeasonResult?.leagueNumber}`
                }));
        };

        // Helper for Founders
        // Names: LaQuiche, OPQ, Larbracha (case insensitive matching)
        const founderNames = ['laquiche', 'opq', 'larbracha'];
        const foundFounders = details.filter(p => founderNames.includes(p.name.toLowerCase()));

        // Sort founders to match the specific order if needed, or loosely
        // We can map strictly to ensure they appear even if not found (though minimal display then)
        // But better to only show found ones.
        // Let's sort them specifically: LaQuiche (Center/First usually), OPQ, Larbracha
        const sortedFounders = [
            foundFounders.find(p => p.name.toLowerCase() === 'opq'),
            foundFounders.find(p => p.name.toLowerCase() === 'laquiche'),
            foundFounders.find(p => p.name.toLowerCase() === 'larbracha')
        ].filter(Boolean) as Player[];


        const podList = [
            {
                title: "Légende Ultime",
                subtitle: "Record en Classé (Path of Legends)",
                icon: <Medal className="w-6 h-6 text-emerald-500" />,
                top3: getTop3Ranked(),
                color: "emerald"
            },
            {
                title: "Record Trophies",
                subtitle: "Meilleur score Ladder à vie",
                icon: <Trophy className="w-6 h-6 text-yellow-500" />,
                top3: getTop3(p => p.bestTrophies || 0),
                color: "yellow"
            },
            {
                title: "Grand Conquérant",
                subtitle: "Victoires totales en carrière",
                icon: <Swords className="w-6 h-6 text-blue-500" />,
                top3: getTop3(p => p.wins || 0),
                color: "blue"
            },
            {
                title: "Donateur Légendaire",
                subtitle: "Dons cumulés à vie",
                icon: <Zap className="w-6 h-6 text-orange-500" />,
                top3: getTop3(p => p.totalDonations || 0),
                color: "orange"
            },
            {
                title: "Maître des Défis",
                subtitle: "Victoires max en défi",
                icon: <Crown className="w-6 h-6 text-purple-500" />,
                top3: getTop3(p => p.challengeMaxWins || 0),
                color: "purple"
            },
            {
                title: "Destructeur",
                subtitle: "Victoires 3 Couronnes",
                icon: <Flame className="w-6 h-6 text-pink-500" />,
                top3: getTop3(p => p.threeCrownWins || 0),
                color: "pink"
            }
        ];

        return { podiums: podList, founders: sortedFounders };
    }, [details]);

    return (
        <div className="space-y-12 pb-20">
            <header className="py-16 text-center relative overflow-hidden bg-gradient-to-b from-white to-amber-50/50 rounded-3xl border border-amber-100/50 shadow-sm mb-12">
                {/* Background decoration */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl -z-10" />

                <div className="inline-flex items-center gap-3 mb-4 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 shadow-sm border border-yellow-200 animate-in slide-in-from-bottom-2">
                    <Clock className="w-4 h-4 text-yellow-700" />
                    <span className="text-xs font-bold text-yellow-700 uppercase tracking-widest">Since 2020</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-700 mb-6 tracking-tighter drop-shadow-sm">
                    Hall of <span className="text-yellow-500">Fame</span>
                </h1>

                <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
                    Ici reposent les records absolus du clan. <br />
                    <span className="text-yellow-600/80 font-medium">L'histoire s'écrit chaque jour.</span>
                </p>
            </header>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 text-gray-400">
                    <Loader2 className="w-10 h-10 animate-spin mb-4 text-barbie-pink" />
                    <p>Recherche des champions...</p>
                </div>
            ) : podiums ? (
                <div className="flex flex-col gap-12 max-w-4xl mx-auto">

                    {/* Standard Podiums */}

                    {/* Standard Podiums */}
                    {podiums.map((podium, idx) => (
                        <div key={idx} className="bg-white/60 backdrop-blur rounded-3xl p-6 border border-white shadow-xl flex flex-col items-center">
                            <div className="flex items-center gap-3 mb-8 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                                {podium.icon}
                                <div className="text-center">
                                    <h2 className="font-bold text-gray-800 uppercase text-sm tracking-wide">{podium.title}</h2>
                                </div>
                            </div>

                            <div className="flex items-end justify-center gap-4 w-full max-w-md pb-4">
                                {/* 2nd Place */}
                                {podium.top3[1] && <PodiumStep data={podium.top3[1]} rank={2} color={podium.color} />}

                                {/* 1st Place */}
                                {podium.top3[0] && <PodiumStep data={podium.top3[0]} rank={1} color={podium.color} />}

                                {/* 3rd Place */}
                                {podium.top3[2] && <PodiumStep data={podium.top3[2]} rank={3} color={podium.color} />}
                            </div>
                        </div>
                    ))}
                </div>
            ) : null}
        </div>
    )
}

function getColor(idx: number) {
    const colors = ["yellow", "blue", "orange", "purple", "pink"];
    return colors[idx % colors.length];
}

function PodiumStep({ data, rank, color }: { data: { player: Player, value: number, extra?: string }, rank: number, color: string }) {
    const isFirst = rank === 1;
    const isSecond = rank === 2;

    // Style configurations based on rank
    const height = isFirst ? "h-32" : isSecond ? "h-24" : "h-16"; // height of the "block"

    // Gradients matching the color prop
    const bgStyles: Record<string, string> = {
        yellow: isFirst ? "bg-gradient-to-t from-yellow-400 to-yellow-300" : "bg-yellow-200",
        blue: isFirst ? "bg-gradient-to-t from-blue-500 to-blue-400" : "bg-blue-200",
        orange: isFirst ? "bg-gradient-to-t from-orange-500 to-orange-400" : "bg-orange-200",
        purple: isFirst ? "bg-gradient-to-t from-purple-500 to-purple-400" : "bg-purple-200",
        pink: isFirst ? "bg-gradient-to-t from-pink-500 to-pink-400" : "bg-pink-200",
        emerald: isFirst ? "bg-gradient-to-t from-emerald-500 to-emerald-400" : "bg-emerald-200",
    };

    const textColors: Record<string, string> = {
        yellow: "text-yellow-600",
        blue: "text-blue-600",
        orange: "text-orange-600",
        purple: "text-purple-600",
        pink: "text-pink-600",
        emerald: "text-emerald-600",
    };

    return (
        <div className={cn("flex flex-col items-center group w-1/3 text-center", isFirst ? "-mt-4" : "")}>
            {/* Crown for #1 */}
            {isFirst && (
                <div className="mb-2 text-4xl animate-bounce drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">
                    👑
                </div>
            )}

            {/* Name & Value */}
            <div className="text-center mb-2 px-1 z-10 transition-transform hover:scale-110 duration-200 w-full flex flex-col items-center">
                <Link href={`/players/${data.player.tag.replace("#", "")}`} className="block font-bold text-gray-800 text-xs md:text-sm truncate w-full max-w-[100px] hover:text-barbie-pink transition-colors">
                    {data.player.name}
                </Link>
                <div className={cn("font-black", isFirst ? "text-lg" : "text-sm", textColors[color])}>
                    {data.value.toLocaleString()}
                </div>
                {data.extra && (
                    <div className="text-[10px] uppercase font-bold text-gray-400 -mt-0.5 whitespace-nowrap">{data.extra}</div>
                )}
            </div>

            {/* Podium Block */}
            <div className={cn(
                "w-full rounded-t-xl flex items-start justify-center pt-2 font-bold text-black/20 text-4xl shadow-inner",
                height,
                bgStyles[color] || "bg-gray-200"
            )}>
                {rank}
            </div>
        </div>
    )
}
