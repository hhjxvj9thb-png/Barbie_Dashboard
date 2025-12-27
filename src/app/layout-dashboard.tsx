import { Crown, Home, Users, Search, BarChart3, Settings } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-pink-100 via-white to-pink-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white/80 backdrop-blur-md border-r border-pink-200 fixed h-full z-10 hidden md:flex flex-col shadow-lg">
                <div className="p-6 flex items-center gap-3 border-b border-pink-100">
                    <div className="bg-barbie-pink p-2 rounded-xl shadow-lg shadow-pink-300">
                        <Crown className="text-white h-6 w-6" />
                    </div>
                    <h1 className="font-bold text-xl text-barbie-pink tracking-tight">Barbie Clans</h1>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <NavItem href="/" icon={<Home size={20} />} label="Barbie Board" active />
                    <NavItem href="/clans" icon={<Users size={20} />} label="Nos Clans" />
                    <NavItem href="/joueurs" icon={<Search size={20} />} label="Recherche Joueur" />
                </nav>

                <div className="p-4 border-t border-pink-100">
                    <NavItem href="/settings" icon={<Settings size={20} />} label="Paramètres" />
                    <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-pink-500 to-rose-400 text-white text-center shadow-lg transform hover:scale-105 transition-all">
                        <p className="text-sm font-semibold opacity-90">Prochaine Guerre</p>
                        <p className="font-bold text-lg">Dans 12h</p>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-4 md:p-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

function NavItem({ href, icon, label, active = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
    return (
        <Link href={href}>
            <div className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                active
                    ? "bg-pink-50 text-barbie-pink shadow-sm font-medium ring-1 ring-pink-200"
                    : "text-gray-600 hover:bg-white hover:text-barbie-pink hover:shadow-md"
            )}>
                <span className={cn("group-hover:scale-110 transition-transform", active && "scale-110")}>{icon}</span>
                <span>{label}</span>
            </div>
        </Link>
    )
}
