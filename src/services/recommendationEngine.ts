import { Movie, UserPreferences, Recommendation, UserRating } from '../types/movie';
import { movieDatabase } from '../data/movies';

export class RecommendationEngine {
  // Content-based filtering: recommend movies based on user's genre/actor preferences
  private contentBasedRecommendations(preferences: UserPreferences): Recommendation[] {
    const recommendations: Recommendation[] = [];
    
    // Get movies user hasn't rated
    const ratedMovieIds = new Set(preferences.ratings.map(r => r.movieId));
    const unratedMovies = movieDatabase.filter(movie => !ratedMovieIds.has(movie.id));
    
    unratedMovies.forEach(movie => {
      let score = 0;
      const reasons: string[] = [];
      
      // Score based on genres
      const genreMatches = movie.genres.filter(genre => preferences.favoriteGenres.includes(genre));
      if (genreMatches.length > 0) {
        score += genreMatches.length * 0.4;
        reasons.push(`Matches your favorite genres: ${genreMatches.join(', ')}`);
      }
      
      // Score based on actors
      const actorMatches = movie.actors.filter(actor => preferences.favoriteActors.includes(actor));
      if (actorMatches.length > 0) {
        score += actorMatches.length * 0.3;
        reasons.push(`Features your favorite actors: ${actorMatches.join(', ')}`);
      }
      
      // Score based on directors
      if (preferences.favoriteDirectors.includes(movie.director)) {
        score += 0.3;
        reasons.push(`Directed by ${movie.director}, one of your favorites`);
      }
      
      // Boost score based on movie rating
      score += movie.rating * 0.1;
      
      if (score > 0.5) {
        recommendations.push({
          movie,
          score,
          reasons,
          type: 'content'
        });
      }
    });
    
    return recommendations.sort((a, b) => b.score - a.score);
  }

  // Collaborative filtering: recommend based on similar user ratings
  private collaborativeRecommendations(preferences: UserPreferences): Recommendation[] {
    const recommendations: Recommendation[] = [];
    
    if (preferences.ratings.length === 0) return recommendations;
    
    // Simulate other users' preferences based on rated movies
    const similarUsers = this.findSimilarUsers(preferences);
    const ratedMovieIds = new Set(preferences.ratings.map(r => r.movieId));
    
    // Aggregate recommendations from similar users
    const movieScores = new Map<number, { score: number; reasons: string[] }>();
    
    similarUsers.forEach(user => {
      user.ratings.forEach(rating => {
        if (!ratedMovieIds.has(rating.movieId) && rating.rating >= 4) {
          const movie = movieDatabase.find(m => m.id === rating.movieId);
          if (movie) {
            const currentScore = movieScores.get(rating.movieId) || { score: 0, reasons: [] };
            currentScore.score += rating.rating * 0.2;
            currentScore.reasons.push(`Users with similar taste rated this ${rating.rating}/5`);
            movieScores.set(rating.movieId, currentScore);
          }
        }
      });
    });
    
    movieScores.forEach((data, movieId) => {
      const movie = movieDatabase.find(m => m.id === movieId);
      if (movie && data.score > 0.5) {
        recommendations.push({
          movie,
          score: data.score,
          reasons: data.reasons,
          type: 'collaborative'
        });
      }
    });
    
    return recommendations.sort((a, b) => b.score - a.score);
  }

  // Find users with similar preferences (simulated)
  private findSimilarUsers(preferences: UserPreferences): { ratings: UserRating[] }[] {
    // Simulate similar users based on the current user's ratings
    const similarUsers: { ratings: UserRating[] }[] = [];
    
    // Create synthetic similar users based on user's preferences
    for (let i = 0; i < 3; i++) {
      const syntheticRatings: UserRating[] = [];
      
      // Add some of the user's ratings with slight variations
      preferences.ratings.forEach(userRating => {
        if (Math.random() > 0.3) { // 70% chance to include each rating
          syntheticRatings.push({
            movieId: userRating.movieId,
            rating: Math.max(1, Math.min(5, userRating.rating + (Math.random() - 0.5)))
          });
        }
      });
      
      // Add some additional movies based on genre preferences
      const additionalMovies = movieDatabase
        .filter(movie => !preferences.ratings.some(r => r.movieId === movie.id))
        .filter(movie => movie.genres.some(genre => preferences.favoriteGenres.includes(genre)))
        .slice(0, 5);
        
      additionalMovies.forEach(movie => {
        syntheticRatings.push({
          movieId: movie.id,
          rating: Math.max(3, Math.min(5, movie.rating * 0.6 + Math.random()))
        });
      });
      
      similarUsers.push({ ratings: syntheticRatings });
    }
    
    return similarUsers;
  }

  // Hybrid recommendation combining both approaches
  public getRecommendations(preferences: UserPreferences): Recommendation[] {
    const contentRecs = this.contentBasedRecommendations(preferences);
    const collabRecs = this.collaborativeRecommendations(preferences);
    
    // Merge and deduplicate recommendations
    const allRecs = new Map<number, Recommendation>();
    
    // Add content-based recommendations
    contentRecs.forEach(rec => {
      allRecs.set(rec.movie.id, rec);
    });
    
    // Merge collaborative recommendations
    collabRecs.forEach(rec => {
      const existing = allRecs.get(rec.movie.id);
      if (existing) {
        // Combine scores and reasons for hybrid recommendation
        existing.score = (existing.score + rec.score) / 2;
        existing.reasons = [...existing.reasons, ...rec.reasons];
        existing.type = 'hybrid';
      } else {
        allRecs.set(rec.movie.id, rec);
      }
    });
    
    return Array.from(allRecs.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Return top 10 recommendations
  }
}