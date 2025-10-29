export interface Movie {
  id: number;
  title: string;
  genres: string[];
  director: string;
  actors: string[];
  year: number;
  rating: number;
  description: string;
  poster?: string;
  runtime: number;
}

export interface UserRating {
  movieId: number;
  rating: number;
}

export interface UserPreferences {
  ratings: UserRating[];
  favoriteGenres: string[];
  favoriteActors: string[];
  favoriteDirectors: string[];
}

export interface Recommendation {
  movie: Movie;
  score: number;
  reasons: string[];
  type: 'content' | 'collaborative' | 'hybrid';
}

export interface GenreStats {
  genre: string;
  count: number;
  avgRating: number;
}

export interface UserCluster {
  id: number;
  preferences: string[];
  size: number;
  avgRating: number;
}