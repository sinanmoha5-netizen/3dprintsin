import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, QrCode, Receipt, Package, Truck } from 'lucide-react';

export default function Checkout() {
  const [params] = useSearchParams();
  const config = Object.fromEntries(params);
  
  const modelName = config.modelName || 'Custom Model';
  const material = config.material || 'N/A';
  const color = config.color || 'N/A';
  const infill = config.infill || '0';
  const layer = config.layer || 'N/A';
  const price = config.price || '99';

  // Prepare the WhatsApp payload
  const whatsappNumber = "910000000000"; // Placeholder for +91-XXXXXXXXXX
  const messageBody = `Hello! I have completed payment for my PrintForge order.\n\n*Order Details:*\n- Model: ${modelName}\n- Material: ${material.toUpperCase()}\n- Color: ${color}\n- Infill: ${infill}%\n- Resolution: ${layer}mm\n- Total Amount: ₹${price}\n\nHere is my payment screenshot and my delivery address:\n[Attach screenshot and write address here]`;
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageBody)}`;

  return (
    <div className="min-h-screen bg-background text-white flex flex-col items-center py-12 px-6">
      
      {/* Top Header */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-12">
        <Link to="/" className="font-orbitron text-2xl font-black tracking-tight text-white hover:text-accent transition-colors">
          PRINT<span className="text-accent drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]">FORGE</span>
        </Link>
        <Link to="/explore" className="flex items-center text-gray-400 hover:text-accent text-sm font-bold uppercase transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Link>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Column: Order Summary */}
        <div className="flex flex-col gap-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-orbitron font-bold text-3xl mb-2 flex items-center gap-3">
            <Receipt className="w-8 h-8 text-accent" /> Order Summary
          </h2>
          <p className="text-gray-400 text-sm">Please review your final print configuration before payment.</p>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 relative overflow-hidden group hover:border-accent/40 transition-colors">
            
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Package className="w-32 h-32 text-accent" />
            </div>

            <h3 className="font-bold text-xl text-white mb-6 pr-20">{modelName}</h3>
            
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-gray-400 text-sm uppercase tracking-widest">Material</span>
                <span className="text-white font-bold">{material.toUpperCase()}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-gray-400 text-sm uppercase tracking-widest">Color</span>
                <span className="text-white font-bold capitalize">{color}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-gray-400 text-sm uppercase tracking-widest">Infill Density</span>
                <span className="text-white font-bold">{infill}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-gray-400 text-sm uppercase tracking-widest">Resolution</span>
                <span className="text-white font-bold">{layer}mm</span>
              </div>
              
              <div className="flex justify-between items-end pt-4">
                <span className="text-accent font-bold uppercase tracking-widest">Final Total</span>
                <span className="font-orbitron font-black text-5xl text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">₹{price}</span>
              </div>
            </div>
          </div>

          <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
            <div className="p-4 bg-orange-500/20 rounded-full text-orange-400">
              <Truck className="w-8 h-8" />
            </div>
            <div>
              <h4 className="font-bold text-orange-400 text-lg mb-1">Standard Delivery</h4>
              <p className="text-orange-400/70 text-sm">Most prints are completed and shipped within 3-5 business days across India.</p>
            </div>
          </div>
        </div>

        {/* Right Column: Payment & WhatsApp Flow */}
        <div className="flex flex-col items-center justify-center bg-black/40 border border-white/10 rounded-3xl p-8 lg:p-12 animate-fade-in shadow-2xl shadow-accent/5" style={{ animationDelay: '0.2s' }}>
          
          <div className="text-center mb-8">
            <h2 className="font-orbitron font-bold text-3xl mb-4 text-white">Manual Payment</h2>
            <p className="text-gray-400 max-w-sm mx-auto leading-relaxed">
              Scan the QR code below to pay <strong className="text-white text-lg">₹{price}</strong> via GPay, PhonePe, or any UPI app.
            </p>
          </div>

          {/* QR Code Container */}
          <div className="bg-white p-4 rounded-3xl mb-8 shadow-[0_0_40px_rgba(249,115,22,0.15)] relative group cursor-pointer hover:scale-105 transition-transform duration-500">
            <img 
              src="/qr.png" 
              alt="UPI Payment QR Code" 
              className="w-56 h-56 object-cover rounded-xl border border-gray-200 block bg-gray-100" 
              onError={(e) => { 
                // Fallback rendering if /qr.png doesn't exist yet
                e.target.style.display = 'none'; 
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            {/* Fallback component shown if the actual image fails to load */}
            <div className="w-56 h-56 bg-gray-100 rounded-xl hidden flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-300">
              <QrCode className="w-16 h-16 text-gray-300 mb-2" />
              <span className="text-xs font-bold uppercase tracking-widest text-center px-4">/qr.png<br/>Missing</span>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-white/5 rounded-2xl p-6 text-center max-w-md w-full mb-8 border border-white/5">
            <p className="text-white font-medium leading-relaxed">
              After payment, screenshot this page and WhatsApp it to <span className="text-accent font-bold tracking-wider">+91-XXXXXXXXXX</span> along with your exact delivery address.
            </p>
          </div>

          {/* WhatsApp Button */}
          <a 
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full max-w-md bg-[#25D366] hover:bg-[#20bd5a] text-white py-5 rounded-xl font-bold uppercase tracking-widest text-base shadow-[0_0_20px_rgba(37,211,102,0.4)] hover:shadow-[0_0_35px_rgba(37,211,102,0.6)] transition-all duration-300 flex items-center justify-center gap-3 hover:-translate-y-1"
          >
            <MessageCircle className="w-6 h-6" /> Open WhatsApp
          </a>

        </div>

      </div>
    </div>
  );
}
