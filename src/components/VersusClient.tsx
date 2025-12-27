"use client";

import { useState } from "react";
import { ClanMember } from "@/types/clash-royale";
import { Search, Trophy, Swords, Zap, Award, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

interface VersusClientProps {
    members: ClanMember[];
}

export default function VersusClient({ members }: VersusClientProps) {
    // Sort members for easier finding
    const sortedMembers = [...members].sort((a, b) => b.trophies - a.trophies);

    const [player1, setPlayer1] = useState<ClanMember | null>(null);
    const [player2, setPlayer2] = useState<ClanMember | null>(null);

    // Initial state: pick top 2 for demo if not selected
    // useEffect(() => {
    //     if (sortedMembers.length > 1) {
    //         setPlayer1(sortedMembers[0]);
    //         setPlayer2(sortedMembers[1]);
    //     }
    // }, []); 
    // Actually better to let user choose or start empty? Let's start with Top 2.

    return (
        <div className="space-y-8">
            <header className="text-center mb-12">
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-barbie-pink to-purple-600 mb-2 italic tracking-tighter uppercase relative inline-block">
                    Versus Mode
                    <Swords className="absolute -right-12 top-0 text-barbie-pink/20 w-12 h-12 -rotate-12" />
                </h1>
                <p className="text-gray-500">Comparez les performances des membres du clan</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-8 items-start">
                {/* Player 1 Selection */}
                <div className="bg-white/50 backdrop-blur rounded-3xl p-6 border border-white shadow-xl min-h-[500px] flex flex-col relative z-10 transition-all hover:shadow-2xl hover:border-blue-200">
                    <PlayerSelector
                        label="Joueur 1"
                        members={sortedMembers}
                        selected={player1}
                        onSelect={setPlayer1}
                        color="blue"
                    />
                    {player1 && <PlayerStats player={player1} opponent={player2} color="blue" />}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
                </div>

                {/* VS Badge */}
                <div className="flex items-center justify-center py-4 md:py-32 sticky top-20 z-20">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-gray-900 to-gray-700 rounded-full flex items-center justify-center text-white font-black text-2xl md:text-3xl shadow-[0_0_30px_rgba(0,0,0,0.3)] border-4 border-white transform rotate-3 animate-pulse">
                        VS
                    </div>
                </div>

                {/* Player 2 Selection */}
                <div className="bg-white/50 backdrop-blur rounded-3xl p-6 border border-white shadow-xl min-h-[500px] flex flex-col relative z-10 transition-all hover:shadow-2xl hover:border-red-200">
                    <PlayerSelector
                        label="Joueur 2"
                        members={sortedMembers}
                        selected={player2}
                        onSelect={setPlayer2}
                        color="red"
                    />
                    {player2 && <PlayerStats player={player2} opponent={player1} color="red" />}
                    <div className="absolute top-0 left-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
                </div>
            </div>

            {/* Winner Summary */}
            {player1 && player2 && (
                <div className="mt-12 text-center animate-in slide-in-from-bottom-8 duration-700">
                    <WinnerBanner p1={player1} p2={player2} />
                </div>
            )}
        </div>
    );
}

function PlayerSelector({ label, members, selected, onSelect, color }: {
    label: string,
    members: ClanMember[],
    selected: ClanMember | null,
    onSelect: (m: ClanMember) => void,
    color: "blue" | "red"
}) {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const filtered = members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="mb-6 relative">
            <label className={cn("block text-xs font-bold uppercase tracking-wider mb-2", color === "blue" ? "text-blue-500" : "text-red-500")}>
                {label}
            </label>
            <div className="relative">
                <div
                    className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-300 transition-colors shadow-sm"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div className="flex-1 font-bold text-gray-700 truncate">
                        {selected ? selected.name : "Sélectionner un joueur..."}
                    </div>
                    <Search size={16} className="text-gray-400" />
                </div>

                {isOpen && (
                    <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 max-h-60 overflow-y-auto z-50 p-2 animate-in zoom-in-95 duration-200">
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            className="w-full px-3 py-2 bg-gray-50 rounded-lg text-sm border-none focus:ring-2 focus:ring-barbie-pink mb-2"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                        />
                        <div className="space-y-1">
                            {filtered.map(m => (
                                <button
                                    key={m.tag}
                                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700 flex justify-between items-center group"
                                    onClick={() => {
                                        onSelect(m);
                                        setIsOpen(false);
                                        setSearch("");
                                    }}
                                >
                                    <span className="group-hover:text-barbie-pink transition-colors">{m.name}</span>
                                    <span className="text-gray-400 text-xs">{m.trophies} 🏆</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

function PlayerStats({ player, opponent, color }: { player: ClanMember, opponent: ClanMember | null, color: "blue" | "red" }) {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header Identity */}
            <div className="text-center mb-6">
                <div className={cn(
                    "w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-2xl font-black mb-4 shadow-lg transform transition-transform hover:scale-105",
                    color === "blue"
                        ? "bg-gradient-to-br from-blue-100 to-blue-50 text-blue-600 border border-blue-200"
                        : "bg-gradient-to-br from-red-100 to-red-50 text-red-600 border border-red-200"
                )}>
                    {player.expLevel}
                </div>
                <h2 className="text-2xl font-bold text-gray-800">{player.name}</h2>
                <div className="flex justify-center gap-2 mt-2">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-mono">{player.role}</span>
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-mono">{player.tag}</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="space-y-3">
                <StatRow
                    icon={<Trophy size={16} />}
                    label="Trophées"
                    value={player.trophies}
                    opponentValue={opponent?.trophies}
                    format={(v: number) => v.toLocaleString()}
                    color={color}
                />
                <StatRow
                    icon={<Zap size={16} />}
                    label="Dons"
                    value={player.donations}
                    opponentValue={opponent?.donations}
                    color={color}
                />
                <StatRow
                    icon={<Award size={16} />}
                    label="Rang Clan"
                    value={player.clanRank}
                    opponentValue={opponent?.clanRank}
                    color={color}
                    inverse // Lower rank is better
                />
                <StatRow
                    icon={<Crown size={16} />}
                    label="Last Seen"
                    // @ts-ignore
                    value={new Date(player.lastSeen?.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6')).toLocaleDateString()}
                    opponentValue={null} // Don't compare dates easily
                    color={color}
                    isText
                />
            </div>
        </div>
    )
}

function StatRow({ icon, label, value, opponentValue, format = (v: any) => v, color, inverse = false, isText = false }: any) {
    const isWinner = opponentValue !== null && opponentValue !== undefined && !isText && (
        inverse ? value < opponentValue : value > opponentValue
    );

    // Calculate percentage width for bar if comparing
    const max = opponentValue ? Math.max(value, opponentValue) : value;
    const width = max > 0 && !isText && !inverse ? (value / max) * 100 : 100;

    return (
        <div className="group">
            <div className="flex justify-between items-center mb-1 text-sm">
                <span className="text-gray-500 flex items-center gap-2">{icon} {label}</span>
                <span className={cn(
                    "font-bold transition-all",
                    isWinner ? (color === "blue" ? "text-blue-600 scale-110" : "text-red-600 scale-110") : "text-gray-700"
                )}>
                    {format(value)}
                    {isWinner && <Crown size={12} className={cn("inline ml-1 mb-1", color === "blue" ? "fill-blue-600" : "fill-red-600")} />}
                </span>
            </div>
            {!isText && (
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className={cn("h-full rounded-full transition-all duration-1000 ease-out", color === "blue" ? "bg-blue-400" : "bg-red-400")}
                        style={{ width: `${width}%` }}
                    />
                </div>
            )}
        </div>
    )
}

function WinnerBanner({ p1, p2 }: { p1: ClanMember, p2: ClanMember }) {
    // Simple logic: count wins
    let p1Score = 0;
    let p2Score = 0;

    if (p1.trophies > p2.trophies) p1Score++; else if (p2.trophies > p1.trophies) p2Score++;
    if (p1.donations > p2.donations) p1Score++; else if (p2.donations > p1.donations) p2Score++;
    if (p1.clanRank < p2.clanRank) p1Score++; else if (p2.clanRank < p1.clanRank) p2Score++;

    const winner = p1Score > p2Score ? p1 : (p2Score > p1Score ? p2 : null);

    return (
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white p-8 rounded-3xl shadow-2xl border border-gray-700 relative overflow-hidden">
            <div className="relative z-10">
                <h3 className="text-gray-400 text-sm uppercase tracking-[0.2em] font-bold mb-2">Le Vainqueur est</h3>
                <div className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600 drop-shadow-sm">
                    {winner ? winner.name : "Égalité !"}
                </div>
                {winner && (
                    <p className="text-gray-400 mt-2">
                        Il domine sur {p1Score > p2Score ? p1Score : p2Score} catégories clés.
                    </p>
                )}
            </div>

            {/* Confetti or effect bg */}
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat" />
        </div>
    )
}
