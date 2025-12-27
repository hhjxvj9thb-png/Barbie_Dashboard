"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { ClanMember, Player } from "@/types/clash-royale";
import { getBatchPlayerDetails } from "@/app/actions";
import { cn, formatLastSeen } from "@/lib/utils";

function RoleBadge({ role }: { role: string }) {
    const styles = {
        leader: "bg-red-100 text-red-700 border-red-200",
        coLeader: "bg-orange-100 text-orange-700 border-orange-200",
        elder: "bg-blue-100 text-blue-700 border-blue-200",
        member: "bg-slate-100 text-slate-700 border-slate-200",
    };

    const labels = {
        leader: "Chef",
        coLeader: "Chef Adjoint",
        elder: "Aîné",
        member: "Membre",
    };

    // @ts-expect-error key access
    const style = styles[role] || styles.member;
    // @ts-expect-error key access
    const label = labels[role] || role;

    return (
        <span className={cn("px-2.5 py-0.5 rounded border text-xs font-medium uppercase tracking-wide", style)}>
            {label}
        </span>
    );
}

export function ClanMemberTable({ initialMembers }: { initialMembers: ClanMember[] }) {
    const [detailsMap, setDetailsMap] = useState<Record<string, Player>>({});
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'clanRank', direction: 'asc' });

    // Sorting Logic
    const sortedMembers = useMemo(() => {
        const sorted = [...initialMembers];
        sorted.sort((a, b) => {
            let valA: any = a[sortConfig.key as keyof typeof a];
            let valB: any = b[sortConfig.key as keyof typeof b];

            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [initialMembers, sortConfig]);

    const handleSort = (key: string) => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    useEffect(() => {
        const fetchAllMembers = async () => {
            const allTags = initialMembers.map(m => m.tag);
            const chunkSize = 15;

            for (let i = 0; i < allTags.length; i += chunkSize) {
                const chunk = allTags.slice(i, i + chunkSize);
                try {
                    const batchResults = await getBatchPlayerDetails(chunk);
                    setDetailsMap(prev => {
                        const next = { ...prev };
                        Object.entries(batchResults).forEach(([tag, data]) => {
                            if (data) next[tag] = data;
                        });
                        return next;
                    });
                } catch (e) {
                    console.error("Batch fetch error", e);
                }
            }
        };

        fetchAllMembers();
    }, [initialMembers]);

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-pink-50/50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                    <tr>
                        <th className="p-4 rounded-tl-xl text-center cursor-pointer hover:bg-pink-100 transition-colors" onClick={() => handleSort('clanRank')}>Rang</th>
                        <th className="p-4 cursor-pointer hover:bg-pink-100 transition-colors" onClick={() => handleSort('name')}>Joueur</th>
                        <th className="p-4">Rôle</th>
                        <th className="p-4 text-center cursor-pointer hover:bg-pink-100 transition-colors" onClick={() => handleSort('trophies')}>Trophées</th>
                        <th className="p-4 text-right">Ligue</th>
                        <th className="p-4 text-right cursor-pointer hover:bg-pink-100 transition-colors" onClick={() => handleSort('donations')}>Dons</th>
                        <th className="p-4 rounded-tr-xl text-right">Vu</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-pink-50 text-sm md:text-base">
                    {sortedMembers.map((member) => {
                        // Calculate inactivity for styling
                        let isInactive = false;
                        if (member.lastSeen) {
                            const year = parseInt(member.lastSeen.substring(0, 4));
                            const month = parseInt(member.lastSeen.substring(4, 6)) - 1;
                            const day = parseInt(member.lastSeen.substring(6, 8));
                            const date = new Date(Date.UTC(year, month, day));
                            const diffDays = (new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
                            if (diffDays >= 2) isInactive = true;
                        }

                        return (
                            <tr key={member.tag} className="hover:bg-white/80 transition-colors group cursor-pointer">
                                <td className="p-4 text-center font-bold text-gray-400 group-hover:text-barbie-pink">
                                    {member.clanRank}
                                </td>
                                <td className="p-4 font-bold text-gray-800">
                                    <Link href={`/players/${encodeURIComponent(member.tag.replace("#", ""))}`} className="hover:underline decoration-pink-300 underline-offset-4">
                                        {member.name}
                                    </Link>
                                    <div className="text-[10px] text-gray-400 font-normal md:hidden">{member.role}</div>
                                </td>
                                <td className="p-4">
                                    <RoleBadge role={member.role} />
                                </td>
                                <td className="p-4 text-center">
                                    <span className="font-bold text-gray-700 flex items-center justify-center gap-1">
                                        {member.trophies} <span className="text-yellow-500">🏆</span>
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <DisplayMemberLeague member={member} details={detailsMap[member.tag] || null} />
                                </td>
                                <td className="p-4 text-right text-green-600 font-medium bg-green-50/30 md:bg-transparent rounded-none">
                                    {member.donations}
                                </td>
                                <td className={cn(
                                    "p-4 text-xs font-medium text-right rounded-r-lg md:rounded-r-none",
                                    isInactive
                                        ? "text-red-600 bg-red-50/80 font-bold"
                                        : "text-gray-500"
                                )}>
                                    {formatLastSeen(member.lastSeen)}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function DisplayMemberLeague({ member, details }: { member: ClanMember, details: Player | null }) {
    // Si on a les détails PoL (fetchés client-side)
    const pol = details?.currentPathOfLegendSeasonResult;

    if (pol) {
        // Mapping URLs fournies par l'utilisateur
        const leagueImages: Record<number, string> = {
            1: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league4-fs8.png?2", // Maître 1
            2: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league5-fs8.png?2", // Maître 2
            3: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league6-fs8.png?2", // Maître 3
            4: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league7-fs8.png?2", // Champion
            5: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league8-fs8.png?2", // Grand Champion
            6: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league9-fs8.png?2", // Champion Royal
            7: "https://cdns3.royaleapi.com/cdn-cgi/image/w=128,h=128,format=auto/static/img/arenas-fs8/128x128/league10-fs8.png?2" // Champion Suprême
        };

        const iconUrl = leagueImages[pol.leagueNumber] || leagueImages[1];
        const isCS = pol.leagueNumber >= 7;

        return (
            <div className="flex items-center justify-end gap-3 animate-in fade-in zoom-in duration-300">
                <div className="flex flex-col items-end">
                    {/* On n'affiche le score/rang que pour les Champions Suprêmes (CS) */}
                    {isCS && (
                        <span className="font-bold text-gray-800 text-sm flex items-center gap-1">
                            {pol.trophies}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="https://cdn.royaleapi.com/static/img/ui/64x64/cw-trophy.png"
                                alt="Elo"
                                className="w-3.5 h-3.5 object-contain"
                            />
                        </span>
                    )}
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={iconUrl}
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                    alt={`Ligue ${pol.leagueNumber}`}
                    className="w-10 h-10 object-contain drop-shadow-sm transform hover:scale-110 transition-transform"
                />
            </div>
        );
    }

    // Pas de ligue ou pas encore chargé, ou non-CS player
    return <span className="text-gray-300">-</span>;
}
