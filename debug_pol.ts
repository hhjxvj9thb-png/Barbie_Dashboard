
import { fetchClan, fetchPlayer } from "./src/lib/api";

async function main() {
    try {
        console.log("Fetching clan members...");
        const clan = await fetchClan("#Q90228CP"); // Barbie World
        if (!clan.memberList || clan.memberList.length === 0) {
            console.error("No members found");
            return;
        }

        // Pick a high trophy player, distinct from top 1 to ensure variety, or just top 1
        const topPlayer = clan.memberList[0];
        console.log(`Fetching details for ${topPlayer.name} (#${topPlayer.tag})...`);

        const player = await fetchPlayer(topPlayer.tag);
        console.log("Player Details Keys:", Object.keys(player));
        console.log("Best PoL Result:", JSON.stringify(player.bestPathOfLegendSeasonResult, null, 2));
        console.log("Current PoL Result:", JSON.stringify(player.currentPathOfLegendSeasonResult, null, 2));

    } catch (e) {
        console.error(e);
    }
}

main();
