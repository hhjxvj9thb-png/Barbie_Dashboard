"use client";

import { useEffect, useState } from "react";
import { ClanMember, Player } from "@/types/clash-royale";
import { getBatchPlayerDetails } from "@/app/actions";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Crown, Trophy, Swords } from "lucide-react";

type RankingType = "TROPHIES" | "ELO";

export default function TopBarbiesList({ players }: { players: ClanMember[] }) {
  const [activeTab, setActiveTab] = useState<RankingType>("ELO");
  const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
  const [isLoadingElo, setIsLoadingElo] = useState(false);
  const [hasFetchedElo, setHasFetchedElo] = useState(false);

  // Fetch Logic for ELO (Optimized for Widget: Only check top 50 trophy players + current top list)
  useEffect(() => {
    if (activeTab === "ELO" && !hasFetchedElo && !isLoadingElo) {
      const fetchEloData = async () => {
        setIsLoadingElo(true);
        // Optimization: For the widget, we assume top Elo players are likely within the top 50 trophy players.
        // Fetching 200 players on dashboard load might be too heavy.
        // We take the top 50 from the passed 'players' list (which is already sorted by trophies).
        const candidates = players.slice(0, 50).map((m) => m.tag);

        // Filter out already fetched
        const missingTags = candidates.filter((tag) => !detailsMap[tag]);

        if (missingTags.length > 0) {
          try {
            // Fetch in one batch since it's max 50
            const results = await getBatchPlayerDetails(missingTags);
            setDetailsMap((prev) => {
              const next = { ...prev };
              Object.entries(results).forEach(([tag, data]) => {
                if (data) next[tag] = data;
              });
              return next;
            });
          } catch (e) {
            console.error("Error fetching widget batch", e);
          }
        }
        setHasFetchedElo(true);
        setIsLoadingElo(false);
      };
      fetchEloData();
    }
  }, [activeTab, players, hasFetchedElo, isLoadingElo, detailsMap]);

  // Derived Lists
  const trophiesTop5 = players.slice(0, 5);

  const eloTop5 = players
    .filter((m) => {
      // Must be checked (part of our top 50 candidates) and have details
      const details = detailsMap[m.tag];
      if (!details?.currentPathOfLegendSeasonResult) return false;
      return details.currentPathOfLegendSeasonResult.trophies > 0;
    })
    .sort((a, b) => {
      const eloA = detailsMap[a.tag]?.currentPathOfLegendSeasonResult?.trophies || 0;
      const eloB = detailsMap[b.tag]?.currentPathOfLegendSeasonResult?.trophies || 0;
      return eloB - eloA;
    })
    .slice(0, 5);

  const displayedPlayers = activeTab === "TROPHIES" ? trophiesTop5 : eloTop5;

  const top3 = displayedPlayers.slice(0, 3);
  const rest = displayedPlayers.slice(3);

  return (
    <div className="bg-white/60 backdrop-blur rounded-2xl p-6 border border-white shadow-xl relative overflow-hidden transition-all duration-500 h-full flex flex-col">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Crown size={120} />
      </div>

      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-6 sticky top-0 bg-white/0 backdrop-blur-sm py-2 z-20">
          <h3 className="text-xl font-bold text-barbie-dark">
            Top Barbies 👑
          </h3>
          <div className="flex bg-white/50 rounded-lg p-1 border border-white/50">
            <button
              onClick={() => setActiveTab("ELO")}
              className={cn(
                "p-1.5 rounded-md transition-all",
                activeTab === "ELO" ? "bg-white text-purple-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
              )}
              title="Elo (League)"
            >
              <Swords size={16} />
            </button>
            <button
              onClick={() => setActiveTab("TROPHIES")}
              className={cn(
                "p-1.5 rounded-md transition-all",
                activeTab === "TROPHIES" ? "bg-white text-barbie-pink shadow-sm" : "text-gray-400 hover:text-gray-600"
              )}
              title="Trophées"
            >
              <Trophy size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-4 flex-1">
          {activeTab === "ELO" && isLoadingElo && !hasFetchedElo && (
            <div className="text-center py-8 text-sm text-purple-600 animate-pulse flex flex-col items-center gap-2">
              <Swords className="animate-spin" />
              Chargement...
            </div>
          )}

          {(!isLoadingElo || hasFetchedElo || activeTab === "TROPHIES") && (
            <>
              {/* Podium View */}
              {top3.length > 0 && (
                <div className="flex items-end justify-center gap-4 mb-4 min-h-[160px]">
                  {/* 2nd Place */}
                  {top3[1] && (
                    <PodiumItem
                      player={top3[1]}
                      rank={2}
                      activeTab={activeTab}
                      details={detailsMap[top3[1].tag]}
                    />
                  )}

                  {/* 1st Place */}
                  {top3[0] && (
                    <PodiumItem
                      player={top3[0]}
                      rank={1}
                      activeTab={activeTab}
                      details={detailsMap[top3[0].tag]}
                    />
                  )}

                  {/* 3rd Place */}
                  {top3[2] && (
                    <PodiumItem
                      player={top3[2]}
                      rank={3}
                      activeTab={activeTab}
                      details={detailsMap[top3[2].tag]}
                    />
                  )}
                </div>
              )}

              {/* List for Rest */}
              <div className="space-y-2">
                {rest.map((player, i) => {
                  const index = i + 3;
                  const isElo = activeTab === "ELO";
                  const details = detailsMap[player.tag];
                  const displayValue = isElo
                    ? details?.currentPathOfLegendSeasonResult?.trophies || 0
                    : player.trophies;

                  return (
                    <Link
                      href={`/players/${player.tag.replace("#", "")}`}
                      key={player.tag}
                      className="block"
                    >
                      <div className="flex items-center gap-4 p-2.5 rounded-xl bg-white/50 hover:bg-white hover:scale-102 transition-all shadow-sm border border-transparent hover:border-pink-200 cursor-pointer">
                        <div className="w-6 h-6 rounded-full bg-pink-50 text-pink-400 flex items-center justify-center font-bold text-xs shrink-0">
                          {index + 1}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="flex items-center gap-1">
                            <p className="font-bold text-gray-800 truncate text-sm">
                              {player.name}
                            </p>
                            {isElo && details?.currentPathOfLegendSeasonResult && (
                              <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 rounded-full font-bold">
                                L{details.currentPathOfLegendSeasonResult.leagueNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-500 truncate">
                            {player.role.toLowerCase()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-barbie-pink text-sm flex items-center justify-end gap-1">
                            {displayValue.toLocaleString()}
                            {isElo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src="https://cdn.royaleapi.com/static/img/ui/64x64/cw-trophy.png"
                                alt="Elo"
                                className="w-3 h-3 object-contain"
                              />
                            ) : (
                              "🏆" // Emoji simple or icon
                            )}
                          </p>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </>
          )}

          {displayedPlayers.length === 0 && !isLoadingElo && (
            <p className="text-center text-gray-400 text-sm py-4">
              {activeTab === "ELO" ? "Aucun Champion Suprême" : "Aucun joueur trouvé"}
            </p>
          )}
        </div>
      </div>

      <Link
        href="/rankings"
        className="block text-center w-full mt-6 py-3 rounded-xl border border-pink-200 text-pink-500 font-semibold hover:bg-pink-50 hover:border-pink-300 transition-colors relative z-10"
      >
        Voir tout le classement
      </Link>
    </div>
  );
}

function PodiumItem({ player, rank, activeTab, details }: { player: ClanMember, rank: number, activeTab: RankingType, details?: Player }) {
  const isElo = activeTab === "ELO";
  const displayValue = isElo
    ? details?.currentPathOfLegendSeasonResult?.trophies || 0
    : player.trophies;

  const isFirst = rank === 1;
  const isSecond = rank === 2;
  const isThird = rank === 3;

  return (
    <Link href={`/players/${player.tag.replace("#", "")}`} className={cn(
      "flex flex-col items-center group relative transition-transform hover:-translate-y-1",
      isFirst ? "w-1/3 z-10" : "w-1/4"
    )}>
      {/* Crown for 1st */}
      {isFirst && <Crown className="text-yellow-400 mb-1 animate-bounce" size={24} fill="currentColor" />}

      {/* Avatar Circle */}
      <div className={cn(
        "rounded-full flex items-center justify-center font-bold text-white shadow-lg border-2 border-white mb-2 transition-all",
        isFirst ? "w-16 h-16 text-2xl bg-gradient-to-br from-yellow-300 to-yellow-500 ring-4 ring-yellow-100" :
          isSecond ? "w-12 h-12 text-xl bg-gradient-to-br from-slate-300 to-slate-400 ring-2 ring-slate-100" :
            "w-12 h-12 text-xl bg-gradient-to-br from-orange-300 to-orange-400 ring-2 ring-orange-100"
      )}>
        {rank}
      </div>

      {/* Step/Base (visual only, can be implicit or explicit, here we use spacing and hierarchy) */}

      <div className="text-center w-full bg-white/50 backdrop-blur-sm rounded-lg p-2 border border-white/50 shadow-sm group-hover:bg-white group-hover:scale-105 transition-all">
        <p className="font-bold text-gray-800 text-xs truncate w-full">
          {player.name}
        </p>
        {isElo && details?.currentPathOfLegendSeasonResult && (
          <span className="text-[9px] bg-purple-100 text-purple-700 px-1 rounded-full font-bold block w-fit mx-auto my-0.5">
            L{details.currentPathOfLegendSeasonResult.leagueNumber}
          </span>
        )}
        <p className="font-bold text-barbie-pink text-xs flex items-center justify-center gap-0.5">
          {displayValue.toLocaleString()}
          {isElo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="https://cdn.royaleapi.com/static/img/ui/64x64/cw-trophy.png"
              alt="Elo"
              className="w-2.5 h-2.5 object-contain"
            />
          ) : "🏆"}
        </p>
      </div>
    </Link>
  )
}
