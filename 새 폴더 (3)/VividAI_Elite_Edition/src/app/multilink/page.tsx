"use client";

import {
    Plus,
    GripVertical,
    Trash2,
    ExternalLink,
    Save,
    Copy,
    Check
} from "lucide-react";
import { useState } from "react";

interface LinkItem {
    id: string;
    title: string;
    url: string;
}

export default function MultiLinkEditor() {
    const [links, setLinks] = useState<LinkItem[]>([
        { id: '1', title: '무선 블루투스 이어폰 특가', url: 'https://coupang.com/...' },
        { id: '2', title: '자취생 필수템 에어프라이어', url: 'https://aliexpress.com/...' },
    ]);
    const [copied, setCopied] = useState(false);

    const handleAddLink = () => {
        const newLink = {
            id: Math.random().toString(36).substr(2, 9),
            title: "",
            url: "",
        };
        setLinks([...links, newLink]);
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(`${window.location.origin}/multilink/my-profile`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex-1 bg-white p-12">
            <div className="max-w-4xl mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">멀티링크 관리</h1>
                        <p className="text-gray-500 font-medium">제휴 마케팅 링크들을 모아 나만의 페이지를 만드세요.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleCopyLink}
                            className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all"
                        >
                            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            내 페이지 링크 복사
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-md hover:bg-blue-700 transition-all">
                            <Save className="w-4 h-4" />
                            저장하기
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Editor Section */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-gray-900">링크 목록</h2>
                            <button
                                onClick={handleAddLink}
                                className="flex items-center gap-1.5 text-blue-600 text-sm font-bold hover:underline"
                            >
                                <Plus className="w-4 h-4" />
                                새 링크 추가
                            </button>
                        </div>

                        <div className="space-y-4">
                            {links.map((link, index) => (
                                <div key={link.id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex gap-4 animate-in slide-in-from-left-2 duration-300">
                                    <div className="flex items-center text-gray-300 cursor-grab">
                                        <GripVertical className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 space-y-3">
                                        <input
                                            type="text"
                                            placeholder="제목을 입력하세요"
                                            value={link.title}
                                            onChange={(e) => {
                                                const newLinks = [...links];
                                                newLinks[index].title = e.target.value;
                                                setLinks(newLinks);
                                            }}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-sm font-bold text-gray-900 outline-none focus:border-blue-200 transition-colors"
                                        />
                                        <input
                                            type="text"
                                            placeholder="URL을 입력하세요 (제휴 마케팅 링크)"
                                            value={link.url}
                                            onChange={(e) => {
                                                const newLinks = [...links];
                                                newLinks[index].url = e.target.value;
                                                setLinks(newLinks);
                                            }}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-sm font-medium text-gray-500 outline-none focus:border-blue-200 transition-colors"
                                        />
                                    </div>
                                    <button className="p-2 h-fit text-gray-300 hover:text-red-500 transition-colors">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Preview Section */}
                    <div className="hidden lg:block">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">미리보기 (Mobile)</h2>
                        <div className="w-[320px] aspect-[9/18] mx-auto border-[8px] border-gray-900 rounded-[3rem] bg-gray-50 overflow-hidden shadow-2xl relative">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl z-20" />
                            <div className="p-8 flex flex-col items-center">
                                <div className="w-16 h-16 bg-blue-600 rounded-full mb-4 flex items-center justify-center text-white text-xl font-black shadow-md">
                                    M
                                </div>
                                <h3 className="font-bold text-gray-900">@my-profile</h3>
                                <div className="mt-8 w-full space-y-3">
                                    {links.map((link) => (
                                        <div key={link.id} className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm flex items-center justify-between text-[10px] font-bold">
                                            <span className="truncate max-w-[140px]">{link.title || "제목 없음"}</span>
                                            <ExternalLink className="w-3 h-3 text-gray-300" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
