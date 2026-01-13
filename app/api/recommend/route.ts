import { NextRequest, NextResponse } from 'next/server';
import { Answer, RecommendationResponse, TMDBResult, Recommendation } from '@/lib/types';
import { QUESTIONS } from '@/lib/questions';
import { getRecommendations } from '@/lib/tmdb';

// GENRE MAPPING (simplified for demo)
const MOVIE_GENRES: Record<string, number> = {
    action: 28,
    adventure: 12,
    animation: 16,
    comedy: 35,
    crime: 80,
    documentary: 99,
    drama: 18,
    family: 10751,
    fantasy: 14,
    history: 36,
    horror: 27,
    music: 10402,
    mystery: 9648,
    romance: 10749,
    scifi: 878,
    thriller: 53,
    war: 10752,
    western: 37,
};

const TV_GENRES: Record<string, number> = {
    action: 10759,
    animation: 16,
    comedy: 35,
    crime: 80,
    documentary: 99,
    drama: 18,
    family: 10751,
    kids: 10762,
    mystery: 9648,
    news: 10763,
    reality: 10764,
    scifi: 10765,
    soap: 10766,
    talk: 10767,
    war: 10768,
    western: 37,
};

function getAnswerValue(answers: Answer[], key: string): string | string[] | undefined {
    const qId = QUESTIONS.find(q => q.key === key)?.id;
    if (qId === undefined) return undefined;
    const ans = answers.find(a => a.questionId === qId);
    if (!ans) return undefined;

    // Find option to get the logic value
    const options = QUESTIONS.find(q => q.id === qId)?.options;
    if (!options) return undefined;

    // Multi select
    if (Array.isArray(ans.selectedOptionIds)) {
        if (ans.selectedOptionIds.length > 1) {
            return ans.selectedOptionIds.map(oId => options.find(o => o.id === oId)?.value as string);
        }
        return options.find(o => o.id === ans.selectedOptionIds[0])?.value as string;
    }
    return undefined;
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const answers: Answer[] = body.answers;

        if (!answers) {
            return NextResponse.json({ error: 'No answers provided' }, { status: 400 });
        }

        // 1. EXTRACT PREFERENCES
        const format = getAnswerValue(answers, 'format') as 'movie' | 'tv' | 'surprise' || 'surprise';
        const language = getAnswerValue(answers, 'language') as string || 'en'; // default to english
        const feeling = getAnswerValue(answers, 'feeling') as string;
        // const battery = getAnswerValue(answers, 'battery');
        // const boundaries = getAnswerValue(answers, 'boundaries'); // array of values
        const outputStyle = getAnswerValue(answers, 'output') as string || 'single';

        // 2. MAP FEELING TO GENRES
        const targetGenres: number[] = [];
        const genreMap = format === 'tv' ? TV_GENRES : MOVIE_GENRES;

        switch (feeling) {
            case 'feel_good': targetGenres.push(genreMap.family, genreMap.romance); break;
            case 'comedy': targetGenres.push(genreMap.comedy); break;
            case 'action_thriller': targetGenres.push(genreMap.action, genreMap.thriller); break;
            case 'mind_bending': targetGenres.push(genreMap.scifi, genreMap.mystery); break;
            case 'emotional': targetGenres.push(genreMap.drama); break;
            case 'dark': targetGenres.push(genreMap.crime, genreMap.horror); break;
            default: targetGenres.push(genreMap.comedy); // Default fallback
        }

        // 3. FETCH CANDIDATES
        const rawResults = await getRecommendations(format, targetGenres, language);

        // 4. FILTER / RANK (Simplified)
        // In a real app, we would apply heavy filtering based on 'boundaries' (e.g. exclude horror if 'horror' is in boundaries)
        // For now, we utilize the API results directly but we could sort them.

        // 5. DIAGNOSIS GENERATION
        const diagnosisText = getDiagnosis(feeling, format);

        // 6. FORMAT RESPONSE
        const limit = outputStyle === 'multiple' ? 3 : 1;
        const finalRecs = rawResults.slice(0, limit).map(item => transformToRec(item));

        const response: RecommendationResponse = {
            diagnosis: { text: diagnosisText },
            recommendations: finalRecs
        };

        return NextResponse.json(response);

    } catch (error) {
        console.error('Recommendation API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

function getDiagnosis(feeling: string, format: string): string {
    const type = format === 'tv' ? 'marathon' : 'feature';
    if (feeling === 'feel_good') return `Prescribing a warm ${type} hug.`;
    if (feeling === 'comedy') return `Diagnosis: Acute seriousness. Treatment: Laughter.`;
    if (feeling === 'action_thriller') return `Heart rate too stable. Let's fix that.`;
    if (feeling === 'mind_bending') return `Prepare your brain. It's about to get pretzelled.`;
    if (feeling === 'emotional') return `Sometimes you just need a good cry. Safe space.`;
    if (feeling === 'dark') return `Venturing into the void. Brave choice.`;
    return `Here is exactly what you need.`;
}

function transformToRec(item: TMDBResult): Recommendation {
    return {
        id: item.id,
        title: item.title || item.name || 'Unknown Title',
        year: (item.release_date || item.first_air_date || '').split('-')[0] || 'N/A',
        poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '/poster-placeholder.png',
        rating: Math.round(item.vote_average * 10) / 10,
        reason: 'Because it matches your vibe perfectly.', // Dynamic generation would go here
        type: (item.media_type as 'movie' | 'tv') || 'movie',
        overview: item.overview
    };
}
