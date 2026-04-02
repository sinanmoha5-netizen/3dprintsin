import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';
import modelsDataFallback from '../data/models.json';

export default function Explore() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState('Most Downloaded');

  useEffect(() => {
    async function loadModels() {
      // Try to fetch from Supabase
      try {
        const { data, error } = await supabase.from('models').select('*');
        if (error || !data || data.length === 0) {
          throw new Error('Fallback');
        }
        setModels(data);
      } catch (err) {
        // Fallback to local JSON if supabase fails or is misconfigured
        setModels(modelsDataFallback.map((m, i) => ({
          id: i + 1,
          ...m,
          stl_url: m.download_link,
          thumbnail_url: m.thumbnail_image,
          download_count: Math.floor(Math.random() * 5000) + 100,
          created_at: new Date(Date.now() - Math.random() * 10000000000).toISOString()
        })));
      } finally {
        setLoading(false);
      }
    }
    loadModels();
  }, []);

  const categories = ['All', ...new Set(models.map(m => m.category.toLowerCase()))];

  // Filtering
  let filtered = models.filter(m => 
    (activeCategory === 'All' || m.category.toLowerCase() === activeCategory) &&
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sorting
  if (sortBy === 'Most Downloaded') {
    filtered.sort((a, b) => b.download_count - a.download_count);
  } else if (sortBy === 'Newest') {
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // Row categorizations (only show rows if not searching/filtering strictly)
  const isDefaultView = activeCategory === 'All' && !searchQuery;
  
  const topDownloaded = [...models].sort((a, b) => b.download_count - a.download_count).slice(0, 6);
  const newArrivals = [...models].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 6);

  const ModelCard = ({ model }) => (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-accent/50 transition-colors group flex flex-col h-full min-w-[280px]">
      <div className="h-48 overflow-hidden relative bg-black/50">
        <img 
          src={model.thumbnail_url} 
          alt={model.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=No+Image' }}
        />
        <div className="absolute top-3 left-3 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-accent uppercase tracking-wider border border-accent/20">
          {model.category}
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-orbitron font-bold text-lg mb-2 text-white group-hover:text-accent transition-colors truncate" title={model.name}>
          {model.name}
        </h3>
        <div className="flex items-center text-gray-400 text-sm mb-6">
          <Download className="w-4 h-4 mr-2" />
          {model.download_count.toLocaleString()} Downloads
        </div>
        <Link 
          to={`/model/${model.id}`}
          className="mt-auto block w-full text-center py-3 bg-accent/20 hover:bg-accent text-accent hover:text-white border border-accent/50 transition-colors rounded-lg font-bold uppercase tracking-wider text-sm"
        >
          View Model
        </Link>
      </div>
    </div>
  );

  const ModelRow = ({ title, items, highlight }) => (
    <div className="mb-16">
      <h2 className="font-orbitron text-2xl font-bold mb-6 text-white flex items-center">
        {highlight && <span className="w-8 h-1 bg-accent mr-4 shadow-[0_0_10px_rgba(249,115,22,0.8)]"></span>}
        {title}
      </h2>
      <div className="flex overflow-x-auto pb-6 gap-6 snap-x" style={{ scrollbarWidth: 'none' }}>
        {items.map(m => (
          <div key={m.id} className="snap-start w-[280px] shrink-0">
            <ModelCard model={m} />
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) return <div className="min-h-screen bg-background flex flex-col items-center justify-center text-accent font-orbitron text-2xl">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mb-4"></div>
    Loading the Forge...
  </div>;

  return (
    <div className="min-h-screen bg-background text-white flex flex-col animate-fade-in">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-lg border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-orbitron text-2xl font-black tracking-tight text-white">
          PRINT<span className="text-accent drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]">FORGE</span>
        </Link>
        <div className="relative w-full max-w-md hidden md:block">
          <input 
            type="text" 
            placeholder="Search thousands of models..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/20 rounded-full py-2 pl-12 pr-4 focus:outline-none focus:border-accent focus:bg-white/10 text-white transition-all"
          />
          <Search className="absolute left-4 top-2.5 w-5 h-5 text-gray-400" />
        </div>
        <div className="flex gap-4">
          <Link to="/upload" className="px-4 py-2 bg-accent hover:bg-orange-600 rounded-lg font-bold text-sm uppercase">
            Upload
          </Link>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Sidebar Filters */}
        <aside className="w-64 flex-shrink-0 border-r border-white/10 p-6 hidden lg:block overflow-y-auto">
          <div className="mb-8">
            <h3 className="font-orbitron text-lg font-bold mb-4 flex items-center text-white">
              <Filter className="w-5 h-5 mr-2 text-accent" /> Categories
            </h3>
            <div className="space-y-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`block w-full text-left px-4 py-2 rounded-lg transition-colors capitalize ${activeCategory === cat ? 'bg-accent/20 text-accent font-bold border border-accent/30' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-orbitron text-lg font-bold mb-4 text-white">Sort By</h3>
            <div className="space-y-2">
              {['Most Downloaded', 'Newest'].map(sort => (
                <button
                  key={sort}
                  onClick={() => setSortBy(sort)}
                  className={`block w-full text-left px-4 py-2 rounded-lg transition-colors ${sortBy === sort ? 'bg-white/10 text-white font-bold' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  {sort}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Feed */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
          
          {/* Mobile Search - Visible only on small screens inside main scroll */}
          <div className="mb-8 block md:hidden relative">
            <input 
              type="text" 
              placeholder="Search models..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/20 rounded-full py-3 pl-12 pr-4 focus:outline-none focus:border-accent text-white shadow-xl"
            />
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
            
            {/* Mobile Categories Dropdown */}
            <select 
              value={activeCategory} 
              onChange={e => setActiveCategory(e.target.value)}
              className="mt-4 w-full bg-background border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent capitalize"
            >
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          {isDefaultView ? (
            <>
              {/* Amazon Style Rows */}
              <ModelRow title="New Arrivals" items={newArrivals} highlight={false} />
              <ModelRow title="Most Downloaded" items={topDownloaded} highlight={true} />
              
              {/* One Row per category */}
              {categories.filter(c => c !== 'All').map(cat => (
                <ModelRow 
                  key={cat} 
                  title={`Top in ${cat.charAt(0).toUpperCase() + cat.slice(1)}`} 
                  items={models.filter(m => m.category.toLowerCase() === cat)} 
                  highlight={false} 
                />
              ))}
            </>
          ) : (
            <>
              <div className="flex justify-between items-center mb-8">
                <h2 className="font-orbitron text-2xl font-bold text-white">
                  {searchQuery ? `Search Results for "${searchQuery}"` : `${activeCategory} Models`}
                </h2>
                <span className="text-gray-400">{filtered.length} results</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {filtered.map(m => (
                  <ModelCard key={m.id} model={m} />
                ))}
                {filtered.length === 0 && (
                  <div className="col-span-full py-20 text-center text-gray-500 bg-white/5 rounded-2xl border border-white/10">
                    <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                    No models found matching your criteria.
                  </div>
                )}
              </div>
            </>
          )}

        </main>
      </div>
    </div>
  );
}
