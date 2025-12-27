import { fetchClans } from "@/lib/api";
import { ClanMember } from "@/types/clash-royale";
import RankingTable from "@/components/RankingTable";
import { Gift, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function DonationsRankingPage() {
    let rankedPlayers: (ClanMember & {
        extraValue: string;
        extraLabel: string;
        subValue?: string;
        clanName?: string;
        clanTag?: string;
    })[] = [];

    try {
        const clans = await fetchClans();
        const initialMembers = clans.flatMap(clan =>
            (clan.memberList || []).map(m => ({
                ...m,
                clanName: clan.name,
                clanTag: clan.tag
            }))
        );

        // Sort by Donations desc
        rankedPlayers = initialMembers
            .sort((a, b) => b.donations - a.donations)
            .map(m => ({
                ...m,
                extraValue: m.donations.toLocaleString(),
                extraLabel: "Dons",
                subValue: `Reçu: ${m.donationsReceived.toLocaleString()}`
            }));

    } catch (err) {
        return <div className="p-12 text-center text-red-500 font-bold">Impossible de charger le classement complet.</div>;
    }

    return (
        <div className="min-h-screen bg-pink-50/30 pb-20">
            <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-barbie-pink transition-colors font-medium">
                        <ArrowLeft size={20} />
                        Retour au Dashboard
                    </Link>
                    <div className="font-mono text-xs text-gray-400">
                        Semaine en cours
                    </div>
                </div>
            </div>

            <RankingTable
                title="Classement Donations"
                icon={<Gift size={24} />}
                data={rankedPlayers}
                headers={["Donations", "Reçues"]}
            />
        </div>
    );
}
