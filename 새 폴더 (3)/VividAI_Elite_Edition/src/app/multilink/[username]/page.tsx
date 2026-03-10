"use client";

import {
    ExternalLink,
    Instagram,
    Youtube,
    Twitter,
    Facebook,
    Globe,
    ShoppingCart
} from "lucide-react";

interface LinkItem {
    id: string;
    title: string;
    url: string;
    icon: string;
}

// Mock data based on username
const getMockLinks = (username: string): LinkItem[] => [
    { id: '1', title: '무선 블루투스 이어폰 특가', url: 'https://coupang.com/...', icon: 'shopping' },
    { id: '2', title: '자취생 필수템 에어프라이어', url: 'https://aliexpress.com/...', icon: 'shopping' },
    { id: '3', title: '내 인스타그램 구경가기', url: 'https://instagram.com/...', icon: 'instagram' },
    { id: '4', title: '유튜브 채널 구독하기', url: 'https://youtube.com/...', icon: 'youtube' },
];

export default function PublicMultiLinkPage({ params }: { params: { username: string } }) {
    const links = getMockLinks(params.username);
    const username = params.username || "User";

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-20 px-4">
            <div className="max-w-md w-full text-center mb-12">
                <div className="w-24 h-24 bg-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-black shadow-lg">
                    {username[0].toUpperCase()}
                </div>
                <h1 className="text-2xl font-bold text-gray-900 leading-tight">@{username}</h1>
                <p className="mt-2 text-gray-500 font-medium">나만 알고 싶은 꿀템 모음 🔥</p>
            </div>

            <div className="max-w-md w-full space-y-4">
                {links.map((link) => (
                    <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                                {link.icon === 'shopping' && <ShoppingCart className="w-5 h-5 text-blue-600" />}
                                {link.icon === 'instagram' && <Instagram className="w-5 h-5 text-pink-600" />}
                                {link.icon === 'youtube' && <Youtube className="w-5 h-5 text-red-600" />}
                                {!['shopping', 'instagram', 'youtube'].includes(link.icon) && <Globe className="w-5 h-5 text-gray-600" />}
                            </div>
                            <span className="font-bold text-gray-900 line-clamp-1">{link.title}</span>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-blue-600 transition-colors" />
                    </a>
                ))}
            </div>

            <footer className="mt-20 scale-90 opacity-40">
                <span className="text-2xl font-bold tracking-tight text-blue-600 flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
                    </div>
                    TOKTAK
                </span>
            </footer>
        </div>
    );
}
