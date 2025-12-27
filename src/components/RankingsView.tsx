"use client";

import { useEffect, useState } from "react";
import { ClanMember, Player } from "@/types/clash-royale";
import { getBatchPlayerDetails } from "@/app/actions";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Crown, Trophy, Swords } from "lucide-react";

type RankingType = "TROPHIES" | "ELO";

function RankingItem({
    player,
    index,
    details,
    type,
}: {
    player: ClanMember;
    index: number;
    details?: Player | null;
    type: RankingType;
}) {
    const isElo = type === "ELO";
    const displayValue = isElo
        ? details?.currentPathOfLegendSeasonResult?.trophies || 0
        : player.trophies;

    // Format Pol Rank if available (or use just index)
    // Logic: If ELO view, we care about the global rank if available, otherwise just use our list index

    return (
        <Link href={`/players/${player.tag.replace("#", "")}`}>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-white hover:bg-pink-50 transition-all shadow-sm border border-gray-100 hover:border-pink-200 cursor-pointer group">
                <div
                    className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shrink-0",
                        index === 0
                            ? "bg-yellow-100 text-yellow-600 ring-4 ring-yellow-50"
                            : index === 1
                                ? "bg-slate-100 text-slate-600 ring-4 ring-slate-50"
                                : index === 2
                                    ? "bg-orange-100 text-orange-600 ring-4 ring-orange-50"
                                    : "bg-pink-50 text-pink-400"
                    )}
                >
                    {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-800 truncate text-lg group-hover:text-barbie-pink transition-colors">
                            {player.name}
                        </p>
                        {index < 3 && (
                            <Crown
                                size={16}
                                className={cn(
                                    index === 0
                                        ? "text-yellow-500"
                                        : index === 1
                                            ? "text-slate-500"
                                            : "text-orange-500"
                                )}
                                fill-current
                            />
                        )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="capitalize">{player.role.toLowerCase()}</span>
                        <span>•</span>
                        <span className="font-mono text-xs opacity-70">{player.tag}</span>
                        {isElo && details?.currentPathOfLegendSeasonResult && (
                            <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                                Ligue {details.currentPathOfLegendSeasonResult.leagueNumber}
                            </span>
                        )}
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-2xl text-barbie-pink flex items-center justify-end gap-1">
                        {displayValue.toLocaleString()}{" "}
                        {isElo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src="https://cdn.royaleapi.com/static/img/ui/64x64/cw-trophy.png"
                                alt="Elo"
                                className="w-5 h-5 object-contain"
                            />
                        ) : (
                            <Trophy size={16} className="text-barbie-pink/50" />
                        )}
                    </p>
                    <p className="text-[10px] text-gray-400 uppercase font-medium">
                        {isElo ? "Score Elo" : "Trophées"}
                    </p>
                </div>
            </div>
        </Link>
    );
}

export default function RankingsView({
    initialMembers,
}: {
    initialMembers: ClanMember[];
}) {
    const [activeTab, setActiveTab] = useState<RankingType>("ELO");
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
    const [isLoadingElo, setIsLoadingElo] = useState(false);
    const [fetchedAll, setFetchedAll] = useState(false);

    // Sorting Trophies (Default)
    const trophiesSorted = [...initialMembers].sort(
        (a, b) => b.trophies - a.trophies
    );

    // Fetch Logic for ELO
    useEffect(() => {
        if (activeTab === "ELO" && !fetchedAll && !isLoadingElo) {
            const fetchEloData = async () => {
                setIsLoadingElo(true);
                // Only fetch players we don't know much about, but we need details for ALL to sort by Elo properly
                // Check which ones are missing
                const missingTags = initialMembers
                    .map(m => m.tag)
                    .filter(tag => !detailsMap[tag]);

                if (missingTags.length === 0) {
                    setFetchedAll(true);
                    setIsLoadingElo(false);
                    return;
                }

                const chunkSize = 20;
                for (let i = 0; i < missingTags.length; i += chunkSize) {
                    const chunk = missingTags.slice(i, i + chunkSize);
                    try {
                        const results = await getBatchPlayerDetails(chunk);
                        setDetailsMap((prev) => {
                            const next = { ...prev };
                            Object.entries(results).forEach(([tag, data]) => {
                                if (data) next[tag] = data;
                            });
                            return next;
                        });
                    } catch (e) {
                        console.error("Error fetching batch", e);
                    }
                }
                setFetchedAll(true);
                setIsLoadingElo(false);
            };

            fetchEloData();
        }
    }, [activeTab, initialMembers, fetchedAll, isLoadingElo, detailsMap]);

    // Filtering and Sorting for ELO
    const eloPlayers = initialMembers
        .filter((m) => {
            const details = detailsMap[m.tag];
            // Show only players with valid PoL result and trophies > 0
            if (!details?.currentPathOfLegendSeasonResult) return false;
            return details.currentPathOfLegendSeasonResult.trophies > 0;
        })
        .sort((a, b) => { // Sort descending by trophies
            const eloA =
                detailsMap[a.tag]?.currentPathOfLegendSeasonResult?.trophies || 0;
            const eloB =
                detailsMap[b.tag]?.currentPathOfLegendSeasonResult?.trophies || 0;
            return eloB - eloA;
        });

    const displayList = activeTab === "TROPHIES" ? trophiesSorted : eloPlayers;

    return (
        <div className="space-y-6">
            {/* Tabs */}
            <div className="flex p-1 bg-white/50 backdrop-blur rounded-xl border border-white gap-1 w-fit">
                <button
                    onClick={() => setActiveTab("ELO")}
                    className={cn(
                        "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                        activeTab === "ELO"
                            ? "bg-white text-purple-600 shadow-sm ring-1 ring-purple-100"
                            : "text-gray-400 hover:text-gray-600 hover:bg-white/50"
                    )}
                >
                    <Swords size={16} /> Classement Elo
                </button>
                <button
                    onClick={() => setActiveTab("TROPHIES")}
                    className={cn(
                        "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                        activeTab === "TROPHIES"
                            ? "bg-white text-barbie-pink shadow-sm ring-1 ring-pink-100"
                            : "text-gray-400 hover:text-gray-600 hover:bg-white/50"
                    )}
                >
                    <Trophy size={16} /> Classement Trophées
                </button>
            </div>

            {/* Loading State for Elo */}
            {activeTab === "ELO" && isLoadingElo && !fetchedAll && (
                <div className="bg-blue-50 text-blue-600 p-4 rounded-xl flex items-center gap-3 animate-pulse">
                    <Swords className="animate-spin" /> Chargement des scores Elo des joueurs...
                </div>
            )}

            <div className="space-y-3 bg-white/50 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-xl min-h-[500px]">
                {displayList.map((player, index) => (
                    <RankingItem
                        key={player.tag}
                        player={player}
                        index={index}
                        details={detailsMap[player.tag]}
                        type={activeTab}
                    />
                ))}

                {displayList.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                        {activeTab === "ELO"
                            ? (isLoadingElo ? "Chargement..." : "Aucun joueur Champion Suprême trouvé.")
                            : "Impossible de charger le classement."
                        }
                    </div>
                )}
            </div>
        </div>
    );
}
