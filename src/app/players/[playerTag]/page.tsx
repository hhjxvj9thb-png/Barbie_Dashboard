import { fetchPlayer, fetchClan } from "@/lib/api";
import { formatLastSeen, cn } from "@/lib/utils";
import { ArrowLeft, Trophy, Crown, Swords, Target, Zap, Clock, Award, TrendingUp, UserCheck, Shield } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Player, Clan, ClanMember } from "@/types/clash-royale";
import { calculateClanAverages, calculatePlayerScore } from "@/lib/scoring";

// Server Component
// Helper Component for consistent card styling
function UniformCard({ children, className, title, icon }: { children: React.ReactNode, className?: string, title?: string, icon?: React.ReactNode }) {
    return (
        <div className={cn("bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-xl relative overflow-hidden", className)}>
            {title && (
                <div className="flex items-center gap-3 mb-6 relative z-10">
                    {icon && (
                        <div className="p-2 bg-pink-100 text-pink-600 rounded-xl">
                            {icon}
                        </div>
                    )}
                    <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                </div>
            )}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}

// Server Component
export default async function PlayerPage({ params }: { params: Promise<{ playerTag: string }> }) {
    const { playerTag } = await params;
    const tag = "#" + decodeURIComponent(playerTag);
    let player: Player;
    let lastSeen = null;
    let scoreData = null;

    try {
        player = await fetchPlayer(tag);

        // Fetch clan to get 'lastSeen' AND compute Satisfaction Score
        if (player.clan?.tag) {
            try {
                const clan = await fetchClan(player.clan.tag);
                const memberDetails = clan.memberList.find(m => m.tag === player.tag);

                if (memberDetails) {
                    lastSeen = memberDetails.lastSeen;

                    // Compute Score
                    const averages = calculateClanAverages(clan.memberList);
                    // Pass current player details for accurate League bonus
                    scoreData = calculatePlayerScore(memberDetails, averages.avgDonations, averages.avgTrophies, player);
                }
            } catch (err) {
                console.error("Failed to fetch clan details for score/lastSeen", err);
            }
        }

    } catch (error) {
        console.error("Player fetch error", error);
        notFound();
    }

    const winRate = Math.round((player.wins / (player.battleCount || 1)) * 100);

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-barbie-pink transition-colors">
                <ArrowLeft size={20} /> Retour au Dashboard
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Identity & Satisfaction */}
                <div className="space-y-8">

                    {/* 1. Identity Card */}
                    <UniformCard className="text-center">
                        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-br from-barbie-pink to-purple-500 opacity-10" />

                        <div className="relative inline-block mb-4">
                            <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg mx-auto flex items-center justify-center text-4xl border-4 border-pink-100">
                                🤴
                            </div>
                            <div className="absolute bottom-0 right-0 bg-blue-500 text-white text-xs font-bold w-32 h-8 flex items-center justify-center rounded-full border-2 border-white px-2">
                                Lvl {player.expLevel}
                            </div>
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800">{player.name}</h1>
                        <p className="text-gray-400 font-mono text-xs mt-1">{player.tag}</p>

                        {/* Last Seen */}
                        {lastSeen && (
                            <div className="flex items-center justify-center gap-1.5 mt-3 text-sm font-medium text-emerald-600 bg-emerald-50 py-1 px-3 rounded-full inline-flex border border-emerald-100">
                                <Clock size={14} />
                                <span>Vu {formatLastSeen(lastSeen).replace("Il y a ", "")}</span>
                            </div>
                        )}

                        {player.clan && (
                            <div className="mt-4">
                                <Link href={`/clans/${encodeURIComponent(player.clan.tag.replace("#", ""))}`} className="inline-block px-4 py-2 bg-pink-50 text-pink-600 rounded-xl font-bold hover:bg-pink-100 transition-colors">
                                    {player.clan.name.replace("BarbieWorld", "Barbie World")}
                                </Link>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-gray-100">
                            <StatBox label="Trophées" value={player.trophies} icon={<Trophy size={16} className="text-yellow-500" />} />
                            <StatBox label="Max" value={player.bestTrophies} icon={<Target size={16} className="text-orange-500" />} />
                        </div>

                        {player.currentPathOfLegendSeasonResult && (
                            <div className="mt-6 pt-6 border-t border-gray-100">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">League</h3>
                                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                                    <LeagueDisplay stats={player.currentPathOfLegendSeasonResult} />
                                </div>
                            </div>
                        )}
                    </UniformCard>

                    {/* 2. Satisfaction Card */}
                    {scoreData && (
                        <UniformCard title="Satisfaction" icon={<Award size={20} />} className="border-indigo-100">
                            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                <Award size={100} className="text-indigo-600" />
                            </div>

                            <div className="flex items-center justify-between mb-8">
                                <div className="text-center">
                                    <div className="text-4xl font-black text-indigo-900">{scoreData.total}</div>
                                    <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Score Total</div>
                                </div>
                                <div className={cn(
                                    "w-16 h-16 flex items-center justify-center rounded-full text-3xl font-bold border-4 shadow-sm",
                                    scoreData.grade === 'S' && "bg-yellow-100 text-yellow-700 border-yellow-300",
                                    scoreData.grade === 'A' && "bg-green-100 text-green-700 border-green-200",
                                    scoreData.grade === 'B' && "bg-blue-100 text-blue-700 border-blue-200",
                                    scoreData.grade === 'C' && "bg-orange-100 text-orange-700 border-orange-200",
                                    scoreData.grade === 'D' && "bg-red-100 text-red-700 border-red-200",
                                )}>
                                    {scoreData.grade}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <ScoreRow label="Dons" value={scoreData.breakdown.donations} max={40} icon={<Zap size={16} className="text-emerald-500" />} color="bg-emerald-500" />
                                <ScoreRow label="Compétence" value={scoreData.breakdown.skill} max={40} icon={<TrendingUp size={16} className="text-yellow-500" />} color="bg-yellow-500" />
                                <ScoreRow label="Activité" value={scoreData.breakdown.activity} max={20} icon={<UserCheck size={16} className="text-blue-500" />} color="bg-blue-500" />
                            </div>
                        </UniformCard>
                    )}
                </div>

                {/* Right Column: Performance & Deck */}
                <div className="lg:col-span-2 space-y-8">

                    {/* 3. Performance Card */}
                    <UniformCard title="Performance" icon={<Swords size={20} />}>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <DetailedStat label="Victoires" value={player.wins} sub={`Winrate: ${winRate}%`} icon={<Crown className="text-yellow-500 mb-2" />} />
                            <DetailedStat label="3 Couronnes" value={player.threeCrownWins} sub="Perfects" icon={<Crown className="text-purple-500 mb-2" />} />
                            <DetailedStat label="Guerre" value={player.warDayWins} sub="Victoires jour" icon={<Swords className="text-red-500 mb-2" />} />
                            <DetailedStat label="Dons Total" value={player.totalDonations} sub="Lifetime" icon={<Zap className="text-blue-500 mb-2" />} />
                        </div>
                    </UniformCard>

                    {/* 4. Deck Card */}
                    <UniformCard title="Deck Actuel" icon={<span className="text-xl">🃏</span>}>
                        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                            {player.currentDeck.map((card) => (
                                <div key={card.id} className="relative aspect-[3/4] group">
                                    <Image
                                        src={card.iconUrls.medium}
                                        alt={card.name}
                                        fill
                                        className="object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300"
                                    />
                                    <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] text-center py-1 rounded-b opacity-0 group-hover:opacity-100 transition-opacity">
                                        Lvl {14 - (card.maxLevel - card.level)}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 flex justify-between items-center text-xs text-gray-400 px-2 pt-4 border-t border-gray-100">
                            <div className="flex gap-4">
                                <span>Elixir Moyen: 3.6</span>
                                <span>Cartes Max: {player.currentDeck.filter(c => (14 - (c.maxLevel - c.level)) === 15).length} / 8</span>
                            </div>
                            <span className="px-2 py-1 bg-gray-100 rounded text-gray-500 uppercase tracking-wide font-bold">Off-Méta</span>
                        </div>
                    </UniformCard>

                </div>
            </div>
        </div>
    );
}

// Sub-components
function DetailedStat({ label, value, sub, icon }: { label: string, value: number, sub: string, icon: React.ReactNode }) {
    return (
        <div className="text-center p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:border-pink-200 transition-colors">
            <div className="flex justify-center">{icon}</div>
            <div className="text-2xl font-black text-gray-800 my-1">{value.toLocaleString()}</div>
            <div className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-1">{label}</div>
            <div className="text-xs text-pink-500 font-medium">{sub}</div>
        </div>
    );
}

function ScoreRow({ label, value, max, icon, color }: { label: string, value: number, max: number, icon: React.ReactNode, color: string }) {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    return (
        <div className="group">
            <div className="flex justify-between items-center text-xs mb-1">
                <div className="flex items-center gap-1 font-medium text-gray-600">
                    {icon} {label}
                </div>
                <div className="font-bold text-gray-800">
                    {Math.round(value)} <span className="text-gray-400 font-normal">/{max}</span>
                </div>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                    className={cn("h-full rounded-full transition-all duration-500", color)}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

function StatBox({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
    return (
        <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-gray-400 text-xs mb-1">
                {icon} {label}
            </div>
            <div className="font-bold text-xl text-gray-800">{value.toLocaleString()}</div>
        </div>
    )
}

function StatCard({ title, value, sub, icon }: { title: string; value: number; sub: string; icon: React.ReactNode }) {
    return (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-50 hover:-translate-y-1 transition-transform">
            <div className="flex justify-between items-start">
                <div className="text-gray-500 text-sm font-medium">{title}</div>
                {icon}
            </div>
            <div className="text-2xl font-bold text-gray-800 mt-2">{value.toLocaleString()}</div>
            <div className="text-xs text-pink-400 mt-1">{sub}</div>
        </div>
    )
}

// Helper Component pour l'affichage intelligent de la ligue
function LeagueDisplay({ stats }: { stats: { leagueNumber: number; trophies: number; rank?: number } }) {
    // League 10 = Ultimate Champion
    return (
        <div className="flex flex-col items-center justify-center">
            <div className="relative w-24 h-24 drop-shadow-xl filter hover:scale-105 transition-all duration-300">
                <Image
                    src={`https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league${(stats.leagueNumber + 3)}-fs8.png?2`}
                    alt="League Badge"
                    fill
                    className="object-contain"
                    unoptimized
                />
            </div>

            <div className="text-gray-500 text-xs font-bold mt-[-8px] relative z-10 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-purple-100 shadow-sm flex items-center gap-1">
                {stats.rank ? (
                    <>
                        <span className="text-purple-400">#</span>
                        <span className="text-purple-700 text-sm">{stats.rank}</span>
                    </>
                ) : (
                    <span className="text-purple-700">Elo: {stats.trophies}</span>
                )}
            </div>
        </div>
    );
}


function getLeagueName(leagueNumber: number): string {
    const leagues: Record<number, string> = {
        1: "Maître I",
        2: "Maître II",
        3: "Maître III",
        4: "Champion",
        5: "Grand Champion",
        6: "Champion Royal",
        7: "Champion Suprême"
    };
    return leagues[leagueNumber] || `Ligue ${leagueNumber}`;
}
