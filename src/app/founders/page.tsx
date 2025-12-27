import { getBatchPlayerDetails } from "@/app/actions";
import { fetchClans } from "@/lib/api";
import FoundersClient from "@/components/FoundersClient";

export const dynamic = 'force-dynamic';

export default async function FoundersPage() {
    // We need to find the players LaQuiche, OPQ, Larbracha.
    // Strategy: Fetch members of main clans, find them by name, then fetch full details.

    // 1. Fetch all clans to get member lists
    const clans = await fetchClans();
    const allMembers = clans.flatMap(c => c.memberList);

    // 2. Find the specific founders by name (case insensitive)
    const founderNames = ['laquiche', 'opq', 'larbracha'];
    const founders = allMembers.filter(m =>
        founderNames.some(name => m.name.toLowerCase().includes(name))
    );

    // 3. Normalize: Ensure we have distinct players (in case of dupes, though unlikely for these specific ones)
    // and fetch their full details for the rich display
    // Note: getBatchPlayerDetails handles deduplication if we pass tags
    const tags = founders.map(f => f.tag);

    // If we missed any (e.g. they left?), we might want hardcoded tags as backup, 
    // but for now let's rely on them being in the clans.

    return (
        <main className="min-h-screen">
            <FoundersClient founderTags={tags} initialFounders={founders} />
        </main>
    );
}
