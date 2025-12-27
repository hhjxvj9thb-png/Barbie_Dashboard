import { fetchClans } from "@/lib/api";
import { CONFIG } from "@/lib/config";
import { ArrowLeft, Users, Trophy, Swords, Crown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import AnalysisCharts from "@/components/AnalysisCharts";

export default async function AnalysisPage() {
    // 1. Fetch all clans in parallel
    // We filter out placeholders if any
    const validTags = CONFIG.CLAN_TAGS.filter(t => !t.startsWith("#PENDING"));
    const clans = await fetchClans(validTags);

    // 2. Aggregate Data Calculation
    const totalMembers = clans.reduce((sum, clan) => sum + clan.members, 0);
    const totalTrophies = clans.reduce((sum, clan) => sum + clan.clanScore, 0);
    const avgWarTrophies = Math.round(clans.reduce((sum, clan) => sum + clan.clanWarTrophies, 0) / clans.length);

    // Flatten all members for global analysis
    const allMembers = clans.flatMap(c => c.memberList);

    // League Stats
    const ultimateChampions = allMembers.filter(m => m.arena.id === 54000067 || m.trophies >= 9000).length;

    // League Stats Calculation for Chart
    const arenaCounts: Record<string, number> = {};
    allMembers.forEach(m => {
        const arena = m.arena.name;
        arenaCounts[arena] = (arenaCounts[arena] || 0) + 1;
    });

    // Get top arenas by population
    const sortedArenas = Object.entries(arenaCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10);

    const chartData = sortedArenas.map(([name, count]) => ({
        name,
        count,
        color: name.includes("Champion") || name.includes("Légendaire") || name.includes("Legendary") ? "bg-purple-500" :
            name.includes("Arène") || name.includes("Arena") ? "bg-blue-400" :
                "bg-pink-400"
    }));

    const maxCount = Math.max(...chartData.map(d => d.count), 1);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-barbie-pink transition-colors mb-2">
                        <ArrowLeft size={20} /> Retour
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-800">Barbie Analytics 📊</h1>
                    <p className="text-gray-500">Vue d'ensemble de la famille Barbie World</p>
                </div>
            </div>

            {/* Aggregate Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Membres Totaux"
                    value={`${totalMembers}`}
                    sub="/ 150 (approx)"
                    icon={<Users className="text-pink-500" />}
                />
                <StatCard
                    label="Score Famille"
                    value={totalTrophies.toLocaleString()}
                    sub="Trophées Cumulés"
                    icon={<Trophy className="text-yellow-500" />}
                />
                <StatCard
                    label="Guerre Moyenne"
                    value={avgWarTrophies.toLocaleString()}
                    sub="Trophées de Clan"
                    icon={<Swords className="text-purple-500" />}
                />
                <StatCard
                    label="Champions Ultimes"
                    value={ultimateChampions.toLocaleString()}
                    sub="Joueurs d'élite"
                    icon={<Crown className="text-barbie-pink" />}
                />
            </div>

            {/* Clans Comparison Grid */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <TrendingUp className="text-barbie-pink" /> Comparatif des Clans
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {clans.map(clan => (
                        <div key={clan.tag} className="bg-white/80 backdrop-blur rounded-2xl p-6 border border-white shadow-lg hover:shadow-xl transition-all relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <img src={clan.badgeUrls?.medium || "https://cdn.royaleapi.com/static/img/badge/gold-1/Clover_01.png"} alt="Badge" className="w-24 h-24" />
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-lg font-bold text-gray-800 mb-1">{clan.name.replace("BarbieWorld", "Barbie World")}</h3>
                                <p className="text-xs text-gray-500 font-mono mb-4">{clan.tag}</p>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 flex items-center gap-1"><Trophy size={14} /> Score</span>
                                        <span className="font-bold text-barbie-pink">{clan.clanScore.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 flex items-center gap-1"><Swords size={14} /> Guerre</span>
                                        <span className="font-bold text-purple-600">{clan.clanWarTrophies.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 flex items-center gap-1"><Users size={14} /> Membres</span>
                                        <span className="font-bold text-gray-700">{clan.members}/50</span>
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                                    <Link href={`/clans/${encodeURIComponent(clan.tag.replace("#", ""))}`} className="text-sm font-bold text-pink-500 hover:underline">
                                        Voir détails
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Charts & Top Players Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
                {/* Arena Distribution Chart (Client Component) */}
                <AnalysisCharts initialMembers={allMembers} />

                {/* Top 5 Global */}
                <div className="bg-gradient-to-b from-white/80 to-pink-50/50 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-xl flex flex-col">
                    <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                        <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
                            <Crown size={24} />
                        </div>
                        <span className="text-gray-800">Elite 5</span>
                    </h2>

                    <div className="space-y-4 flex-1">
                        {allMembers
                            .sort((a, b) => b.trophies - a.trophies)
                            .slice(0, 5)
                            .map((player, i) => (
                                <Link href={`/players/${player.tag.replace("#", "")}`} key={player.tag} className="block group">
                                    <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/60 hover:bg-white border border-white/50 hover:border-pink-200 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300">
                                        <div className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-sm border border-white",
                                            i === 0 ? "bg-gradient-to-br from-yellow-300 to-yellow-500 text-white ring-2 ring-yellow-200" :
                                                i === 1 ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white" :
                                                    i === 2 ? "bg-gradient-to-br from-orange-300 to-orange-400 text-white" :
                                                        "bg-indigo-50 text-indigo-400"
                                        )}>
                                            {i + 1}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-gray-800 truncate group-hover:text-pink-600 transition-colors">{player.name}</p>
                                            <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400 truncate">{player.arena.name}</p>
                                        </div>

                                        <div className="text-right">
                                            <div className="inline-flex items-center gap-1 bg-pink-50 px-2 py-1 rounded-lg">
                                                <Trophy size={12} className="text-barbie-pink" />
                                                <span className="font-bold text-barbie-pink text-sm">{player.trophies.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        }
                    </div>

                    <div className="mt-8 pt-6 border-t border-pink-100 text-center">
                        <p className="text-xs text-gray-400 italic">Mise à jour en temps réel</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, sub, icon }: { label: string, value: string, sub: string, icon: React.ReactNode }) {
    return (
        <div className="bg-white/80 backdrop-blur p-6 rounded-2xl border border-white shadow-sm hover:-translate-y-1 transition-transform">
            <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-gray-500">{label}</span>
                {icon}
            </div>
            <div className="text-3xl font-bold text-gray-800">{value}</div>
            <div className="text-xs text-pink-400 mt-1">{sub}</div>
        </div>
    )
}
