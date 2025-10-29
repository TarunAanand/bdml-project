import React from 'react';
import { Star, Clock } from 'lucide-react';
import { Movie } from '../types/movie';

interface MovieCardProps {
  movie: Movie;
  onRate?: (movieId: number, rating: number) => void;
  userRating?: number;
  showRecommendationInfo?: {
    score: number;
    reasons: string[];
    type: 'content' | 'collaborative' | 'hybrid';
  };
}

export function MovieCard({ movie, onRate, userRating, showRecommendationInfo }: MovieCardProps) {
  const [hoveredRating, setHoveredRating] = React.useState<number | null>(null);

  const handleRatingClick = (rating: number) => {
    if (onRate) {
      onRate(movie.id, rating);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'content': return 'text-blue-400';
      case 'collaborative': return 'text-green-400';
      case 'hybrid': return 'text-purple-400';
      default: return 'text-gray-400';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'content': return 'Content Match';
      case 'collaborative': return 'Community Pick';
      case 'hybrid': return 'Perfect Match';
      default: return '';
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300 hover:scale-105 hover:shadow-2xl border border-gray-700">
      {/* Movie Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-1">{movie.title}</h3>
          <p className="text-gray-400 text-sm">{movie.year} • {movie.director}</p>
        </div>
        <div className="flex items-center space-x-2 text-yellow-400">
          <Star className="w-4 h-4 fill-current" />
          <span className="font-semibold">{movie.rating}</span>
        </div>
      </div>

      {/* Genres */}
      <div className="flex flex-wrap gap-2 mb-4">
        {movie.genres.map(genre => (
          <span
            key={genre}
            className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded-full"
          >
            {genre}
          </span>
        ))}
      </div>

      {/* Runtime */}
      <div className="flex items-center text-gray-400 text-sm mb-4">
        <Clock className="w-4 h-4 mr-1" />
        <span>{movie.runtime} min</span>
      </div>

      {/* Description */}
      <p className="text-gray-300 text-sm mb-4 line-clamp-3">{movie.description}</p>

      {/* Actors */}
      <div className="text-xs text-gray-400 mb-4">
        <strong>Cast:</strong> {movie.actors.join(', ')}
      </div>

      {/* Recommendation Info */}
      {showRecommendationInfo && (
        <div className="mb-4 p-3 bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-semibold ${getTypeColor(showRecommendationInfo.type)}`}>
              {getTypeLabel(showRecommendationInfo.type)}
            </span>
            <span className="text-sm text-gray-400">
              Score: {(showRecommendationInfo.score * 100).toFixed(0)}%
            </span>
          </div>
          <div className="space-y-1">
            {showRecommendationInfo.reasons.slice(0, 2).map((reason, index) => (
              <p key={index} className="text-xs text-gray-300">• {reason}</p>
            ))}
          </div>
        </div>
      )}

      {/* Rating Interface */}
      {onRate && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">Rate this movie:</span>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map(rating => (
              <button
                key={rating}
                onClick={() => handleRatingClick(rating)}
                onMouseEnter={() => setHoveredRating(rating)}
                onMouseLeave={() => setHoveredRating(null)}
                className="p-1 rounded hover:bg-gray-700 transition-colors"
              >
                <Star
                  className={`w-4 h-4 ${
                    (hoveredRating && rating <= hoveredRating) || 
                    (userRating && rating <= userRating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-500'
                  } transition-colors`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {userRating && !onRate && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">Your rating:</span>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map(rating => (
              <Star
                key={rating}
                className={`w-4 h-4 ${
                  rating <= userRating
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-500'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}