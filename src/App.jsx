import { useState, useEffect } from 'react';
import { Search, Star, Film, X } from 'lucide-react'; // Added 'X' for the close button

function App() {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // NEW: State to track the clicked movie
  const [selectedMovie, setSelectedMovie] = useState(null);

  const API_KEY = 'c184e1e3976a0bf3ac98d07ea1f99572';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
  const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';

  const fetchMovies = async (query = '') => {
    setLoading(true);
    setError('');
    
    try {
      const url = query 
        ? `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${query}`
        : `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}`;

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch movies. Please check your API key.');
      }
      
      const data = await response.json();
      setMovies(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      fetchMovies(searchTerm);
    } else {
      fetchMovies(); 
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1014] text-white pb-12 relative">
      
      {/* NAVBAR / HEADER */}
      <header className="sticky top-0 z-40 bg-[#0f1014]/90 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => {setSearchTerm(''); fetchMovies();}}>
            <Film className="text-red-600" size={28} />
            <h1 className="text-2xl font-bold tracking-tight">George<span className="text-red-600">Flix</span></h1>
          </div>

          <form onSubmit={handleSearch} className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search for movies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-full px-5 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-red-500 transition-colors"
            />
            <button type="submit" className="absolute right-3 top-2 text-gray-400 hover:text-white transition-colors">
              <Search size={20} />
            </button>
          </form>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {error && (
          <div className="bg-red-900/30 border border-red-500/50 text-red-400 p-4 rounded-lg text-center mb-8">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        )}

        {!loading && !error && movies.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <Film size={48} className="mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-bold">No movies found</h2>
            <p>Try searching for a different title.</p>
          </div>
        )}

        {/* MOVIE GRID */}
        {!loading && !error && movies.length > 0 && (
          <>
            <h2 className="text-xl font-semibold mb-6 text-gray-200">
              {searchTerm ? `Search Results for "${searchTerm}"` : 'Popular Movies'}
            </h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {movies.map((movie) => (
                <div 
                  key={movie.id} 
                  // NEW: Click event to open the modal
                  onClick={() => setSelectedMovie(movie)}
                  className="group relative rounded-xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-gray-600 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-red-900/20 cursor-pointer"
                >
                  {movie.poster_path ? (
                    <img 
                      src={`${IMAGE_BASE_URL}${movie.poster_path}`} 
                      alt={movie.title}
                      className="w-full h-auto aspect-[2/3] object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full aspect-[2/3] flex items-center justify-center bg-gray-800 text-gray-500">
                      No Poster
                    </div>
                  )}

                  <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1 text-xs font-bold text-yellow-400">
                    <Star size={12} fill="currentColor" />
                    {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <h3 className="font-bold text-white leading-tight mb-1">{movie.title}</h3>
                    <p className="text-xs text-gray-400">
                      {movie.release_date ? movie.release_date.split('-')[0] : 'Unknown Year'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* ======================================================== */}
      {/* NEW: MOVIE DETAILS MODAL (POPUP) */}
      {/* ======================================================== */}
      {selectedMovie && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity"
          onClick={() => setSelectedMovie(null)} // Clicking outside closes the modal
        >
          <div 
            className="relative w-full max-w-3xl bg-[#1a1c23] rounded-2xl overflow-hidden shadow-2xl border border-gray-700 flex flex-col md:flex-row max-h-[90vh]"
            onClick={(e) => e.stopPropagation()} // Prevents clicking inside the modal from closing it
          >
            {/* Close Button */}
            <button 
              onClick={() => setSelectedMovie(null)}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-red-600 p-2 rounded-full text-white transition-colors"
            >
              <X size={20} />
            </button>

            {/* Left Side: Poster */}
            <div className="w-full md:w-2/5 shrink-0 bg-black">
              {selectedMovie.poster_path ? (
                <img 
                  src={`${IMAGE_BASE_URL}${selectedMovie.poster_path}`} 
                  alt={selectedMovie.title}
                  className="w-full h-full object-cover md:aspect-auto aspect-[2/3]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500 p-8">No Poster</div>
              )}
            </div>

            {/* Right Side: Details */}
            <div className="p-6 md:p-8 flex flex-col overflow-y-auto">
              <h2 className="text-3xl font-bold text-white mb-2 pr-8">{selectedMovie.title}</h2>
              
              <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                <span className="flex items-center gap-1 text-yellow-400 font-bold bg-yellow-400/10 px-2 py-1 rounded">
                  <Star size={14} fill="currentColor" /> {selectedMovie.vote_average?.toFixed(1) || 'N/A'}
                </span>
                <span>{selectedMovie.release_date ? selectedMovie.release_date : 'Unknown Release'}</span>
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">Overview</h3>
              <p className="text-gray-300 text-sm leading-relaxed mb-6 flex-grow">
                {selectedMovie.overview || "No overview available for this movie."}
              </p>

              <a 
                href={`https://www.themoviedb.org/movie/${selectedMovie.id}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg text-center transition-colors mt-auto"
              >
                View on TMDB
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;