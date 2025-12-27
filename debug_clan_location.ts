import { fetchClan } from "./src/lib/api";

// Native fetch in Node 18+

async function debug() {
    const BARBIE_WORLD_TAG = "#Q90228CP";
    console.log(`Fetching details for ${BARBIE_WORLD_TAG}...`);
    try {
        const clan = await fetchClan(BARBIE_WORLD_TAG);
        console.log(`Clan: ${clan.name}`);
        console.log(`Location:`, clan.location);
        console.log(`Score: ${clan.clanScore}`);
    } catch (e) {
        console.error(e);
    }
}

debug();
