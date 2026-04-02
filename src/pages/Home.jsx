import { Link } from 'react-router-dom';
import { Download, Box, ArrowRight } from 'lucide-react';
import modelsData from '../data/models.json';

// Pick 6 visually interesting models for the homepage carousel
const featuredModels = modelsData.slice(0, 6).map((m, i) => ({
  id: i + 1,
  name: m.name,
  category: m.category,
  downloads: m.download_count ? m.download_count.toLocaleString() : String(Math.floor(Math.random() * 5000) + 200),
  thumbnail: m.thumbnail_image,
}));

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-white flex flex-col animate-fade-in">
      {/* Hero Section */}
      <section 
        className="relative flex-1 flex items-center justify-center min-h-[80vh] lg:min-h-screen bg-cover bg-center overflow-hidden"
        style={{ backgroundImage: "url('https://res.cloudinary.com/db6grcmld/image/upload/v1775152835/Gemini_Generated_Image_9w3k7e9w3k7e9w3k_hyni4t.png')" }}
      >
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] z-0"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-0"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl w-full">
          <h1 className="font-orbitron text-5xl md:text-7xl lg:text-9xl font-black tracking-tighter text-white mb-2 md:mb-6 drop-shadow-2xl flex flex-col md:flex-row items-center justify-center">
            PRINT<span className="text-accent drop-shadow-[0_0_15px_rgba(249,115,22,0.8)]">FORGE</span>
          </h1>
          <p className="text-lg md:text-3xl font-light text-gray-200 mb-10 tracking-[0.2em] md:tracking-[0.3em] uppercase relative after:content-[''] after:block after:w-16 md:after:w-32 after:h-1 after:bg-accent after:mx-auto after:mt-8 after:shadow-[0_0_10px_rgba(249,115,22,0.8)]">
            Design it. Print it. Own it.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 mt-8 w-full sm:w-auto">
            <Link 
              to="/upload" 
              className="flex items-center justify-center px-8 md:px-10 py-4 md:py-5 bg-accent hover:bg-orange-500 text-white font-bold text-sm md:text-base rounded-lg transition-all duration-300 transform hover:-translate-y-1 shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_rgba(249,115,22,0.8)] uppercase tracking-widest backdrop-blur-md"
            >
              <Box className="w-5 h-5 mr-3" />
              Upload Your Model
            </Link>
            <Link 
              to="/explore" 
              className="flex items-center justify-center px-8 md:px-10 py-4 md:py-5 bg-background/40 border-2 border-white/20 hover:border-accent hover:bg-accent/10 text-white font-bold text-sm md:text-base rounded-lg transition-all duration-300 transform hover:-translate-y-1 hover:text-accent shadow-lg uppercase tracking-widest backdrop-blur-md"
            >
              Explore Models
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Models Row */}
      <section className="py-20 px-6 md:px-12 bg-background relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <h2 className="font-orbitron text-2xl md:text-4xl font-bold text-white flex items-center">
              <span className="w-12 h-1 bg-accent mr-6 shadow-[0_0_10px_rgba(249,115,22,0.8)]"></span>
              Trending Downloads
            </h2>
            <Link to="/explore" className="text-accent hover:text-orange-400 font-bold text-sm uppercase tracking-widest flex items-center gap-2 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="flex overflow-x-auto pb-10 gap-6 snap-x scrollbar-hide -mx-6 px-6 md:-mx-12 md:px-12" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {featuredModels.map((model) => (
              <Link
                to={`/model/${model.id}`}
                key={model.id}
                className="snap-start min-w-[280px] md:min-w-[340px] bg-white/5 border border-white/10 rounded-2xl p-6 transition-all duration-500 hover:bg-white/10 hover:border-accent/60 group cursor-pointer hover:transform hover:-translate-y-2 hover:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5)] block"
              >
                <div className="h-48 bg-black/60 rounded-xl mb-5 flex items-center justify-center relative overflow-hidden">
                  {model.thumbnail ? (
                    <img 
                      src={model.thumbnail} 
                      alt={model.name} 
                      className="w-full h-full object-cover rounded-xl group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`${model.thumbnail ? 'hidden' : 'flex'} absolute inset-0 items-center justify-center text-white/10 group-hover:text-accent/40 transition-colors`}>
                    <div className="w-20 h-20 border border-current rounded-lg rotate-45 transform group-hover:rotate-90 group-hover:scale-110 transition-all duration-700 flex items-center justify-center shadow-[inset_0_0_20px_rgba(255,255,255,0.05)]">
                      <div className="w-10 h-10 border border-current rounded-sm -rotate-45 transform"></div>
                    </div>
                  </div>
                </div>
                <p className="text-accent text-xs font-bold mb-2 uppercase tracking-[0.15em]">{model.category}</p>
                <h3 className="font-orbitron font-bold text-xl md:text-2xl mb-4 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-accent transition-all">{model.name}</h3>
                <div className="flex items-center text-gray-400 text-sm font-medium border-t border-white/10 pt-4 mt-auto">
                  <Download className="w-4 h-4 mr-2" />
                  <span className="text-white">{model.downloads}</span> <span className="opacity-50 ml-2 uppercase text-xs tracking-wider">Downloads</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
