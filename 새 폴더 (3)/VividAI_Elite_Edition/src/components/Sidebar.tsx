"use client";

import {
    Home,
    FileText,
    Link2,
    MessageCircle,
    BookOpen,
    CreditCard,
    HeadphonesIcon,
    Bell,
    UserCircle,
    Zap
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
    { name: "AI 캠페인", href: "/", icon: Home },
    { name: "에셋 라이브러리", href: "/contents", icon: FileText },
    { name: "멀티링크", href: "/multilink", icon: Link2 },
];

const secondaryNavigation = [
    { name: "파트너십", href: "/follow", icon: MessageCircle },
    { name: "사용 가이드", href: "/guide", icon: BookOpen },
    { name: "구독 플랜", href: "/pricing", icon: CreditCard, badge: "PRO" },
    { name: "기술 지원", href: "/support", icon: HeadphonesIcon },
    { name: "시스템 알림", href: "/notifications", icon: Bell },
    { name: "내 프로필", href: "/login", icon: UserCircle },
];

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function Sidebar() {
    const pathname = usePathname();
    const [credits, setCredits] = useState<number | null>(null);

    useEffect(() => {
        const fetchCredits = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase
                    .from("profiles")
                    .select("credits")
                    .eq("id", user.id)
                    .single();
                if (data) setCredits(data.credits);
            }
        };

        fetchCredits();

        // Subscribe to real-time updates for credits
        const channel = supabase
            .channel('profile_updates')
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, (payload) => {
                setCredits(payload.new.credits);
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <div className="flex h-full w-64 flex-col border-r border-white/10 bg-[#050505] px-6">
            <div className="flex h-24 items-center">
                <span className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
                    <div className="w-9 h-9 bg-gradient-to-br from-[#7B2CBF] to-[#00E5FF] rounded-xl flex items-center justify-center purple-glow">
                        <Zap className="w-5 h-5 text-white fill-white" />
                    </div>
                    VIVID AI
                </span>
            </div>

            <nav className="flex flex-1 flex-col pb-8">
                <ul role="list" className="flex flex-1 flex-col gap-y-8">
                    <li className="px-4 py-5 mt-2 glass rounded-2xl relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-[#00E5FF] opacity-50" />
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-black text-[#00E5FF] uppercase tracking-[0.2em]">Power Balance</span>
                            <Zap className="w-3.5 h-3.5 text-[#00E5FF] neon-glow" />
                        </div>
                        <div className="flex items-baseline gap-1.5 mb-3">
                            <span className="text-3xl font-black text-white">{credits !== null ? credits : "--"}</span>
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">credits</span>
                        </div>
                        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-4">
                            <div
                                className="bg-gradient-to-r from-[#7B2CBF] to-[#00E5FF] h-full shadow-[0_0_10px_rgba(0,229,255,0.5)] transition-all duration-1000"
                                style={{ width: `${Math.min((credits || 0) / 100 * 100, 100)}%` }}
                            />
                        </div>
                        <Link href="/pricing" className="block text-center py-2.5 bg-white text-black rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                            Upgrade Now
                        </Link>
                    </li>
                    <li>
                        <ul role="list" className="-mx-2 space-y-2">
                            {navigation.map((item) => (
                                <li key={item.name}>
                                    <Link
                                        href={item.href}
                                        className={`
                                            group flex gap-x-3 rounded-xl p-2.5 text-sm font-bold transition-all
                                            ${pathname === item.href
                                                ? "bg-white/5 text-[#00E5FF] border border-white/10"
                                                : "text-gray-400 hover:text-white hover:bg-white/5"}
                                        `}
                                    >
                                        <item.icon
                                            className={`h-5 w-5 shrink-0 ${pathname === item.href ? "text-[#00E5FF] neon-glow" : "text-gray-500 group-hover:text-white"}`}
                                            aria-hidden="true"
                                        />
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </li>

                    <li className="mt-auto">
                        <ul role="list" className="-mx-2 space-y-1.5">
                            {secondaryNavigation.map((item) => (
                                <li key={item.name}>
                                    <Link
                                        href={item.href}
                                        className="group flex gap-x-3 rounded-xl p-2.5 text-[13px] font-bold text-gray-500 hover:text-white hover:bg-white/5 transition-all"
                                    >
                                        <item.icon
                                            className="h-5 w-5 shrink-0 text-gray-600 group-hover:text-white transition-colors"
                                            aria-hidden="true"
                                        />
                                        {item.name}
                                        {item.badge && (
                                            <span className="ml-auto inline-flex items-center rounded-lg bg-[#7B2CBF] px-2 py-0.5 text-[10px] font-black text-white purple-glow">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </li>
                </ul>
            </nav>
        </div>
    );
}
