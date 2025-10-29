import React, { useState, useEffect } from 'react';
import { UserPreferences, Recommendation } from '../types/movie';
import { RecommendationEngine } from '../services/recommendationEngine';
import { AnalyticsService } from '../services/analytics';
import { MovieCard } from './MovieCard';
import { BarChart } from './charts/BarChart';
import { PieChart } from './charts/PieChart';
import { ScatterPlot } from './charts/ScatterPlot';
import { MovieMap } from './MovieMap';
import { 
  TrendingUp, 
  Users, 
  Film, 
  BarChart3, 
  RefreshCw,
  Settings,
  Network
} from 'lucide-react';

interface DashboardProps {
  userPreferences: UserPreferences;
  onUpdatePreferences: (preferences: UserPreferences) => void;
}

export function Dashboard({ userPreferences, onUpdatePreferences }: DashboardProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [activeTab, setActiveTab] = useState('recommendations');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const recommendationEngine = new RecommendationEngine();
  const analyticsService = new AnalyticsService();

  useEffect(() => {
    refreshRecommendations();
  }, [userPreferences]);

  const refreshRecommendations = async () => {
    setIsRefreshing(true);
    // Simulate API delay for better UX
    setTimeout(() => {
      const newRecommendations = recommendationEngine.getRecommendations(userPreferences);
      setRecommendations(newRecommendations);
      setIsRefreshing(false);
    }, 1000);
  };

  const handleRateRecommendation = (movieId: number, rating: number) => {
    const updatedRatings = [
      ...userPreferences.ratings.filter(r => r.movieId !== movieId),
      { movieId, rating }
    ];
    
    const updatedPreferences: UserPreferences = {
      ...userPreferences,
      ratings: updatedRatings
    };
    
    onUpdatePreferences(updatedPreferences);
  };

  const genreStats = analyticsService.getGenreStats();
  const ratingDistribution = analyticsService.getRatingDistribution();
  const userClusters = analyticsService.getUserClusters(userPreferences);
  const trendingMovies = analyticsService.getTrendingMovies();
  const moviesByDecade = analyticsService.getMoviesByDecade();

  // Prepare chart data
  const genreChartData = genreStats.slice(0, 8).map((stat, index) => ({
    label: stat.genre,
    value: stat.count,
    color: `hsl(${(index * 45) % 360}, 70%, 60%)`
  }));

  const ratingChartData = ratingDistribution.map(dist => ({
    label: `${dist.rating}-${dist.rating + 1}`,
    value: dist.count
  }));

  const clusterScatterData = userClusters.map((cluster, index) => ({
    x: cluster.size,
    y: cluster.avgRating,
    label: `Cluster ${cluster.id}: ${cluster.preferences.join(', ')}`,
    color: `hsl(${(index * 72) % 360}, 60%, 60%)`
  }));

  const decadePieData = moviesByDecade.map((decade, index) => ({
    label: decade.decade,
    value: decade.count,
    color: `hsl(${(index * 40) % 360}, 65%, 55%)`
  }));

  const tabs = [
    { id: 'recommendations', label: 'Recommendations', icon: Film },
    { id: 'map', label: 'Movie Map', icon: Network },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'clusters', label: 'User Insights', icon: Users }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-700">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Movie Discovery Dashboard</h1>
              <p className="text-gray-300 mt-1">
                Personalized recommendations based on your preferences
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => onUpdatePreferences({ ratings: [], favoriteGenres: [], favoriteActors: [], favoriteDirectors: [] })}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center space-x-2"
              >
                <Settings className="w-4 h-4" />
                <span>Reset Preferences</span>
              </button>
              <button
                onClick={refreshRecommendations}
                disabled={isRefreshing}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-700">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 border-b-2 transition-colors flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Recommendations Tab */}
        {activeTab === 'recommendations' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Your Personalized Recommendations
              </h2>
              <span className="text-gray-400">
                {recommendations.length} movies found
              </span>
            </div>
            
            {isRefreshing ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                <span className="ml-3 text-gray-300">Analyzing your preferences...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {recommendations.map(rec => (
                  <MovieCard
                    key={rec.movie.id}
                    movie={rec.movie}
                    onRate={handleRateRecommendation}
                    userRating={userPreferences.ratings.find(r => r.movieId === rec.movie.id)?.rating}
                    showRecommendationInfo={{
                      score: rec.score,
                      reasons: rec.reasons,
                      type: rec.type
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Movie Map Tab */}
        {activeTab === 'map' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Interactive Movie Map</h2>
              <p className="text-gray-300">
                Explore movies positioned by similarity. Your liked movies glow, and recommendations are highlighted with connecting lines.
              </p>
            </div>
            
            <MovieMap 
              userPreferences={userPreferences}
              recommendations={recommendations}
            />
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-white mb-6">Movie Database Analytics</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <BarChart
                data={genreChartData}
                title="Most Popular Genres"
                showValues={true}
              />
              
              <BarChart
                data={ratingChartData}
                title="Rating Distribution"
                showValues={true}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <PieChart
                data={decadePieData}
                title="Movies by Decade"
              />
              
              <div className="bg-gray-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-6">Your Preference Summary</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-purple-400 font-semibold mb-2">Favorite Genres</h4>
                    <div className="flex flex-wrap gap-2">
                      {userPreferences.favoriteGenres.map(genre => (
                        <span key={genre} className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-blue-400 font-semibold mb-2">Favorite Actors</h4>
                    <div className="flex flex-wrap gap-2">
                      {userPreferences.favoriteActors.slice(0, 6).map(actor => (
                        <span key={actor} className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm">
                          {actor}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-green-400 font-semibold mb-2">Movies Rated</h4>
                    <span className="text-2xl font-bold text-white">{userPreferences.ratings.length}</span>
                    <span className="text-gray-400 ml-2">total ratings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Trends Tab */}
        {activeTab === 'trends' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-white mb-6">Trending Movies</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {trendingMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  userRating={userPreferences.ratings.find(r => r.movieId === movie.id)?.rating}
                />
              ))}
            </div>
          </div>
        )}

        {/* User Clusters Tab */}
        {activeTab === 'clusters' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-white mb-6">User Preference Clusters</h2>
            
            <ScatterPlot
              data={clusterScatterData}
              title="User Groups by Preferences"
              xLabel="Group Size"
              yLabel="Average Rating"
              width={600}
              height={400}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userClusters.map(cluster => (
                <div key={cluster.id} className="bg-gray-800 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">
                    User Group #{cluster.id}
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-gray-400">Preferences:</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {cluster.preferences.map(pref => (
                          <span key={pref} className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded-full">
                            {pref}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Group Size:</span>
                      <span className="text-white font-semibold">{cluster.size} users</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Avg Rating:</span>
                      <span className="text-white font-semibold">{cluster.avgRating.toFixed(1)}/5</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}