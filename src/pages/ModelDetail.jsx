import { useState, useEffect, useRef, Suspense } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import { Download, ArrowLeft, Box, Layers, Ruler, Tag, Eye, ShoppingCart, Settings2 } from 'lucide-react';
import * as THREE from 'three';
import { supabase } from '../lib/supabase';
import modelsDataFallback from '../data/models.json';

// --- Pricing Configuration Data ---
const MATERIALS = [
  { id: 'pla', name: 'PLA', price: 150 },
  { id: 'abs', name: 'ABS', price: 200 },
  { id: 'petg', name: 'PETG', price: 220 },
  { id: 'resin', name: 'Resin', price: 500 },
];

const COLORS = [
  { id: 'black', hex: '#1a1a1a', name: 'Obsidian Black' },
  { id: 'white', hex: '#f0f0f0', name: 'Arctic White' },
  { id: 'gray', hex: '#808080', name: 'Industrial Gray' },
  { id: 'red', hex: '#ef4444', name: 'Crimson Red' },
  { id: 'orange', hex: '#f97316', name: 'Forge Orange' },
  { id: 'blue', hex: '#3b82f6', name: 'Neon Blue' },
  { id: 'green', hex: '#22c55e', name: 'Toxic Green' },
  { id: 'purple', hex: '#a855f7', name: 'Cyber Purple' }
];

const LAYER_HEIGHTS = [
  { id: '0.1', label: '0.1mm (High Detail)', multiplier: 1.3 },
  { id: '0.2', label: '0.2mm (Standard)', multiplier: 1.0 },
  { id: '0.3', label: '0.3mm (Draft)', multiplier: 0.85 },
];

// Procedural 3D shapes mapped to categories for visual representation
function ModelMesh({ category, materialColor }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    }
  });

  const geometryMap = {
    functional: <boxGeometry args={[1.8, 1.8, 1.8]} />,
    toys: <dodecahedronGeometry args={[1.2, 1]} />,
    art: <icosahedronGeometry args={[1.3, 0]} />,
    home: <cylinderGeometry args={[0.8, 1.2, 2, 32]} />,
  };

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.05 : 1}
    >
      {geometryMap[category] || <sphereGeometry args={[1.2, 32, 32]} />}
      <meshPhysicalMaterial
        color={materialColor}
        metalness={0.15}
        roughness={0.25}
        clearcoat={0.9}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

// Wireframe grid floor
function GridFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
      <planeGeometry args={[20, 20, 20, 20]} />
      <meshBasicMaterial color="#f97316" wireframe opacity={0.06} transparent />
    </mesh>
  );
}

// 3D Scene composition
function Scene({ category, materialColor }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[3, 2, 4]} fov={45} />
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={10}
        enablePan
        autoRotate={false}
      />
      <ambientLight intensity={0.4} color="#ffffff" />
      <directionalLight position={[5, 8, 5]} intensity={1.5} color="#ffffff" />
      <directionalLight position={[-3, 4, -3]} intensity={0.5} />
      <pointLight position={[0, -2, 0]} intensity={0.8} color={materialColor} />
      <ModelMesh category={category} materialColor={materialColor} />
      <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={10} blur={2} />
      <GridFloor />
    </>
  );
}

// Loading skeleton for the viewer
function ViewerSkeleton() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black/30 rounded-2xl">
      <div className="relative">
        <div className="w-20 h-20 border-2 border-accent/30 rounded-xl rotate-45 animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 border-2 border-accent rounded-sm animate-spin" style={{ animationDuration: '3s' }} />
        </div>
      </div>
      <p className="mt-6 text-gray-500 font-orbitron text-sm tracking-widest uppercase">Loading 3D Model...</p>
    </div>
  );
}

