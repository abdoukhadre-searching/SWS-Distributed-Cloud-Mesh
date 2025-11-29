import React, { useState, useEffect } from 'react';
import { 
  Globe2, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  ArrowRight, 
  LogIn, 
  UserPlus, 
  Fingerprint, 
  Lock,
  Terminal,
  Activity,
  Check
} from './Icons';

interface LandingProps {
  onLogin: () => void;
}

const Landing: React.FC<LandingProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'hero' | 'login' | 'register'>('hero');
  const [authStep, setAuthStep] = useState(0); // 0=Form, 1=Verifying, 2=Success
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Simulated typing effect for the hero text
  const [heroText, setHeroText] = useState('');
  const fullText = "THE CLOUD IS DEAD. LONG LIVE THE MESH.";

  useEffect(() => {
    if (mode === 'hero') {
      let i = 0;
      const interval = setInterval(() => {
        setHeroText(fullText.slice(0, i));
        i++;
        if (i > fullText.length) clearInterval(interval);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [mode]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthStep(1);
    
    // Simulate secure handshake
    setTimeout(() => {
      onLogin();
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans overflow-hidden relative">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,153,0,0.1),transparent_70%)]"></div>
        <div className="absolute inset-0" style={{ 
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', 
            backgroundSize: '50px 50px' 
        }}></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-20 flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-sws-orange rounded flex items-center justify-center font-bold text-black shadow-[0_0_20px_rgba(255,153,0,0.5)]">SWS</div>
           <span className="font-bold tracking-tight text-xl">Senegal Web Services</span>
        </div>
        <div className="flex items-center gap-6 text-sm font-mono">
           <span className="text-green-500 flex items-center gap-2"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> GRID ONLINE</span>
           {mode === 'hero' && (
             <button 
               onClick={() => setMode('login')}
               className="border border-gray-700 hover:border-sws-orange px-4 py-2 rounded transition-colors"
             >
               ACCESS CONSOLE
             </button>
           )}
        </div>
      </nav>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-4">
        
        {/* HERO MODE */}
        {mode === 'hero' && (
          <div className="text-center max-w-4xl space-y-8 animate-fade-in">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-900 border border-gray-800 text-xs text-gray-400 font-mono mb-4">
               <Globe2 size={12} /> DECENTRALIZED INFRASTRUCTURE PROTOCOL V3.0
             </div>
             
             <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-tight">
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500">
                 {heroText}
               </span>
               <span className="animate-pulse text-sws-orange">_</span>
             </h1>
             
             <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
               Monetize your idle hardware. Deploy containers on a distributed mesh of "Zombie Nodes." 
               No data centers. No downtime. Pure resilience.
             </p>

             <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-12">
               <button 
                 onClick={() => setMode('register')}
                 className="group relative px-8 py-4 bg-sws-orange text-black font-bold text-lg rounded overflow-hidden"
               >
                 <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                 <span className="relative flex items-center gap-2">
                   JOIN THE GRID <ArrowRight size={20} />
                 </span>
               </button>
               
               <button 
                 onClick={() => setMode('login')}
                 className="px-8 py-4 bg-transparent border border-gray-700 hover:border-white text-white font-bold text-lg rounded transition-colors flex items-center gap-2"
               >
                 <LogIn size={20} /> ALREADY A NODE?
               </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 text-left">
                <div className="p-6 bg-[#0f0f0f] border border-gray-800 rounded-xl hover:border-sws-orange/50 transition-colors group">
                   <Cpu size={32} className="text-gray-500 group-hover:text-sws-orange mb-4 transition-colors" />
                   <h3 className="font-bold text-lg mb-2">Hardware Agnostic</h3>
                   <p className="text-sm text-gray-400">Run the SWS Hypervisor on anything. From old laptops to gaming rigs. We handle the virtualization.</p>
                </div>
                <div className="p-6 bg-[#0f0f0f] border border-gray-800 rounded-xl hover:border-green-500/50 transition-colors group">
                   <Zap size={32} className="text-gray-500 group-hover:text-green-500 mb-4 transition-colors" />
                   <h3 className="font-bold text-lg mb-2">Earn Passive Income</h3>
                   <p className="text-sm text-gray-400">Get paid in real-time for every CPU cycle and GB of RAM you contribute to the mesh.</p>
                </div>
                <div className="p-6 bg-[#0f0f0f] border border-gray-800 rounded-xl hover:border-blue-500/50 transition-colors group">
                   <ShieldCheck size={32} className="text-gray-500 group-hover:text-blue-500 mb-4 transition-colors" />
                   <h3 className="font-bold text-lg mb-2">Encrypted Tunnel</h3>
                   <p className="text-sm text-gray-400">All traffic is routed through a WireGuard SD-WAN. Your home IP is never exposed.</p>
                </div>
             </div>
          </div>
        )}

        {/* AUTH MODE (LOGIN/REGISTER) */}
        {(mode === 'login' || mode === 'register') && (
          <div className="w-full max-w-md relative animate-fade-in">
             <button 
               onClick={() => setMode('hero')}
               className="absolute -top-12 left-0 text-sm text-gray-500 hover:text-white flex items-center gap-2"
             >
               ← BACK TO HOME
             </button>

             <div className="bg-[#111] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden relative">
                {/* Auth Header */}
                <div className="p-8 pb-0">
                   <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center mb-6 border border-gray-800">
                      {mode === 'login' ? <Lock className="text-sws-orange"/> : <UserPlus className="text-sws-orange"/>}
                   </div>
                   <h2 className="text-2xl font-bold text-white mb-2">
                     {mode === 'login' ? 'Welcome Back, Admin.' : 'Initialize Node.'}
                   </h2>
                   <p className="text-gray-500 text-sm">
                     {mode === 'login' 
                       ? 'Authenticate to access your dashboard and wallet.' 
                       : 'Create an identity to begin provisioning hardware.'}
                   </p>
                </div>

                {/* Form */}
                <div className="p-8">
                   {authStep === 0 ? (
                     <form onSubmit={handleAuthSubmit} className="space-y-5">
                       <div>
                         <label className="block text-xs font-mono text-gray-500 uppercase mb-1">Grid Identity (Email)</label>
                         <input 
                           type="email" 
                           required
                           value={email}
                           onChange={e => setEmail(e.target.value)}
                           className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-sws-orange focus:ring-1 focus:ring-sws-orange outline-none transition-all"
                           placeholder="admin@sws.cloud"
                         />
                       </div>
                       
                       <div>
                         <label className="block text-xs font-mono text-gray-500 uppercase mb-1">Passphrase</label>
                         <input 
                           type="password"
                           required 
                           value={password}
                           onChange={e => setPassword(e.target.value)}
                           className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-sws-orange focus:ring-1 focus:ring-sws-orange outline-none transition-all"
                           placeholder="••••••••••••"
                         />
                       </div>

                       {mode === 'register' && (
                         <div className="animate-fade-in">
                           <label className="block text-xs font-mono text-gray-500 uppercase mb-1">Region</label>
                           <select className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-sws-orange outline-none">
                              <option>Senegal (Dakar-1)</option>
                              <option>Ivory Coast (Abidjan-1)</option>
                              <option>Nigeria (Lagos-1)</option>
                           </select>
                         </div>
                       )}

                       <button 
                         type="submit"
                         className="w-full bg-white hover:bg-gray-200 text-black font-bold py-3 rounded-lg mt-4 flex items-center justify-center gap-2 transition-colors"
                       >
                         {mode === 'login' ? 'AUTHENTICATE' : 'GENERATE KEYS'} <ArrowRight size={16}/>
                       </button>
                     </form>
                   ) : (
                     <div className="flex flex-col items-center justify-center py-8 space-y-4">
                        <div className="relative">
                           <div className="w-16 h-16 rounded-full border-2 border-sws-orange border-t-transparent animate-spin"></div>
                           <div className="absolute inset-0 flex items-center justify-center">
                              <Fingerprint className="text-sws-orange animate-pulse" />
                           </div>
                        </div>
                        <div className="text-center space-y-1">
                           <h3 className="text-white font-mono font-bold">VERIFYING HANDSHAKE</h3>
                           <div className="text-xs text-gray-500 font-mono">
                              Encrypting tunnel...<br/>
                              Syncing with mesh controller...
                           </div>
                        </div>
                     </div>
                   )}
                </div>

                {/* Footer Switch */}
                {authStep === 0 && (
                  <div className="bg-[#0a0a0a] p-4 text-center border-t border-gray-800">
                    <button 
                      onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                      className="text-sm text-gray-400 hover:text-sws-orange transition-colors"
                    >
                      {mode === 'login' ? "Don't have a node ID? Join the Grid" : "Already provisioned? Login"}
                    </button>
                  </div>
                )}
             </div>
          </div>
        )}
      </main>

      {/* Decorative Footer Ticker */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur border-t border-gray-900 py-2 px-6 flex justify-between items-center text-[10px] font-mono text-gray-600 z-20">
         <div className="flex gap-4">
            <span>STATUS: <span className="text-green-500">NOMINAL</span></span>
            <span>NODES: 4,092</span>
            <span>CAPACITY: 84 PB</span>
         </div>
         <div className="flex gap-4">
            <span>SWS PROTOCOL v3.0.1</span>
            <span>LATENCY: 14ms</span>
         </div>
      </div>

    </div>
  );
};

export default Landing;