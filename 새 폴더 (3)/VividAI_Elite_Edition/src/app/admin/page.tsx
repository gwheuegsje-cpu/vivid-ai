"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Zap, User, Search, Save, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
    const [email, setEmail] = useState("");
    const [profiles, setProfiles] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchProfiles = async () => {
        setIsLoading(true);
        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .ilike("email", `%${searchTerm}%`);

        if (!error && data) setProfiles(data);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchProfiles();
    }, []);

    const handleUpdateCredit = async (id: string, newCredits: number) => {
        const { error } = await supabase
            .from("profiles")
            .update({ credits: newCredits })
            .eq("id", id);

        if (error) alert("업데이트 중 오류가 발생했습니다: " + error.message);
        else {
            alert("크레딧이 업데이트되었습니다.");
            fetchProfiles();
        }
    };

    return (
        <div className="flex-1 bg-[#050505] p-10 lg:p-16 text-white min-h-screen">
            <div className="max-w-5xl mx-auto">
                <header className="mb-12 flex items-center justify-between gap-6">
                    <div className="space-y-2">
                        <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest mb-4">
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Return Home
                        </Link>
                        <h1 className="text-4xl font-black text-white tracking-tighter">Vivid Admin</h1>
                        <p className="text-gray-400 font-medium">유저 크레딧 및 시스템 상태를 관리합니다. (테스트용)</p>
                    </div>
                </header>

                <div className="glass rounded-[2rem] p-8 border border-white/5 mb-10">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="flex-1 relative">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="유저 이메일로 검색..."
                                className="w-full pl-14 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-[#00E5FF]/50 transition-all font-bold"
                            />
                        </div>
                        <button
                            onClick={fetchProfiles}
                            className="bg-white text-black px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                        >
                            Search
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-white/5 text-[11px] font-black uppercase tracking-[0.2em] text-gray-500">
                                    <th className="pb-6 px-4">User Email</th>
                                    <th className="pb-6 px-4">Current Credits</th>
                                    <th className="pb-6 px-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {profiles.map((profile) => (
                                    <tr key={profile.id} className="group hover:bg-white/[0.02] transition-colors">
                                        <td className="py-6 px-4 font-bold text-gray-300">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                                                    <User className="w-4 h-4 text-gray-500" />
                                                </div>
                                                {profile.email || "Unknown User"}
                                            </div>
                                        </td>
                                        <td className="py-6 px-4 font-black text-white text-lg">
                                            <div className="flex items-center gap-2">
                                                <Zap className="w-4 h-4 text-[#00E5FF] neon-glow fill-[#00E5FF]" />
                                                {profile.credits}
                                            </div>
                                        </td>
                                        <td className="py-6 px-4">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    defaultValue={profile.credits}
                                                    className="w-24 bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none font-bold"
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            handleUpdateCredit(profile.id, parseInt(e.currentTarget.value));
                                                        }
                                                    }}
                                                />
                                                <button
                                                    onClick={(e) => {
                                                        const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                                        handleUpdateCredit(profile.id, parseInt(input.value));
                                                    }}
                                                    className="p-2 border border-[#7B2CBF]/30 bg-[#7B2CBF]/10 text-[#00E5FF] rounded-lg hover:bg-[#7B2CBF]/20 transition-all"
                                                >
                                                    <Save className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {profiles.length === 0 && !isLoading && (
                            <div className="py-20 text-center text-gray-500 font-bold uppercase tracking-widest text-xs">
                                No users found.
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="glass p-8 rounded-[2rem] border border-white/5 space-y-4">
                        <div className="flex items-center gap-3 text-[#00E5FF]">
                            <Zap className="w-5 h-5 fill-[#00E5FF]" />
                            <h3 className="text-xl font-black uppercase tracking-tight">Rapid Credit Injector</h3>
                        </div>
                        <p className="text-sm text-gray-500 font-medium leading-relaxed">자신의 계정에 빠르게 9999 크레딧을 추가합니다.</p>
                        <div className="flex gap-4 pt-4">
                            <input
                                type="text"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="내 이메일 입력..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none font-bold placeholder:text-gray-700"
                            />
                            <button
                                onClick={async () => {
                                    if (!email) return;
                                    const { error } = await supabase
                                        .from("profiles")
                                        .update({ credits: 9999 })
                                        .eq("email", email);
                                    if (!error) alert("크레딧 충전 완료!");
                                    else alert("이메일을 확인해주세요.");
                                }}
                                className="bg-[#7B2CBF] text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:brightness-110 shadow-lg purple-glow"
                            >
                                Inject 9999
                            </button>
                        </div>
                    </div>

                    <div className="glass p-8 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center text-center space-y-4 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-gray-500" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-lg font-black uppercase tracking-tight">System Status</h3>
                            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Global AI Nodes: Normal</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
