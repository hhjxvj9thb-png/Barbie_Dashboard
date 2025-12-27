'use server'

import { fetchPlayer } from "@/lib/api";
import { Player } from "@/types/clash-royale";

export async function getPlayerDetails(tag: string): Promise<Player | null> {
    try {
        const player = await fetchPlayer(tag);
        return player;
    } catch (error) {
        console.error(`Error fetching player details for ${tag}:`, error);
        return null;
    }
}

export async function getBatchPlayerDetails(tags: string[]): Promise<Record<string, Player | null>> {
    // Limit concurrency if needed, but for 50 items Promise.all is fine server-side.
    // The browser limits to 6 connections, server can do more.
    // However, fast parallel requests might trigger API rate limits if extremely aggressive.
    // But this is much better than client doing it.

    const results = await Promise.all(
        tags.map(async (tag) => {
            try {
                const player = await fetchPlayer(tag);
                return { tag, data: player };
            } catch (error) {
                console.error(`Error fetching batch player ${tag}:`, error);
                return { tag, data: null };
            }
        })
    );

    return results.reduce((acc, { tag, data }) => {
        acc[tag] = data;
        return acc;
    }, {} as Record<string, Player | null>);
}
