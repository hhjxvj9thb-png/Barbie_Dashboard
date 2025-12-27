import { ClanMember, Player } from "@/types/clash-royale";

export interface PlayerScore {
    total: number;
    grade: "S" | "A" | "B" | "C" | "D";
    breakdown: {
        donations: number;
        skill: number;
        activity: number;
    };
}

export function calculateClanAverages(members: ClanMember[]) {
    if (members.length === 0) return { avgDonations: 1, avgTrophies: 1 };
    const totalDonations = members.reduce((acc, m) => acc + m.donations, 0);
    const totalTrophies = members.reduce((acc, m) => acc + m.trophies, 0);
    return {
        avgDonations: Math.max(1, Math.floor(totalDonations / members.length)),
        avgTrophies: Math.max(1, Math.floor(totalTrophies / members.length))
    };
}

export function calculatePlayerScore(
    member: ClanMember,
    avgDonations: number,
    avgTrophies: number,
    details?: Player | null
): PlayerScore {
    // 1. Generosity (40 pts)
    // Hardening: You need 1.5x the clan average to get full donation points.
    // Formula: (Donations / (Avg * 1.5)) * 40.
    const donationBenchmark = Math.max(100, avgDonations * 1.5);
    let donationScore = (member.donations / donationBenchmark) * 40;

    // Bonus for exceptional donors (> 2x average)
    if (member.donations > avgDonations * 2) donationScore += 5;

    // Strict Cap to 40
    if (donationScore > 40) donationScore = 40;
    if (donationScore < 0) donationScore = 0;

    // 2. Skill (40 pts)
    // Base Trophies (25 pts) - reduced base weight slightly to emphasize League
    // Hardening: You need 1.1x the clan average to get full trophy points.
    const trophyBenchmark = Math.max(1000, avgTrophies * 1.1);
    let skillScore = (member.trophies / trophyBenchmark) * 25;

    // League Bonus (15 pts max usually, but dynamic for UC)
    // League 1-10. 
    let leagueBonus = 0;
    if (details?.currentPathOfLegendSeasonResult) {
        const league = details.currentPathOfLegendSeasonResult.leagueNumber;
        const elo = details.currentPathOfLegendSeasonResult.trophies || 0;

        if (league >= 10) {
            // Ultimate Champion: Dynamic Score based on Elo
            // Base: 5 pts
            // Scaling: +1 pt per 50 Elo above 1200
            // Goal: 1200 Elo = 5 pts bonus (Total Skill ~30/40)
            //       1700 Elo = 15 pts bonus (Total Skill 40/40)
            //       2000+ Elo = Capped at 40
            const baseUcBonus = 5;
            const eloBonus = Math.max(0, (elo - 1200) / 50);
            leagueBonus = baseUcBonus + eloBonus;
        }
        else if (league >= 9) leagueBonus = 12; // Grand Champ
        else if (league >= 8) leagueBonus = 10; // Royal Champ
        else if (league >= 6) leagueBonus = 7;  // Champion
        else if (league >= 4) leagueBonus = 4;  // Master
        else if (league >= 1) leagueBonus = 2;
    } else {
        // Fallback: Arena 20+ is high ladder
        if (member.arena.id >= 22) leagueBonus = 8;
        else if (member.arena.id >= 20) leagueBonus = 4;
        else if (member.arena.id >= 15) leagueBonus = 2;
    }
    skillScore += leagueBonus;
    // Strict Cap to 40
    if (skillScore > 40) skillScore = 40;

    // 3. Activity (20 pts)
    let activityScore = 20;
    if (member.lastSeen) {
        // Parse "YYYYMMDDTHHMMSS.000Z"
        const year = parseInt(member.lastSeen.substring(0, 4));
        const month = parseInt(member.lastSeen.substring(4, 6)) - 1;
        const day = parseInt(member.lastSeen.substring(6, 8));
        const hour = parseInt(member.lastSeen.substring(9, 11));
        const seenDate = new Date(Date.UTC(year, month, day, hour, 0, 0));
        const diffHours = (Date.now() - seenDate.getTime()) / (1000 * 60 * 60);

        if (diffHours > 24 * 7) {
            activityScore = 0; // > 7 days = -20 pts
        } else if (diffHours > 24 * 3) {
            activityScore = 5; // > 3 days = -15 pts
        } else if (diffHours > 24 * 2) {
            activityScore = 10; // > 2 days = -10 pts
        }
    }

    // Role Bonus (Small bump to respect hierarchy)
    if (member.role === "leader") activityScore += 2;
    if (member.role === "coLeader") activityScore += 1;
    if (member.role === "elder") activityScore += 0.5;

    // Strict Cap to 20
    if (activityScore > 20) activityScore = 20;

    let total = Math.round(donationScore + skillScore + activityScore);
    if (total > 100) total = 100;
    if (total < 0) total = 0;

    // Grading Scale (Hardened)
    let grade: PlayerScore["grade"] = "D";
    if (total >= 97) grade = "S";      // Was 95
    else if (total >= 85) grade = "A"; // Was 80
    else if (total >= 65) grade = "B"; // Was 60
    else if (total >= 45) grade = "C"; // Was 40

    return {
        total,
        grade,
        breakdown: {
            donations: donationScore,
            skill: skillScore,
            activity: activityScore
        }
    };
}
