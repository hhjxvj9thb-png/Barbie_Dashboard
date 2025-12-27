import { fetchClans, fetchPlayer } from "@/lib/api";
import { ClanMember } from "@/types/clash-royale";
import RankingTable from "@/components/RankingTable";
import { Crown, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function WinRateRankingPage() {
    let rankedPlayers: (ClanMember & {
        extraValue: string;
        extraLabel: string;
        subValue?: string;
        clanName?: string;
        clanTag?: string;
        wins: number;
        battles: number;
        winRate: number;
    })[] = [];

    try {
        const clans = await fetchClans();
        // Get all initial members
        const initialMembers = clans.flatMap(clan =>
            (clan.memberList || []).map(m => ({
                ...m,
                clanName: clan.name,
                clanTag: clan.tag
            }))
        );

        // To get accurate Win Rate, we need detailed player stats (wins/battles).
        // ClanMember object usually only has trophies/donations/arena/role.
        // We must fetch details. TO avoid 200 requests slowing down too much, 
        // we could try to just prioritize or handle it. 
        // For a "Full Page", the user accepts a loading time.

        // Optimization: Only fetch if we really need to.
        // Actually, we can fetch all in parallel.

        const detailedPlayers = await Promise.all(
            initialMembers.map(async (m) => {
                try {
                    // Return cached if possible via next fetch cache
                    const p = await fetchPlayer(m.tag);
                    const wins = p.wins;
                    const battles = p.battleCount;
                    const winRate = battles > 0 ? Math.round((wins / battles) * 100) : 0;

                    return {
                        ...m,
                        wins,
                        battles,
                        winRate,
                        extraValue: `${winRate}%`,
                        extraLabel: `${battles} combats`,
                        subValue: `${wins} victoires`
                    };
                } catch (e) {
                    // Fallback if fetch fails
                    return {
                        ...m,
                        wins: 0,
                        battles: 0,
                        winRate: 0,
                        extraValue: "N/A",
                        extraLabel: "Erreur",
                        subValue: "-"
                    };
                }
            })
        );

        // Sort by Win Rate desc, then Trophies
        rankedPlayers = detailedPlayers
            .sort((a, b) => {
                if (b.winRate !== a.winRate) return b.winRate - a.winRate;
                return b.trophies - a.trophies;
            });

    } catch (err) {
        console.error(err);
        return <div className="p-12 text-center text-red-500 font-bold">Impossible de charger le classement complet.</div>;
    }

    return (
        <div className="min-h-screen bg-pink-50/30 pb-20">
            {/* Header */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-barbie-pink transition-colors font-medium">
                        <ArrowLeft size={20} />
                        Retour au Dashboard
                    </Link>
                    <div className="font-mono text-xs text-gray-400">
                        Classement en temps réel
                    </div>
                </div>
            </div>

            <RankingTable
                title="Classement Taux de Victoire"
                icon={<Crown size={24} />}
                data={rankedPlayers}
                headers={["Win Rate", "Détails"]}
            />
        </div>
    );
}
