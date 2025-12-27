import { fetchLocationRankings, LOCATIONS, fetchClans } from "./src/lib/api";

// Mock global config since it's used in api.ts
// Native fetch is available in Node 18+


async function debug() {
    console.log("Checking Location IDs:", LOCATIONS);

    // Fetch tracked clans to get tags
    console.log("Fetching tracked clans...");
    // const clans = await fetchClans(); 
    // We can't easily call fetchClans because it depends on CONFIG which might be env var dependent
    // Let's just use hardcoded tracking for Barbie World
    const BARBIE_WORLD_TAG = "#Q90228CP";

    console.log(`Looking for Barbie World (${BARBIE_WORLD_TAG})...`);

    const checkRanking = async (location: string, name: string) => {
        console.log(`Fetching ${name} rankings...`);
        try {
            const list = await fetchLocationRankings(location, 'clans');
            console.log(`Fetched ${list.length} items for ${name}.`);
            if (list.length > 0) {
                console.log(`Top 5 for ${name}:`);
                list.slice(0, 5).forEach((c, i) => console.log(`  ${i + 1}. ${c.name} (${c.tag}) - ${c.clanScore}`));
            } else {
                console.log(`WARNING: Empty list for ${name}`);
            }

            const found = list.find(c => c.tag === BARBIE_WORLD_TAG);
            if (found) {
                console.log(`✅ FOUND Barbie World in ${name} at index ${list.indexOf(found)}`);
            } else {
                console.log(`❌ Barbie World NOT FOUND in ${name} (Top ${list.length})`);
            }
        } catch (e) {
            console.error(`Error fetching ${name}:`, e);
        }
    };

    await checkRanking(LOCATIONS.FRANCE, "France (Clans)");
    await checkRanking(LOCATIONS.GLOBAL, "Global (Clans)");
    await checkRanking(LOCATIONS.FRANCE, "France (Wars)");
}

// We need to polyfill fetch if running in node without explicit experimental-fetch or similar, 
// but npx tsx usually handles it in newer node versions (v18+).
debug().catch(console.error);
