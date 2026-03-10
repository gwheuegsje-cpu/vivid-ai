import { NextRequest, NextResponse } from 'next/server';

const USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edge/120.0.0.0 Safari/537.36'
];

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const { url } = await req.json();

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 });
        }

        const axios = (await import('axios')).default;
        const cheerio = await import('cheerio');

        const randomUserAgent = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];

        const { data: html } = await axios.get(url, {
            headers: {
                'User-Agent': randomUserAgent,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache',
                'Referer': 'https://www.google.com/',
            },
            timeout: 5000,
        });

        const $ = cheerio.load(html);

        // 1. Prioritize Open Graph Tags
        let title = $('meta[property="og:title"]').attr('content') ||
            $('meta[name="twitter:title"]').attr('content');

        let image = $('meta[property="og:image"]').attr('content') ||
            $('meta[name="twitter:image"]').attr('content');

        // 2. Fallbacks for Title
        if (!title) {
            title = $('title').text() ||
                $('h1').first().text() ||
                '제목을 찾을 수 없습니다';
        }

        // 3. Fallbacks for Image (Basic heuristic for e-commerce)
        if (!image) {
            // Find the most likely product image
            image = $('#main-image').attr('src') ||
                $('.product-image').attr('src') ||
                $('img').first().attr('src') || '';
        }

        // Clean up whitespace
        title = title.trim();

        return NextResponse.json({ title, image });
    } catch (error: any) {
        console.error('Scraping error:', error.message);
        const status = error.response?.status || 500;
        const message = status === 403 ? '접근이 거부되었습니다 (봇 차단). 다시 시도해 주세요.' : '상품 정보를 가져오지 못했습니다.';

        return NextResponse.json({ error: message }, { status });
    }
}
