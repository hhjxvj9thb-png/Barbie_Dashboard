
import { fetchClan } from "@/lib/api";
import { ClanMember } from "@/types/clash-royale";
import HallOfFameClient from "@/components/HallOfFameClient";

export const dynamic = 'force-dynamic';

export default async function HallOfFamePage() {
    const clanTag = "#Q90228CP"; // Barbie World

    let members: ClanMember[] = [];
    try {
        const clan = await fetchClan(clanTag);
        members = clan.memberList;
    } catch (e) {
        console.error("HoF fetch error", e);
    }

    return (
        <div className="min-h-screen">
            <HallOfFameClient members={members} />
        </div>
    );
}
