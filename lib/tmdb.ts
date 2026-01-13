import { TMDBResult } from './types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

// Mock data for fallback when API fails or no key is present
const FALLBACK_RECOMMENDATIONS: TMDBResult[] = [
    {
        id: 1,
        title: '3 Idiots',
        overview: 'In college, Farhan and Raju form a great bond with Rancho due to his refreshing outlook. Years later, a bet gives them a chance to look for their long-lost friend whose existence seems rather elusive.',
        poster_path: '/66A9MqXOyVFCssolGs0mDAThQ5n.jpg',
        backdrop_path: '/u7kuUaySqXBVAtqEl9leZmyqUR6.jpg',
        vote_average: 8.8,
        release_date: '2009-12-23',
        genre_ids: [35, 18],
        media_type: 'movie'
    },
    {
        id: 2,
        name: 'Ted Lasso',
        overview: 'Ted Lasso, an American football coach, moves to England when he’s hired to manage a soccer team—despite having no experience. With cynical players and a doubtful town, will he get them to see the Ted Lasso Way?',
        poster_path: '/93FmjeE23jKRod7uNLRu21uJ55P.jpg',
        backdrop_path: '/2d27Y8eT8b5YmYx7c5Xk4Z9if4.jpg',
        vote_average: 8.5,
        first_air_date: '2020-08-14',
        genre_ids: [35, 18],
        media_type: 'tv'
    },
    {
        id: 3,
        title: 'Knives Out',
        overview: 'When renowned crime novelist Harlan Thrombey is found dead at his estate just after his 85th birthday, the inquisitive and debonair Detective Benoit Blanc is mysteriously enlisted to investigate.',
        poster_path: '/pThyQovXQrw2m0s9x827F2fiqMN.jpg',
        backdrop_path: '/vVpEOvdxV9suDGNy7WD7u9jPqF0.jpg',
        vote_average: 7.9,
        release_date: '2019-11-27',
        genre_ids: [35, 80, 9648],
        media_type: 'movie'
    }
];

// Helper to fetch from TMDB
async function fetchTMDB(endpoint: string, params: Record<string, string> = {}) {
    if (!API_KEY) return null;

    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', API_KEY);
    Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

    try {
        const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error(`TMDB Error: ${res.status}`);
        return await res.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

export async function getRecommendations(
    type: 'movie' | 'tv' | 'surprise',
    genres: number[],
    language: string,
    minVote: number = 7
): Promise<TMDBResult[]> {
    const mediaType = type === 'surprise' ? 'movie' : type; // Default to movie for surprise discovery

    // Construct a discovery query
    // We will try to fetch "discover" results
    const params: Record<string, string> = {
        sort_by: 'popularity.desc',
        'vote_average.gte': minVote.toString(),
        'vote_count.gte': '100', // Ensure some credibility
        with_genres: genres.join(','),
    };

    if (language !== 'mix' && language !== 'surprise') {
        params.with_original_language = language;
    }

    // First try: Discover
    let data = await fetchTMDB(`/discover/${mediaType}`, params);

    // If no results or error, try trending as backup
    if (!data || !data.results || data.results.length === 0) {
        data = await fetchTMDB(`/trending/${mediaType}/week`);
    }

    // If still nothing (API key missing or network fail), return fallback
    if (!data || !data.results) {
        return FALLBACK_RECOMMENDATIONS;
    }

    return data.results.map((item: any) => ({ ...item, media_type: mediaType }));
}

export async function getMultiSearch(query: string) {
    // Implementation needed only if we supported search, but for recommendation we use discover
    return [];
}
