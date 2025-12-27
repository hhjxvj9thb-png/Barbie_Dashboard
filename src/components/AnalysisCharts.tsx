"use client";

import { useState, useEffect } from "react";
import { ClanMember, Player } from "@/types/clash-royale";
import { getBatchPlayerDetails } from "@/app/actions";
import { cn } from "@/lib/utils";
import { Trophy, Swords, Loader2 } from "lucide-react";

interface AnalysisChartsProps {
    initialMembers: ClanMember[];
}

type ChartType = "ARENA" | "LEAGUE";

const LEAGUE_CONFIG: Record<number, { name: string; icon: string }> = {
    7: { name: "Champion Suprême", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league10-fs8.png?2" },
    6: { name: "Champion Royal", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league9-fs8.png?2" },
    5: { name: "Grand Champion", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league8-fs8.png?2" },
    4: { name: "Champion", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league7-fs8.png?2" },
    3: { name: "Maître III", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league6-fs8.png?2" },
    2: { name: "Maître II", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league5-fs8.png?2" },
    1: { name: "Maître I", icon: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league4-fs8.png?2" },
};

export default function AnalysisCharts({ initialMembers }: AnalysisChartsProps) {
    const [activeTab, setActiveTab] = useState<ChartType>("LEAGUE");
    const [leagueData, setLeagueData] = useState<Record<number, number> | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Initial Arena Data Calculation
    const getArenaData = () => {
        const counts: Record<string, number> = {};
        initialMembers.forEach(m => {
            const arena = m.arena.name;
            counts[arena] = (counts[arena] || 0) + 1;
        });

        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 10)
            .map(([name, count]) => ({
                name,
                count,
                icon: null,
                color: name.includes("Champion") || name.includes("Légendaire") || name.includes("Legendary") ? "bg-purple-500" :
                    name.includes("Arène") || name.includes("Arena") ? "bg-blue-400" :
                        "bg-pink-400"
            }));
    };

    // Auto-fetch data when tab is LEAGUE and no data present
    useEffect(() => {
        if (activeTab === "LEAGUE" && !leagueData && !isLoading) {
            const fetchData = async () => {
                setIsLoading(true);
                try {
                    const tags = initialMembers.map(m => m.tag);
                    const chunkSize = 10; // Fetch 10 players at a time to check rate limits
                    const counts: Record<number, number> = {};

                    // Process in chunks
                    let totalFound = 0;
                    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

                    for (let i = 0; i < tags.length; i += chunkSize) {
                        const chunk = tags.slice(i, i + chunkSize);
                        try {
                            const batchResults = await getBatchPlayerDetails(chunk);

                            Object.values(batchResults).forEach(p => {
                                if (!p || !p.currentPathOfLegendSeasonResult) return;

                                const leagueNum = p.currentPathOfLegendSeasonResult.leagueNumber;
                                totalFound++;

                                // Filter: Count all valid leagues from API (1+)
                                if (typeof leagueNum === 'number' && !isNaN(leagueNum) && leagueNum >= 1) {
                                    counts[leagueNum] = (counts[leagueNum] || 0) + 1;
                                }
                            });

                            // Small delay to be gentle with the API
                            await delay(200);

                        } catch (err) {
                            console.error(`Failed to fetch chunk ${i}`, err);
                        }
                    }

                    setLeagueData(counts);
                } catch (error) {
                    console.error("Failed to fetch league data", error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [activeTab, leagueData, isLoading, initialMembers]);

    const handleTabChange = (tab: ChartType) => {
        setActiveTab(tab);
    };

    const getLeagueData = () => {
        if (!leagueData) return [];

        // STRICT list of leagues to display (Desc order: Highest rank first)
        // Champion Suprême (7) to Maître I (1) per user mapping
        const targetLeagues = [7, 6, 5, 4, 3, 2, 1];

        return targetLeagues.map(num => {
            const count = leagueData[num] || 0;
            const config = LEAGUE_CONFIG[num];
            // Safety fallback if config missing
            if (!config) return null;

            return {
                name: config.name,
                count,
                icon: config.icon,
                color: "bg-gradient-to-r from-purple-500 to-indigo-500"
            };
        }).filter(item => item !== null) as { name: string, count: number, icon: string, color: string }[];
    };

    const chartData = activeTab === "ARENA" ? getArenaData() : getLeagueData();
    // Calculate total for percentages based on the visible dataset (or total fetched?)
    // If we want % relative to ALL ranked players, use total fetched with leagueNum >=4
    // currently totalCount logic below uses "Object.values" which is fine if leagueData only has 4-10.
    // But leagueData might have others if API returns weird stuff (though we filtered).
    // Let's use the sum of displayed counts for the chart's reference.
    const totalCount = activeTab === "ARENA"
        ? initialMembers.length
        : chartData.reduce((sum, item) => sum + item.count, 0);

    const maxCount = Math.max(...chartData.map(d => d.count), 1);

    return (
        <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-xl relative overflow-hidden transition-all duration-500">
            <div className="absolute top-0 right-0 w-64 h-64 bg-pink-300/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 relative z-10">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
                        {activeTab === "ARENA" ? <Trophy size={24} /> : <Swords size={24} />}
                    </div>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                        {activeTab === "ARENA" ? "Distribution des Arènes" : "Distribution par Ligue"}
                    </span>
                </h2>

                <div className="flex bg-white/50 backdrop-blur p-1 rounded-xl border border-white/50">
                    <button
                        onClick={() => handleTabChange("LEAGUE")}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                            activeTab === "LEAGUE"
                                ? "bg-white text-barbie-pink shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        Classé ⚔️
                    </button>
                    <button
                        onClick={() => handleTabChange("ARENA")}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                            activeTab === "ARENA"
                                ? "bg-white text-barbie-pink shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        Trophées 🏆
                    </button>
                </div>
            </div>

            <div className="space-y-5 relative z-10 min-h-[300px]">
                {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-barbie-pink" />
                    </div>
                ) : chartData.length > 0 ? (
                    chartData.map((data, index) => {
                        const percentage = totalCount > 0 ? Math.round((data.count / totalCount) * 100) : 0;
                        // Don't show empty rows? Or show them with 0?
                        // User said "mets ces ligue" (put these leagues). Showing them all gives a nice ladder view.
                        // Let's Keep them even if count is 0 for the "Ladder" effect.
                        return (
                            <div key={data.name} className="group">
                                <div className="flex justify-between text-sm font-bold mb-2">
                                    <span className="text-gray-700 flex items-center gap-2">
                                        {/* Rank Badge */}
                                        <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] text-gray-500 font-mono">
                                            {index + 1}
                                        </span>

                                        {/* Icon Logic */}
                                        {data.icon && (
                                            /* eslint-disable-next-line @next/next/no-img-element */
                                            <img
                                                src={data.icon}
                                                alt={data.name}
                                                className="w-6 h-6 object-contain drop-shadow-sm"
                                            />
                                        )}

                                        {data.name}
                                    </span>
                                    <span className="text-barbie-pink font-bold flex items-center gap-2">
                                        {data.count}
                                        <span className="text-gray-400 text-xs font-normal">({percentage}%)</span>
                                    </span>
                                </div>
                                <div className="h-4 bg-gray-100/50 rounded-full overflow-hidden border border-white/50 shadow-inner">
                                    <div
                                        className={cn(
                                            "h-full rounded-full transition-all duration-1000 ease-out group-hover:brightness-110",
                                            data.color.includes("gradient") ? data.color : data.color.replace("bg-", "bg-gradient-to-r from-").replace("500", "500 to-pink-500").replace("400", "400 to-pink-400")
                                        )}
                                        style={{ width: `${(data.count / maxCount) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )
                    })
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 text-sm italic flex-col gap-2">
                        <Swords size={32} className="opacity-20" />
                        Aucune donnée disponible pour ce mode.
                    </div>
                )}
            </div>
        </div>
    );
}
