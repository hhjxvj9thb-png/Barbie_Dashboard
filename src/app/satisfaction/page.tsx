import { fetchClan } from '@/lib/api';
import { Clan } from '@/types/clash-royale';
import SatisfactionLeaderboard from '@/components/SatisfactionLeaderboard';
import { CONFIG } from '@/lib/config';

// Force dynamic since we fetch fresh clan data
export const dynamic = 'force-dynamic';

export default async function SatisfactionPage() {
    const clans: Clan[] = await Promise.all(
        CONFIG.CLAN_TAGS.map(tag => fetchClan(tag))
    );

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            <SatisfactionLeaderboard clans={clans} />
        </div>
    );
}
