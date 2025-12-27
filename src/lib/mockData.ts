export const MOCK_CLANS = [
    {
        tag: "#Q90228CP",
        name: "Barbie World",
        badgeId: 16000002, // Placeholder badge
        clanScore: 54000,
        members: 48,
        warTrophies: 3100,
        description: "Le clan originel. Pink power only.",
    },
    {
        tag: "#QGJV0V8J",
        name: "Barbie World II",
        badgeId: 16000003,
        clanScore: 49500,
        members: 45,
        warTrophies: 2600,
        description: "L'académie des Barbies.",
    },
    {
        tag: "#G28QPJ9J",
        name: "Barbie World III",
        badgeId: 16000004,
        clanScore: 43000,
        members: 40,
        warTrophies: 1800,
        description: "Recrutement ouvert. Venez briller.",
    },
    // Placeholder pour le 4ème clan si nécessaire
    {
        tag: "#PENDING",
        name: "Barbie World IV (Coming Soon)",
        badgeId: 16000005,
        clanScore: 0,
        members: 0,
        warTrophies: 0,
        description: "En attente du tag...",
    },
];

export const MOCK_MEMBERS = Array.from({ length: 50 }).map((_, i) => ({
    tag: `#PLAYER${i}`,
    name: i === 0 ? "Queen Barbie" : i === 1 ? "Ken" : `Barbie Fan ${i}`,
    role: i === 0 ? "leader" : i < 5 ? "coLeader" : i < 20 ? "elder" : "member",
    expLevel: 14 - Math.floor(i / 10),
    trophies: 7500 - i * 50,
    arena: { id: 54000000 + i, name: "Ultimate Champion" },
    clanRank: i + 1,
    previousClanRank: i + 2,
    donations: Math.floor(Math.random() * 1000),
    donationsReceived: Math.floor(Math.random() * 1000),
}));