// Detail skeleton while data loads
function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-background text-white animate-fade-in">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="w-40 h-5 bg-white/5 rounded mb-8 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-3 h-[500px] bg-white/5 rounded-2xl animate-pulse" />
          <div className="lg:col-span-2 space-y-6">
            <div className="h-10 w-3/4 bg-white/5 rounded animate-pulse" />
            <div className="h-6 w-1/3 bg-white/5 rounded animate-pulse" />
            <div className="space-y-3">
              <div className="h-4 bg-white/5 rounded animate-pulse" />
              <div className="h-4 bg-white/5 rounded animate-pulse" />
              <div className="h-4 w-2/3 bg-white/5 rounded animate-pulse" />
            </div>
            <div className="h-14 bg-white/5 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ModelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadCount, setDownloadCount] = useState(0);

  // Customizer State
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [color, setColor] = useState(COLORS[4]); // default: orange
  const [infill, setInfill] = useState(20);
  const [layerHeight, setLayerHeight] = useState(LAYER_HEIGHTS[1]); // default: 0.2mm
  const [showModal, setShowModal] = useState(false);

  // Price Calculation Math
  const calculatePrice = () => {
    const rawPrice = material.price * (0.5 + (infill / 100)) * layerHeight.multiplier;
    return Math.max(99, Math.round(rawPrice));
  };
  const finalPrice = calculatePrice();

  useEffect(() => {
    async function fetchModel() {
      try {
        const { data, error } = await supabase
          .from('models')
          .select('*')
          .eq('id', id)
          .single();

        if (error || !data) throw new Error('Fallback');
        setModel(data);
        setDownloadCount(data.download_count);
      } catch {
        const idx = parseInt(id) - 1;
        const fallback = modelsDataFallback[idx];
        if (fallback) {
          const m = {
            id: parseInt(id),
            name: fallback.name,
            description: fallback.description,
            category: fallback.category,
            stl_url: fallback.download_link,
            thumbnail_url: fallback.thumbnail_image,
            download_count: Math.floor(Math.random() * 5000) + 100,
            created_at: new Date().toISOString(),
          };
          setModel(m);
          setDownloadCount(m.download_count);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchModel();
  }, [id]);

  const handleDownload = async () => {
    if (!model) return;
    setDownloading(true);
    const newCount = downloadCount + 1;
    setDownloadCount(newCount);

    try {
      await supabase.from('models').update({ download_count: newCount }).eq('id', model.id);
    } catch { /* fallback */ }

    window.open(model.stl_url, '_blank');
    setTimeout(() => setDownloading(false), 1500);
  };

  const handleCheckoutNav = () => {
    setShowModal(false);
    navigate(`/checkout?modelId=${model.id}&modelName=${encodeURIComponent(model.name)}&material=${material.id}&color=${color.id}&infill=${infill}&layer=${layerHeight.id}&price=${finalPrice}`);
  };

  if (loading) return <DetailSkeleton />;
  if (!model) {
    return (
      <div className="min-h-screen bg-background text-white flex flex-col items-center justify-center">
        <Box className="w-16 h-16 text-gray-600 mb-4" />
        <h1 className="font-orbitron text-3xl mb-4">Model Not Found</h1>
        <Link to="/explore" className="text-accent hover:underline">← Back to Explore</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-white animate-fade-in relative">
      
      {/* Order Summary Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-background border border-white/10 rounded-3xl w-full max-w-md p-8 shadow-2xl shadow-accent/20">
            <h2 className="font-orbitron font-bold text-3xl text-white mb-2 underline decoration-accent decoration-4 underline-offset-8">Order Summary</h2>
            <p className="text-gray-400 text-sm mb-8">Review your custom print configuration.</p>
            
            <div className="space-y-4 mb-8 bg-white/5 rounded-2xl p-5 border border-white/5">
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-gray-400 uppercase text-xs tracking-widest">Model</span>
                  <span className="text-white font-bold truncate max-w-[200px]" title={model.name}>{model.name}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-gray-400 uppercase text-xs tracking-widest">Material</span>
                  <span className="text-white font-bold">{material.name}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-gray-400 uppercase text-xs tracking-widest">Color</span>
                  <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border border-white/20" style={{backgroundColor: color.hex}}></span>
                      <span className="text-white font-bold">{color.name}</span>
                  </div>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-gray-400 uppercase text-xs tracking-widest">Infill</span>
                  <span className="text-white font-bold">{infill}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-gray-400 uppercase text-xs tracking-widest">Resolution</span>
                  <span className="text-white font-bold">{layerHeight.label}</span>
              </div>
              <div className="flex justify-between items-end pt-4">
                  <span className="text-gray-300 font-bold uppercase tracking-widest">Total Price</span>
                  <span className="text-accent font-orbitron font-black text-4xl drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]">₹{finalPrice}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
                <button 
                  onClick={handleCheckoutNav}
                  className="w-full py-4 bg-accent hover:bg-orange-500 rounded-xl text-white font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" /> Proceed to Checkout
                </button>
                <button 
                  onClick={() => setShowModal(false)}
                  className="w-full py-4 border border-white/10 hover:border-white/30 hover:bg-white/5 rounded-xl font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
                >
                  Cancel Edit
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-orbitron text-2xl font-black tracking-tight text-white">
          PRINT<span className="text-accent drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]">FORGE</span>
        </Link>
        <div className="flex gap-4">
          <Link to="/explore" className="px-4 py-2 border border-white/20 hover:border-accent rounded-lg text-sm font-bold uppercase transition-colors">
            Browse
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 pb-32">
        <Link
          to="/explore"
          className="inline-flex items-center text-gray-400 hover:text-accent transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Explore
        </Link>

        {/* Main Layout: 60/40 */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">

          {/* LEFT: 3D Viewer & Customizer (60%) */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="relative w-full h-[400px] md:h-[520px] bg-black/40 border border-white/10 rounded-2xl overflow-hidden group">
              <Suspense fallback={<ViewerSkeleton />}>
                <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
                  <Scene category={model.category} materialColor={color.hex} />
                </Canvas>
              </Suspense>

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <div className="bg-background/80 backdrop-blur-md px-4 py-2 rounded-lg text-xs text-gray-400 flex items-center gap-4 border border-white/10">
                  <span>🖱️ Rotate</span>
                  <span>⚙️ Zoom</span>
                  <span>📐 Pan</span>
                </div>
                <div className="bg-background/80 backdrop-blur-md px-3 py-2 rounded-lg border border-white/10">
                  <Eye className="w-4 h-4 text-accent" />
                </div>
              </div>
            </div>

            {/* Print Customizer Interactive Panel */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 lg:p-8 mt-4">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                <h3 className="font-orbitron text-2xl font-bold flex items-center text-white">
                  <Settings2 className="w-6 h-6 mr-3 text-accent" />
                  Print Customizer
                </h3>
                <div className="text-right">
                  <div className="text-xs text-gray-400 uppercase tracking-widest mb-1">Total Price</div>
                  <div className="font-orbitron font-black text-4xl text-accent drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]">
                    ₹{finalPrice}
                  </div>
                </div>
              </div>
              
              <div className="space-y-8">
                {/* Materials */}
                <div>
                  <label className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-3 block flex justify-between">
                    <span>1. Select Material</span>
                    <span className="text-white lowercase normal-case text-xs opacity-75">Base Rate: ₹{material.price}</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {MATERIALS.map(m => (
                      <button
                        key={m.id}
                        onClick={() => setMaterial(m)}
                        className={`py-3 px-2 rounded-xl border text-sm font-bold uppercase transition-all ${
                          material.id === m.id 
                            ? 'bg-accent/20 border-accent text-accent shadow-[0_0_15px_rgba(249,115,22,0.2)]' 
                            : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <label className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-3 block flex justify-between">
                    <span>2. Choose Color</span>
                    <span className="text-white lowercase normal-case text-xs opacity-75">{color.name}</span>
                  </label>
                  <div className="flex flex-wrap gap-4">
                    {COLORS.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setColor(c)}
                        className={`w-10 h-10 rounded-full border-2 transition-transform ${
                          color.id === c.id ? 'border-white scale-125 shadow-lg' : 'border-transparent hover:scale-110'
                        }`}
                        style={{ backgroundColor: c.hex, boxShadow: color.id === c.id ? `0 0 15px ${c.hex}80` : '' }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Infill Slider */}
                <div>
                  <label className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-3 block flex justify-between">
                    <span>3. Infill Density</span>
                    <span className="text-accent">{infill}%</span>
                  </label>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    step="5"
                    value={infill}
                    onChange={(e) => setInfill(parseInt(e.target.value))}
                    className="w-full h-2 bg-black/50 rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                  <div className="flex justify-between text-xs text-gray-600 mt-2 font-bold">
                    <span>Hollow (Cheaper)</span>
                    <span>Solid (Stronger)</span>
                  </div>
                </div>

                {/* Layer Height */}
                <div>
                  <label className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-3 block">
                    4. Layer Height (Resolution)
                  </label>
                  <div className="flex flex-col md:flex-row gap-3">
                    {LAYER_HEIGHTS.map(lh => (
                      <button
                        key={lh.id}
                        onClick={() => setLayerHeight(lh)}
                        className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${
                          layerHeight.id === lh.id 
                            ? 'bg-accent/20 border-accent text-accent' 
                            : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {lh.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Checkout Button */}
                <div className="pt-4 mt-8 border-t border-white/10">
                  <button
                    onClick={() => setShowModal(true)}
                    className="w-full bg-accent hover:bg-orange-500 text-white font-black text-xl py-5 rounded-xl uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_35px_rgba(249,115,22,0.7)] transition-all hover:-translate-y-1 flex items-center justify-center gap-3"
                  >
                    <Layers className="w-6 h-6" /> Order Print
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Model Info (40%) */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="mb-4">
              <span className="inline-flex items-center bg-accent/15 text-accent border border-accent/30 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">
                <Tag className="w-3 h-3 mr-2" />
                {model.category}
              </span>
            </div>

            <h1 className="font-orbitron text-3xl md:text-5xl font-black text-white mb-6 leading-tight">
              {model.name}
            </h1>

            <div className="flex items-center gap-6 mb-8 text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <Download className="w-4 h-4 text-accent" />
                <span className="text-white font-bold">{downloadCount.toLocaleString()}</span> downloads
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Ruler className="w-4 h-4 text-accent" />
                <span className="text-white font-bold">STL</span> format
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-sm text-gray-500 uppercase tracking-widest mb-3 font-bold">Description</h3>
              <p className="text-gray-300 leading-relaxed text-lg">
                {model.description}
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
              <h3 className="text-sm text-gray-500 uppercase tracking-widest mb-4 font-bold">Details</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-gray-400">Category</span>
                  <span className="text-white font-bold capitalize">{model.category}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-gray-400">File Format</span>
                  <span className="text-white font-bold">STL / ZIP</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-gray-400">License</span>
                  <span className="text-white font-bold">Free</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Added</span>
                  <span className="text-white font-bold">
                    {new Date(model.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-auto border-t border-white/10 pt-8 text-center pt-8">
              <p className="text-gray-400 text-sm mb-4">Have your own printer? Download the file instead.</p>
              <button
                onClick={handleDownload}
                disabled={downloading}
                className={`w-full max-w-sm mx-auto flex items-center justify-center gap-3 py-4 rounded-xl font-bold uppercase tracking-widest transition-all duration-300 border-2 ${
                  downloading
                    ? 'border-green-500/50 bg-green-500/20 text-white cursor-wait'
                    : 'border-white/20 hover:border-accent text-white hover:bg-white/5'
                }`}
              >
                <Download className={`w-5 h-5 ${downloading ? 'animate-bounce text-green-400' : ''}`} />
                {downloading ? 'Starting Download...' : 'Free STL Download'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
