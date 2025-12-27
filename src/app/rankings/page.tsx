import { Crown } from "lucide-react";
import Link from "next/link";
import { fetchClans } from "@/lib/api";
import { ClanMember } from "@/types/clash-royale";
import RankingsView from "@/components/RankingsView";

export default async function RankingsPage() {
    let allMembers: ClanMember[] = [];
    try {
        const clans = await fetchClans();
        allMembers = clans.flatMap((clan) => clan.memberList || []);
    } catch (e) {
        console.error("Failed to load rankings", e);
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-3xl">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <Link href="/" className="text-sm text-gray-400 hover:text-barbie-pink transition-colors mb-2 block">← Retour au tableau de bord</Link>
                    <h1 className="text-4xl font-bold text-barbie-dark flex items-center gap-3">
                        Classement Global <Crown className="text-barbie-pink fill-current" />
                    </h1>
                    <p className="text-gray-500 mt-2">Les meilleurs joueurs de tous nos clans réunis.</p>
                </div>
            </div>

            <RankingsView initialMembers={allMembers} />
        </div>
    );
}
