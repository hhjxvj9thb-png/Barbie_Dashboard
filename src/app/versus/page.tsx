
import { fetchClan } from "@/lib/api";
import { ClanMember } from "@/types/clash-royale";
import VersusClient from "@/components/VersusClient";

export const dynamic = 'force-dynamic'; // Ensure fresh data on every navigation

export default async function VersusPage() {
    // Default to main clan Barbie World
    const clanTag = "#Q90228CP";

    let members: ClanMember[] = [];
    try {
        const clan = await fetchClan(clanTag);
        members = clan.memberList;
    } catch (e) {
        console.error("Versus fetch error", e);
    }

    return (
        <div className="min-h-screen">
            <VersusClient members={members} />
        </div>
    );
}
