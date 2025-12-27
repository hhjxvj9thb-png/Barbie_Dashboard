import { fetchClan } from "@/lib/api";
import { Trophy, Shield, Users, ArrowLeft, Swords } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ClanMemberTable } from "@/components/ClanMemberTable";
import SatisfactionRankingWidget from "@/components/SatisfactionRankingWidget";
import WinRateRankingWidget from "@/components/WinRateRankingWidget";
import TopDonatorsWidget from "@/components/TopDonatorsWidget";
import AnalysisCharts from "@/components/AnalysisCharts";
import ExcludeRecommendationsWidget from "@/components/ExcludeRecommendationsWidget";

// Server Component
export default async function ClanPage({ params }: { params: Promise<{ clanTag: string }> }) {
    const { clanTag } = await params;
    const tag = "#" + decodeURIComponent(clanTag);
    let clan;

    try {
        clan = await fetchClan(tag);
        console.log("CLAN DATA DEBUG:", JSON.stringify(clan, null, 2));
    } catch (error) {
        console.error("Clan fetch error", error);
        return (
            <div className="p-10 text-center">
                <h1 className="text-2xl font-bold text-red-500">Erreur de chargement</h1>
                <p>Tag reçu: {tag}</p>
                <p>Param: {clanTag}</p>
                {/* @ts-ignore */}
                <p>Erreur: {error?.message || JSON.stringify(error)}</p>
            </div>
        );
    }

    return (

        <div className="space-y-6">
            <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-barbie-pink transition-colors">
                <ArrowLeft size={20} /> Retour au Dashboard
            </Link>

            {/* Header Clan */}
            <div className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-white shadow-xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-barbie-pink to-purple-500" />

                <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-pink-100 to-white rounded-2xl flex items-center justify-center shadow-inner border border-pink-200 p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={clan.badgeUrls?.large || `https://cdn.royaleapi.com/static/img/badge/gold-1/Clover_01.png`}
                            alt="Clan Badge"
                            className="w-full h-full object-contain drop-shadow-md"
                        />
                    </div>

                </div>

                <div className="flex-1 text-center md:text-left space-y-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800">{clan.name.replace("BarbieWorld", "Barbie World")}</h1>
                    <p className="text-gray-500 max-w-2xl">{clan.description}</p>
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start mt-2">
                        <Badge icon={<Trophy size={14} />} label={`${clan.clanScore} Trophies`} color="bg-yellow-100 text-yellow-700" />
                        {clan.clanSeasonScore && (
                            <Badge icon={<img src="https://cdn.royaleapi.com/static/img/ui/64x64/cw-trophy.png" className="w-3.5 h-3.5" alt="Elo" />} label={`${clan.clanSeasonScore} Total Elo`} color="bg-blue-100 text-blue-700" />
                        )}
                        <Badge icon={<Swords size={14} />} label={`${clan.clanWarTrophies} War Trophies`} color="bg-purple-100 text-purple-700" />
                        <Badge icon={<Users size={14} />} label={`${clan.members}/50 Membres`} color="bg-pink-100 text-pink-700" />
                        <Badge icon={<Shield size={14} />} label={clan.tag} color="bg-gray-100 text-gray-600 font-mono" />
                    </div>
                </div>
            </div>

            {/* Satisfaction Ranking Widget */}
            <div className="w-full">
                <SatisfactionRankingWidget clans={[clan]} initialClanTag={clan.tag} />
            </div>

            {/* Exclude Recommendations */}
            <div className="w-full animate-in slide-in-from-top-4 duration-500">
                <ExcludeRecommendationsWidget members={clan.memberList} />
            </div>

            {/* Other Rankings Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <WinRateRankingWidget clans={[clan]} initialClanTag={clan.tag} />
                {/* Top Donators needs no clan prop, just members */}
                <TopDonatorsWidget members={clan.memberList} />
            </div>

            {/* Analysis Charts */}
            <div className="w-full">
                <AnalysisCharts initialMembers={clan.memberList} />
            </div>

            {/* Liste des Membres */}
            <div className="bg-white/80 backdrop-blur rounded-2xl border border-white shadow-lg overflow-hidden">
                <div className="p-6 border-b border-pink-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Users className="text-barbie-pink" /> Effectif
                    </h2>
                    <span className="text-sm text-gray-400">Classé par Trophées</span>
                </div>

                <ClanMemberTable initialMembers={clan.memberList} />
            </div>
        </div>
    );
}

function Badge({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
    return (
        <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold", color)}>
            {icon} {label}
        </span>
    )
}


