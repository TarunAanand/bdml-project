import React, { useState } from 'react';
import { UserPreferences } from '../types/movie';
import { movieDatabase, getAllGenres, getAllActors, getAllDirectors } from '../data/movies';
import { MovieCard } from './MovieCard';
import { ChevronRight, Star } from 'lucide-react';

interface UserOnboardingProps {
  onComplete: (preferences: UserPreferences) => void;
}

export function UserOnboarding({ onComplete }: UserOnboardingProps) {
  const [step, setStep] = useState(1);
  const [ratings, setRatings] = useState<{ [key: number]: number }>({});
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>([]);
  const [favoriteActors, setFavoriteActors] = useState<string[]>([]);
  const [favoriteDirectors, setFavoriteDirectors] = useState<string[]>([]);

  const sampleMovies = movieDatabase.slice(0, 8);
  const allGenres = getAllGenres();
  const allActors = getAllActors();
  const allDirectors = getAllDirectors();

  const handleRating = (movieId: number, rating: number) => {
    setRatings(prev => ({ ...prev, [movieId]: rating }));
  };

  const toggleGenre = (genre: string) => {
    setFavoriteGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const toggleActor = (actor: string) => {
    setFavoriteActors(prev => 
      prev.includes(actor) 
        ? prev.filter(a => a !== actor)
        : [...prev, actor]
    );
  };

  const toggleDirector = (director: string) => {
    setFavoriteDirectors(prev => 
      prev.includes(director) 
        ? prev.filter(d => d !== director)
        : [...prev, director]
    );
  };

  const handleComplete = () => {
    const userRatings = Object.entries(ratings).map(([movieId, rating]) => ({
      movieId: parseInt(movieId),
      rating
    }));

    const preferences: UserPreferences = {
      ratings: userRatings,
      favoriteGenres,
      favoriteActors,
      favoriteDirectors
    };

    onComplete(preferences);
  };

  const canProceed = () => {
    switch (step) {
      case 1: return Object.keys(ratings).length >= 3;
      case 2: return favoriteGenres.length >= 2;
      case 3: return favoriteActors.length >= 1;
      case 4: return favoriteDirectors.length >= 1;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4 mb-4">
            {[1, 2, 3, 4].map(stepNum => (
              <div
                key={stepNum}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  stepNum <= step
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 text-gray-400'
                }`}
              >
                {stepNum}
              </div>
            ))}
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            {step === 1 && "Rate some movies to get started"}
            {step === 2 && "Select your favorite genres"}
            {step === 3 && "Choose your favorite actors"}
            {step === 4 && "Pick your favorite directors"}
          </h1>
          <p className="text-gray-300 text-lg">
            {step === 1 && `Rate at least 3 movies (${Object.keys(ratings).length}/3)`}
            {step === 2 && `Select at least 2 genres (${favoriteGenres.length}/2)`}
            {step === 3 && `Choose at least 1 actor (${favoriteActors.length}/1)`}
            {step === 4 && `Select at least 1 director (${favoriteDirectors.length}/1)`}
          </p>
        </div>

        {/* Step 1: Rate Movies */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
            {sampleMovies.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onRate={handleRating}
                userRating={ratings[movie.id]}
              />
            ))}
          </div>
        )}

        {/* Step 2: Select Genres */}
        {step === 2 && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {allGenres.map(genre => (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                    favoriteGenres.includes(genre)
                      ? 'bg-purple-600 border-purple-500 text-white'
                      : 'bg-gray-800 border-gray-600 text-gray-300 hover:border-purple-500'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Select Actors */}
        {step === 3 && (
          <div className="max-w-6xl mx-auto mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allActors.map(actor => (
                <button
                  key={actor}
                  onClick={() => toggleActor(actor)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                    favoriteActors.includes(actor)
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-gray-800 border-gray-600 text-gray-300 hover:border-blue-500'
                  }`}
                >
                  {actor}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Select Directors */}
        {step === 4 && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allDirectors.map(director => (
                <button
                  key={director}
                  onClick={() => toggleDirector(director)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                    favoriteDirectors.includes(director)
                      ? 'bg-green-600 border-green-500 text-white'
                      : 'bg-gray-800 border-gray-600 text-gray-300 hover:border-green-500'
                  }`}
                >
                  {director}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-center space-x-4">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Previous
            </button>
          )}
          
          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className={`px-6 py-3 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                canProceed()
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg hover:scale-105'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={!canProceed()}
              className={`px-8 py-3 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                canProceed()
                  ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:shadow-lg hover:scale-105'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Star className="w-5 h-5" />
              <span>Get My Recommendations</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}