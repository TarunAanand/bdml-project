import React, { useState, useEffect, useRef } from 'react';
import { Movie, UserPreferences, Recommendation } from '../types/movie';
import { movieDatabase } from '../data/movies';
import { Star, Play, Info } from 'lucide-react';

interface MovieNode {
  id: number;
  movie: Movie;
  x: number;
  y: number;
  isLiked: boolean;
  isRecommended: boolean;
  similarity: number;
  connections: number[];
}

interface MovieMapProps {
  userPreferences: UserPreferences;
  recommendations: Recommendation[];
}

export function MovieMap({ userPreferences, recommendations }: MovieMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<MovieNode[]>([]);
  const [hoveredNode, setHoveredNode] = useState<MovieNode | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const updateDimensions = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        setDimensions({
          width: container.clientWidth,
          height: Math.min(600, container.clientWidth * 0.6)
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    generateMovieNodes();
  }, [userPreferences, recommendations, dimensions]);

  const calculateSimilarity = (movie1: Movie, movie2: Movie): number => {
    let similarity = 0;
    
    // Genre similarity
    const genreOverlap = movie1.genres.filter(g => movie2.genres.includes(g)).length;
    const totalGenres = new Set([...movie1.genres, ...movie2.genres]).size;
    similarity += (genreOverlap / totalGenres) * 0.4;
    
    // Actor similarity
    const actorOverlap = movie1.actors.filter(a => movie2.actors.includes(a)).length;
    similarity += actorOverlap * 0.2;
    
    // Director similarity
    if (movie1.director === movie2.director) {
      similarity += 0.2;
    }
    
    // Rating similarity
    const ratingDiff = Math.abs(movie1.rating - movie2.rating);
    similarity += Math.max(0, (1 - ratingDiff / 5)) * 0.2;
    
    return similarity;
  };

  const generateMovieNodes = () => {
    const likedMovieIds = new Set(userPreferences.ratings.filter(r => r.rating >= 4).map(r => r.movieId));
    const recommendedMovieIds = new Set(recommendations.map(r => r.movie.id));
    
    // Use a subset of movies for better visualization
    const selectedMovies = movieDatabase.slice(0, 30);
    
    const newNodes: MovieNode[] = selectedMovies.map((movie, index) => {
      // Position nodes in a circular layout with some clustering
      const angle = (index / selectedMovies.length) * 2 * Math.PI;
      const radius = Math.min(dimensions.width, dimensions.height) * 0.3;
      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;
      
      // Add some randomness and clustering based on genres
      const genreHash = movie.genres.join('').split('').reduce((a, b) => a + b.charCodeAt(0), 0);
      const clusterOffset = (genreHash % 100) / 100 * 50;
      
      return {
        id: movie.id,
        movie,
        x: centerX + Math.cos(angle) * (radius + clusterOffset) + (Math.random() - 0.5) * 40,
        y: centerY + Math.sin(angle) * (radius + clusterOffset) + (Math.random() - 0.5) * 40,
        isLiked: likedMovieIds.has(movie.id),
        isRecommended: recommendedMovieIds.has(movie.id),
        similarity: 0,
        connections: []
      };
    });

    // Calculate connections based on similarity
    newNodes.forEach(node => {
      const connections: number[] = [];
      newNodes.forEach(otherNode => {
        if (node.id !== otherNode.id) {
          const similarity = calculateSimilarity(node.movie, otherNode.movie);
          if (similarity > 0.3) {
            connections.push(otherNode.id);
          }
        }
      });
      node.connections = connections.slice(0, 5); // Limit connections to avoid clutter
    });

    setNodes(newNodes);
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Draw connections first (so they appear behind nodes)
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.2)';
    ctx.lineWidth = 1;
    
    nodes.forEach(node => {
      if (node.isLiked || node.isRecommended) {
        node.connections.forEach(connectionId => {
          const connectedNode = nodes.find(n => n.id === connectionId);
          if (connectedNode) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(connectedNode.x, connectedNode.y);
            ctx.stroke();
          }
        });
      }
    });

    // Draw recommendation connections with different style
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.6)';
    ctx.lineWidth = 2;
    
    nodes.forEach(node => {
      if (node.isRecommended) {
        const likedNodes = nodes.filter(n => n.isLiked);
        likedNodes.forEach(likedNode => {
          const similarity = calculateSimilarity(node.movie, likedNode.movie);
          if (similarity > 0.2) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(likedNode.x, likedNode.y);
            ctx.stroke();
          }
        });
      }
    });

    // Draw nodes
    nodes.forEach(node => {
      const radius = 8;
      
      // Node glow effect for liked movies
      if (node.isLiked) {
        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius * 3);
        gradient.addColorStop(0, 'rgba(251, 191, 36, 0.3)');
        gradient.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius * 3, 0, 2 * Math.PI);
        ctx.fill();
      }

      // Node color based on type
      if (node.isLiked) {
        ctx.fillStyle = '#F59E0B'; // Gold for liked
      } else if (node.isRecommended) {
        ctx.fillStyle = '#22C55E'; // Green for recommended
      } else {
        ctx.fillStyle = '#6B7280'; // Gray for others
      }

      // Draw node
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
      ctx.fill();

      // Node border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Hover effect
      if (hoveredNode?.id === node.id) {
        ctx.strokeStyle = '#8B5CF6';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    });
  };

  useEffect(() => {
    drawCanvas();
  }, [nodes, hoveredNode, dimensions]);

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    setMousePos({ x: event.clientX, y: event.clientY });

    // Find hovered node
    const hoveredNode = nodes.find(node => {
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      return distance <= 12;
    });

    setHoveredNode(hoveredNode || null);
  };

  const getRecommendationReason = (movie: Movie): string => {
    const recommendation = recommendations.find(r => r.movie.id === movie.id);
    if (recommendation && recommendation.reasons.length > 0) {
      return recommendation.reasons[0];
    }
    
    // Generate reason based on user preferences
    const matchingGenres = movie.genres.filter(g => userPreferences.favoriteGenres.includes(g));
    const matchingActors = movie.actors.filter(a => userPreferences.favoriteActors.includes(a));
    
    if (matchingGenres.length > 0) {
      return `Matches your favorite genres: ${matchingGenres.join(', ')}`;
    }
    if (matchingActors.length > 0) {
      return `Features ${matchingActors[0]}, one of your favorite actors`;
    }
    return 'Similar to movies you\'ve rated highly';
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 relative">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">Movie Similarity Map</h3>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-gray-300">Liked Movies</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-gray-300">Recommendations</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-gray-500"></div>
            <span className="text-gray-300">Other Movies</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredNode(null)}
          className="border border-gray-700 rounded-lg cursor-pointer"
          style={{ width: '100%', height: 'auto' }}
        />

        {/* Tooltip */}
        {hoveredNode && (
          <div
            className="absolute z-10 bg-gray-900 border border-gray-600 rounded-lg p-4 shadow-xl max-w-sm pointer-events-none"
            style={{
              left: mousePos.x - (canvasRef.current?.getBoundingClientRect().left || 0) + 10,
              top: mousePos.y - (canvasRef.current?.getBoundingClientRect().top || 0) - 10,
              transform: 'translate(0, -100%)'
            }}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-1">
                <h4 className="text-white font-bold text-sm mb-1">{hoveredNode.movie.title}</h4>
                <p className="text-gray-400 text-xs mb-2">{hoveredNode.movie.year} • {hoveredNode.movie.director}</p>
                
                <div className="flex items-center space-x-2 mb-2">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-yellow-400 text-xs font-semibold">{hoveredNode.movie.rating}</span>
                </div>

                <div className="flex flex-wrap gap-1 mb-2">
                  {hoveredNode.movie.genres.slice(0, 3).map(genre => (
                    <span key={genre} className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded">
                      {genre}
                    </span>
                  ))}
                </div>

                {(hoveredNode.isRecommended || hoveredNode.isLiked) && (
                  <div className="mt-2 p-2 bg-gray-800 rounded text-xs">
                    <div className="flex items-center space-x-1 mb-1">
                      <Info className="w-3 h-3 text-blue-400" />
                      <span className="text-blue-400 font-semibold">
                        {hoveredNode.isLiked ? 'You liked this' : 'Why recommended'}
                      </span>
                    </div>
                    <p className="text-gray-300">
                      {hoveredNode.isLiked 
                        ? 'This movie is in your liked collection'
                        : getRecommendationReason(hoveredNode.movie)
                      }
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 text-sm text-gray-400">
        <p>• Movies are positioned based on similarity (genre, actors, director, rating)</p>
        <p>• Lines connect similar movies • Hover over nodes to see details</p>
      </div>
    </div>
  );
}