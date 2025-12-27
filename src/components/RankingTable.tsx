import React from 'react';
import { ClanMember } from '@/types/clash-royale';
import { Trophy, Crown, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface RankingTableProps {
    title: string;
    icon: React.ReactNode;
    data: (ClanMember & {
        extraValue: string;
        extraLabel: string;
        subValue?: string;
        clanName?: string;
        clanTag?: string;
    })[];
    headers: string[];
}

export default function RankingTable({ title, icon, data, headers }: RankingTableProps) {
    return (
        <div className="container mx-auto py-12 px-4 max-w-5xl">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-white rounded-xl shadow-sm ring-1 ring-gray-100 text-barbie-pink">
                    {icon}
                </div>
                <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase text-gray-500 font-semibold tracking-wider">
                                <th className="px-6 py-4 text-center w-16">#</th>
                                <th className="px-6 py-4">Joueur</th>
                                <th className="px-6 py-4">Clan</th>
                                <th className="px-6 py-4 text-right">{headers[0]}</th>
                                <th className="px-6 py-4 text-right">{headers[1]}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {data.map((player, index) => (
                                <tr key={player.tag} className="hover:bg-pink-50/10 transition-colors group">
                                    <td className="px-6 py-4 text-center">
                                        <span className={cn(
                                            "inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold",
                                            index === 0 ? "bg-yellow-100 text-yellow-700" :
                                                index === 1 ? "bg-gray-100 text-gray-700" :
                                                    index === 2 ? "bg-orange-100 text-orange-800" :
                                                        "text-gray-500"
                                        )}>
                                            {index + 1}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div>
                                                <div className="font-bold text-gray-800 group-hover:text-barbie-pink transition-colors">
                                                    {player.name}
                                                </div>
                                                <div className="text-xs text-gray-400 capitalize">{player.role}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {player.clanName && (
                                            <div className="flex items-center gap-2">
                                                <Link href={`/clans/${player.clanTag?.replace("#", "")}`} className="hover:underline text-sm font-medium text-gray-600 hover:text-barbie-pink">
                                                    {player.clanName}
                                                </Link>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="font-bold text-gray-800 text-lg">{player.extraValue}</div>
                                        <div className="text-xs text-gray-400">{player.extraLabel}</div>
                                    </td>
                                    <td className="px-6 py-4 text-right text-sm text-gray-600">
                                        <div className="flex items-center justify-end gap-1 font-medium">
                                            {player.subValue}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
