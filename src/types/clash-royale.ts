export interface ClanMember {
    tag: string;
    name: string;
    role: string;
    lastSeen: string;
    expLevel: number;
    trophies: number;
    arena: {
        id: number;
        name: string;
        rawName?: string;
    };
    clanRank: number;
    previousClanRank: number;
    donations: number;
    donationsReceived: number;
}

export interface Clan {
    tag: string;
    name: string;
    type: string;
    description: string;
    badgeId: number;
    badgeUrls?: {
        small: string;
        large: string;
        medium?: string;
    };
    clanScore: number;
    clanWarTrophies: number;
    location: {
        id: number;
        name: string;
        isCountry: boolean;
        countryCode: string;
    };
    requiredTrophies: number;
    donationsPerWeek: number;
    clanChestStatus: string;
    clanChestLevel: number;
    clanChestMaxLevel: number;
    clanSeasonScore?: number;
    members: number;
    memberList: ClanMember[];
}

export interface Player {
    tag: string;
    name: string;
    expLevel: number;
    trophies: number;
    bestTrophies: number;
    wins: number;
    losses: number;
    battleCount: number;
    threeCrownWins: number;
    challengeCardsWon: number;
    challengeMaxWins: number;
    tournamentCardsWon: number;
    tournamentBattleCount: number;
    role: string;
    donations: number;
    donationsReceived: number;
    totalDonations: number;
    warDayWins: number;
    currentPathOfLegendSeasonResult?: {
        leagueNumber: number;
        trophies: number;
        rank?: number;
    };
    bestPathOfLegendSeasonResult?: {
        leagueNumber: number;
        trophies: number;
        rank?: number;
    };
    clanCardsCollected: number;
    clan: {
        tag: string;
        name: string;
        badgeId: number;
    };
    arena: {
        id: number;
        name: string;
    };
    currentDeck: {
        name: string;
        id: number;
        level: number;
        starLevel?: number;
        maxLevel: number;
        iconUrls: {
            medium: string;
        };
    }[];
}
