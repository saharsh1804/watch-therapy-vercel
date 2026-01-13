export type MediaType = 'movie' | 'tv' | 'surprise';

export interface QuestionOption {
  id: string;
  text: string;
  response: string; // The "Therapist" one-liner
  value?: string | string[]; // The value used for logic
}

export interface Question {
  id: number;
  key: string; // "feeling", "language", etc.
  text: string;
  type: 'single' | 'multi';
  maxSelections?: number;
  options: QuestionOption[];
}

export type Answer = {
  questionId: number;
  selectedOptionIds: string[];
};

export interface TMDBResult {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids: number[];
  media_type?: string;
}

export interface Recommendation {
  id: number;
  title: string;
  year: string;
  poster: string;
  rating: number;
  reason: string;
  type: 'movie' | 'tv';
  overview: string;
}

export interface Diagnosis {
  text: string;
}

export interface RecommendationResponse {
  diagnosis: Diagnosis;
  recommendations: Recommendation[];
}
