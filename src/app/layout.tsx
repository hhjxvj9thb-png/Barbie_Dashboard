import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Using Inter as a placeholder for a clean font
import "./globals.css";
import { Crown, Home, Users, Search, BarChart3, Settings, Clover, Heart, Swords, Medal, Star } from "lucide-react";
import Link from "next/link";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Barbie World | Clash Royale Dashboard",
  description: "Dashboard de gestion des clans Barbie World",
};

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <div className="flex min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 text-slate-800">

          {/* Sidebar - Desktop */}
          <aside className="w-64 bg-white/80 backdrop-blur-md border-r border-pink-200 fixed h-full z-20 hidden md:flex flex-col shadow-[4px_0_24px_rgba(233,30,99,0.05)]">
            <div className="p-6 flex items-center gap-3 border-b border-pink-100/50">
              <div className="bg-gradient-to-br from-barbie-pink to-rose-400 p-2.5 rounded-xl shadow-lg shadow-pink-300/50 transform hover:scale-105 transition-transform duration-300">
                <Heart className="text-white h-5 w-5 fill-current" />
              </div>
              <h1 className="font-bold text-xl text-transparent bg-clip-text bg-gradient-to-r from-barbie-pink to-purple-500 tracking-tight">
                Barbie World
              </h1>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {/* Navigation Links would ideally be a separate component marked with 'use client' for active states, 
                  but for now we'll mock the structure. In a real app, use usePathname() */}
              <NavItem href="/" icon={<Home size={20} />} label="Barbie Board" />
              <div className="pt-4 pb-2 px-4 text-xs font-bold text-pink-400 uppercase tracking-wider">
                Nos Clans
              </div>
              <NavItem href="/clans/Q90228CP" icon={<Users size={20} />} label="Barbie World" />
              <NavItem href="/clans/QGJV0V8J" icon={<Users size={20} />} label="Barbie World II" />
              <NavItem href="/clans/G28QPJ9J" icon={<Users size={20} />} label="Barbie World III" />
              <NavItem href="/clans/GPGRLRYP" icon={<Users size={20} />} label="Barbie War" />

              <div className="pt-4 pb-2 px-4 text-xs font-bold text-pink-400 uppercase tracking-wider">
                Outils
              </div>
              <NavItem href="/hall-of-fame" icon={<Medal size={20} />} label="Hall of Fame" />
              <NavItem href="/founders" icon={<Star size={20} />} label="Les Barbies Originelles" />
              <NavItem href="/versus" icon={<Swords size={20} />} label="Versus Mode" />
            </nav>

            <div className="p-4 border-t border-pink-100/50">
              <NavItem href="/settings" icon={<Settings size={20} />} label="Paramètres" />

            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 md:ml-64 relative min-h-screen">
            {/* Header Mobile */}
            <div className="md:hidden p-4 bg-white/80 backdrop-blur sticky top-0 z-10 border-b border-pink-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="text-barbie-pink h-6 w-6" />
                <span className="font-bold text-barbie-pink">Barbie World</span>
              </div>
              {/* Mobile Menu Trigger would go here */}
            </div>

            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}

function NavItem({ href, icon, label, active = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link href={href} className={cn(
      "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
      active
        ? "bg-pink-50 text-barbie-pink shadow-sm font-medium ring-1 ring-pink-200"
        : "text-slate-500 hover:bg-white hover:text-barbie-pink hover:shadow-md hover:-translate-y-0.5"
    )}>
      <div className={cn("relative z-10 transition-transform duration-300 group-hover:scale-110", active && "scale-110")}>{icon}</div>
      <span className="relative z-10">{label}</span>
      {/* Hover Glint Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-shine" />
    </Link>
  )
}
