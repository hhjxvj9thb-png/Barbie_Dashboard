import { CONFIG } from "./config";
import { Clan, Player } from "@/types/clash-royale";

// Helper pour encoder le tag (le # doit être %23 dans l'URL)
const formatTag = (tag: string) => tag.replace("#", "%23");

async function fetchAPI<T>(endpoint: string): Promise<T> {
    const url = `${CONFIG.API_URL}${endpoint}`;

    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${CONFIG.API_TOKEN}`,
            Accept: "application/json",
        },
        // Cache: Revalidate every 5 minutes (300s) pour éviter de spam l'API mais avoir des données fraîches
        next: { revalidate: 300 }
    });

    if (!res.ok) {
        // Log l'erreur mais ne crash pas tout de suite si possible
        console.error(`Error fetching ${url}: ${res.status} ${res.statusText}`);
        throw new Error(`Failed to fetch ${endpoint}: ${res.statusText}`);
    }

    return res.json();
}

export async function fetchClan(tag: string): Promise<Clan> {
    return fetchAPI<Clan>(`/clans/${formatTag(tag)}`);
}

export async function fetchClans(tags: string[] = CONFIG.CLAN_TAGS): Promise<Clan[]> {
    // Exécuter les requêtes en parallèle
    const promises = tags.map(tag => fetchClan(tag).catch(err => {
        console.error(`Failed to fetch clan ${tag}`, err);
        return null;
    }));

    const results = await Promise.all(promises);
    // Filtrer les échecs
    return results.filter((c): c is Clan => c !== null);
}

export async function fetchPlayer(tag: string): Promise<Player> {
    return fetchAPI<Player>(`/players/${formatTag(tag)}`);
}

export const LOCATIONS = {
    GLOBAL: '57000000',
    FRANCE: '57000087'
};

export async function fetchLocationRankings(locationId: string, type: 'clans' | 'clanwars'): Promise<Clan[]> {
    return fetchAPI<{ items: Clan[] }>(`/locations/${locationId}/rankings/${type}`)
        .then(res => res.items || [])
        .catch(err => {
            console.error(`Failed to fetch rankings loc=${locationId} type=${type}`, err);
            return [];
        });
}
