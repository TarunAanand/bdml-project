import { Movie, GenreStats, UserCluster, UserPreferences } from '../types/movie';
import { movieDatabase } from '../data/movies';

export class AnalyticsService {
  // Analyze genre distribution and average ratings
  public getGenreStats(): GenreStats[] {
    const genreMap = new Map<string, { count: number; totalRating: number }>();
    
    movieDatabase.forEach(movie => {
      movie.genres.forEach(genre => {
        const stats = genreMap.get(genre) || { count: 0, totalRating: 0 };
        stats.count += 1;
        stats.totalRating += movie.rating;
        genreMap.set(genre, stats);
      });
    });
    
    return Array.from(genreMap.entries()).map(([genre, stats]) => ({
      genre,
      count: stats.count,
      avgRating: stats.totalRating / stats.count
    })).sort((a, b) => b.count - a.count);
  }

  // Get rating distribution
  public getRatingDistribution(): { rating: number; count: number }[] {
    const ratingBuckets = new Map<number, number>();
    
    movieDatabase.forEach(movie => {
      const bucket = Math.floor(movie.rating);
      ratingBuckets.set(bucket, (ratingBuckets.get(bucket) || 0) + 1);
    });
    
    return Array.from(ratingBuckets.entries())
      .map(([rating, count]) => ({ rating, count }))
      .sort((a, b) => a.rating - b.rating);
  }

  // Simulate user clusters based on preferences
  public getUserClusters(userPreferences: UserPreferences): UserCluster[] {
    const clusters: UserCluster[] = [
      {
        id: 1,
        preferences: ["Action", "Adventure", "Sci-Fi"],
        size: 245,
        avgRating: 4.2
      },
      {
        id: 2,
        preferences: ["Drama", "Romance"],
        size: 189,
        avgRating: 4.1
      },
      {
        id: 3,
        preferences: ["Crime", "Thriller"],
        size: 156,
        avgRating: 4.3
      },
      {
        id: 4,
        preferences: ["Comedy", "Drama"],
        size: 134,
        avgRating: 3.9
      },
      {
        id: 5,
        preferences: ["Sci-Fi", "Drama"],
        size: 98,
        avgRating: 4.4
      }
    ];

    // Identify user's cluster based on their preferences
    if (userPreferences.favoriteGenres.length > 0) {
      clusters.forEach(cluster => {
        const overlap = cluster.preferences.filter(pref => 
          userPreferences.favoriteGenres.includes(pref)
        ).length;
        
        if (overlap > 0) {
          cluster.size += 1; // User joins this cluster
        }
      });
    }
    
    return clusters;
  }

  // Get trending movies (highest rated recent movies)
  public getTrendingMovies(): Movie[] {
    return movieDatabase
      .filter(movie => movie.year >= 2015)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 10);
  }

  // Get movies by decade
  public getMoviesByDecade(): { decade: string; count: number; avgRating: number }[] {
    const decades = new Map<string, { count: number; totalRating: number }>();
    
    movieDatabase.forEach(movie => {
      const decade = `${Math.floor(movie.year / 10) * 10}s`;
      const stats = decades.get(decade) || { count: 0, totalRating: 0 };
      stats.count += 1;
      stats.totalRating += movie.rating;
      decades.set(decade, stats);
    });
    
    return Array.from(decades.entries()).map(([decade, stats]) => ({
      decade,
      count: stats.count,
      avgRating: stats.totalRating / stats.count
    })).sort((a, b) => a.decade.localeCompare(b.decade));
  }
}