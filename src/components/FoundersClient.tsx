"use client";

import { useEffect, useState } from "react";
import { ClanMember, Player } from "@/types/clash-royale";
import { getBatchPlayerDetails } from "@/app/actions";
import { Loader2, Sparkles, Crown } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function FoundersClient({ founderTags, initialFounders }: { founderTags: string[], initialFounders: ClanMember[] }) {
    const [details, setDetails] = useState<Player[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function load() {
            if (founderTags.length === 0) {
                setIsLoading(false);
                return;
            }
            try {
                const res = await getBatchPlayerDetails(founderTags);
                const validPlayers = Object.values(res).filter((p): p is Player => !!p);
                setDetails(validPlayers);
            } catch (e) {
                console.error("Founders fetch error", e);
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, [founderTags]);

    // Sort: OPQ, LaQuiche, Larbracha
    const sortedFounders = [
        details.find(p => p.name.toLowerCase().includes('opq')),
        details.find(p => p.name.toLowerCase().includes('laquiche')),
        details.find(p => p.name.toLowerCase().includes('larbracha'))
    ].filter(Boolean) as Player[];

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white text-gray-400">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-yellow-500" />
                <p>Invocation des Légendes...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-slate-900 pb-20 pt-10 -m-4 md:-m-8 p-4 md:p-8 relative">
            {/* Absolute White Background Override */}
            <div className="fixed inset-0 bg-white z-[-1]" />
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-yellow-50/50 via-white to-white z-[-1]" />

            {/* Subtle Divine Glow at Top */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-yellow-400/10 blur-[100px] rounded-full pointer-events-none" />

            <header className="text-center relative mb-20">
                <div className="inline-flex items-center gap-2 mb-8 bg-white border border-yellow-100 shadow-sm px-6 py-2 rounded-full animate-in fade-in slide-in-from-top-4 duration-700">
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-bold text-yellow-600 uppercase tracking-[0.3em]">Since 2020</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-serif font-medium text-slate-900 mb-6 tracking-tight relative z-10">
                    Les Barbies <span className="italic text-yellow-500 font-light">Originelles</span>
                </h1>

                <div className="w-24 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent mx-auto mb-8" />

                <p className="text-xl text-slate-500 font-light max-w-2xl mx-auto">
                    À l'origine du chaos, trois légendes ont forgé l'empire.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto px-4 items-stretch">
                {sortedFounders.map((founder, i) => (
                    <div key={founder.tag} className="group relative">
                        <Link href={`/players/${founder.tag.replace("#", "")}`} className="block h-full">
                            <div className="h-full bg-white rounded-t-full rounded-b-3xl border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(234,179,8,0.15)] flex flex-col items-center p-8 pt-12 relative overflow-hidden group-hover:border-yellow-200">

                                {/* Hover background transition */}
                                <div className="absolute inset-0 bg-gradient-to-b from-yellow-50/0 via-yellow-50/0 to-yellow-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                                {/* Avatar Halo */}
                                <div className="relative mb-8">
                                    <div className="absolute inset-0 rounded-full bg-yellow-200 blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
                                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-white to-slate-50 border border-slate-100 shadow-lg flex items-center justify-center text-4xl font-serif text-slate-800 relative z-10 group-hover:scale-105 transition-transform duration-500">
                                        {founder.name.charAt(0)}
                                    </div>
                                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:-translate-y-2">
                                        <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                                    </div>
                                </div>

                                <h2 className="text-2xl font-serif text-slate-900 mb-2 relative z-10 group-hover:text-yellow-600 transition-colors">
                                    {founder.name}
                                </h2>

                                <div className="h-[1px] w-12 bg-slate-200 my-6 group-hover:bg-yellow-300 transition-colors" />

                                <div className="space-y-4 w-full px-4 relative z-10">
                                    <div className="flex justify-between items-center text-sm font-light text-slate-500">
                                        <span>Niveau</span>
                                        <span className="font-medium text-slate-900">{founder.expLevel}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-light text-slate-500">
                                        <span>Trophées</span>
                                        <span className="font-medium text-slate-900">{founder.bestTrophies}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-light text-slate-500">
                                        <span>Victoires</span>
                                        <span className="font-medium text-slate-900">{founder.wins}</span>
                                    </div>
                                </div>

                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            <div className="text-center mt-24">
                <div className="inline-block border-t border-slate-200 pt-8 px-12">
                    <p className="font-serif italic text-slate-400 text-lg">"Barbie un jour, Barbie toujours."</p>
                    <div className="text-[10px] text-slate-300 font-bold tracking-[0.4em] uppercase mt-4">Anno MMXX</div>
                </div>
            </div>
        </div>
    );
}
