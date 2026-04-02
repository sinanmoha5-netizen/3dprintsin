import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Explore from './pages/Explore'
import ModelDetail from './pages/ModelDetail'
import Checkout from './pages/Checkout'

function Upload() {
  return <div className="p-8 min-h-screen bg-background text-white animate-fade-in"><h1 className="text-2xl font-orbitron text-accent mb-4">Upload Custom Part</h1><p className="text-gray-400">Phase 5 Integration required.</p></div>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/model/:id" element={<ModelDetail />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/upload" element={<Upload />} />
    </Routes>
  )
}

export default App
