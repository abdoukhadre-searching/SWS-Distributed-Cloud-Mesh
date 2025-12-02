import React, { useState } from 'react';
import { LayoutDashboard, PlusCircle, Network, LogIn, ShoppingBag, Globe } from './components/Icons';
import Dashboard from './components/Dashboard';
import Installer from './components/Installer';
import Architecture from './components/Architecture';
import Landing from './components/Landing';
import Marketplace from './components/Marketplace';
import { Node, NodeStatus } from './types';

// Mock Data
const INITIAL_NODES: Node[] = [
  {
    id: 'SWS-DKR-001',
    name: 'Moussa-GamingPC',
    subdomain: 'moussa-games',
    owner: 'Moussa D.',
    location: 'Dakar, Plateau',
    status: NodeStatus.ONLINE,
    specs: { cpu: 'Ryzen 7', ramTotal: '32GB', isHypervisorInstalled: true, hypervisorType: 'firecracker' },
    stats: { cpuUsage: 45, ramUsage: 60, diskUsage: 30, temperature: 65 },
    network: { latency: 24, uploadSpeed: 50, downloadSpeed: 100, connectionType: 'Ethernet', ipAddress: '192.168.1.10', isTunnelActive: true },
    earnings: { today: 450, total: 12500, ratePerHour: 25, lastPayoutDate: '2023-10-01' },
    hostedApps: [
        { id: 'app-1', name: 'Minecraft Server', type: 'Gaming', port: 25565, url: 'minecraft.moussa-games.sws.mesh', status: 'running' },
        { id: 'app-2', name: 'Personal Blog', type: 'Web', port: 80, url: 'blog.moussa-games.sws.mesh', status: 'running' },
        { id: 'app-3', name: 'Postgres DB', type: 'Database', port: 5432, url: 'db.moussa-games.sws.mesh', status: 'running' }
    ]
  },
  {
    id: 'SWS-STL-042',
    name: 'CyberCafe-Host-04',
    subdomain: 'cyber-alpha',
    owner: 'Cyber Alpha',
    location: 'Saint-Louis',
    status: NodeStatus.UNSTABLE,
    specs: { cpu: 'Intel i5', ramTotal: '16GB', isHypervisorInstalled: true, hypervisorType: 'kvm' },
    stats: { cpuUsage: 89, ramUsage: 92, diskUsage: 80, temperature: 78 },
    network: { latency: 120, uploadSpeed: 10, downloadSpeed: 25, connectionType: 'WiFi', ipAddress: '10.0.0.5', isTunnelActive: true },
    earnings: { today: 120, total: 3400, ratePerHour: 15, lastPayoutDate: '2023-09-28' },
    hostedApps: [
        { id: 'app-4', name: 'Cache Proxy', type: 'Web', port: 8080, url: 'proxy.cyber-alpha.sws.mesh', status: 'running' }
    ]
  },
  {
    id: 'SWS-MBOUR-09',
    name: 'Fatima-Laptop-Pro',
    subdomain: 'fatima-dev',
    owner: 'Fatima S.',
    location: 'Mbour',
    status: NodeStatus.ONLINE,
    specs: { cpu: 'M2 Silicon', ramTotal: '16GB', isHypervisorInstalled: true, hypervisorType: 'qemu' },
    stats: { cpuUsage: 12, ramUsage: 40, diskUsage: 15, temperature: 45 },
    network: { latency: 15, uploadSpeed: 200, downloadSpeed: 200, connectionType: 'WiFi', ipAddress: '172.16.0.4', isTunnelActive: true },
    earnings: { today: 600, total: 45000, ratePerHour: 35, lastPayoutDate: '2023-10-05' },
    hostedApps: [
        { id: 'app-5', name: 'Node API', type: 'Dev', port: 3000, url: 'api.fatima-dev.sws.mesh', status: 'running' },
        { id: 'app-6', name: 'Redis', type: 'Database', port: 6379, url: 'cache.fatima-dev.sws.mesh', status: 'running' }
    ]
  }
];

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState<'dashboard' | 'installer' | 'architecture' | 'marketplace'>('dashboard');
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);

  const handleInstallerComplete = () => {
    const newNode: Node = {
      id: `SWS-DKR-${Math.floor(Math.random() * 1000)}`,
      name: 'New-Node-Admin',
      subdomain: `node-${Math.floor(Math.random() * 10000)}`,
      owner: 'You',
      location: 'Localhost',
      status: NodeStatus.ONLINE,
      specs: { cpu: 'Detected', ramTotal: 'Detected', isHypervisorInstalled: true, hypervisorType: 'firecracker' },
      stats: { cpuUsage: 5, ramUsage: 10, diskUsage: 2, temperature: 40 },
      network: { latency: 5, uploadSpeed: 500, downloadSpeed: 500, connectionType: 'Ethernet', ipAddress: '127.0.0.1', isTunnelActive: true },
      earnings: { today: 0, total: 0, ratePerHour: 20, lastPayoutDate: '-' },
      hostedApps: []
    };
    setNodes(prev => [...prev, newNode]);
    setView('dashboard');
  };

  const handleMarketplaceDeploy = (nodeId: string, appName: string, cost: number) => {
    setNodes(prevNodes => prevNodes.map(node => {
      if (node.id === nodeId) {
        // Generate a URL based on the app name and node subdomain
        const appSlug = appName.split(' ')[0].toLowerCase();
        const newApp = {
            id: `app-${Math.floor(Math.random() * 9999)}`,
            name: appName,
            type: 'App',
            port: 80,
            url: `${appSlug}.${node.subdomain}.sws.mesh`,
            status: 'running' as const
        };

        return {
          ...node,
          hostedApps: [...node.hostedApps, newApp],
          stats: {
             ...node.stats,
             cpuUsage: Math.min(100, node.stats.cpuUsage + 10), // Simulate load increase
             ramUsage: Math.min(100, node.stats.ramUsage + 15)
          }
        };
      }
      return node;
    }));
    // Could also deduct balance here
    alert(`Successfully deployed ${appName} to ${nodeId}. 
    
    Credits deducted: ${cost} FCFA.
    Redirecting to Dashboard...`);
    setView('dashboard');
  };

  const handleUpdateNode = (updatedNode: Node) => {
      setNodes(prev => prev.map(n => n.id === updatedNode.id ? updatedNode : n));
  };

  if (!isAuthenticated) {
    return <Landing onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-gray-200 font-sans flex flex-col animate-fade-in">
      <header className="h-16 border-b border-gray-800 bg-[#141414] flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 px-8 bg-sws-orange rounded flex items-center justify-center font-bold text-black text-xl shadow-[0_0_15px_rgba(255,153,0,0.3)]">
            SWS
          </div>
          <div>
             <h1 className="font-bold text-lg leading-none tracking-tight">Senegal Web Services</h1>
             <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Distributed Cloud Mesh</span>
          </div>
        </div>

        <nav className="flex items-center gap-2 bg-black/30 p-1 rounded-lg border border-gray-800">
           <button 
             onClick={() => setView('dashboard')}
             className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-all ${view === 'dashboard' ? 'bg-gray-800 text-white shadow-inner' : 'text-gray-500 hover:text-gray-300'}`}
           >
             <LayoutDashboard size={16} /> Overview
           </button>
           <button 
             onClick={() => setView('architecture')}
             className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-all ${view === 'architecture' ? 'bg-gray-800 text-white shadow-inner' : 'text-gray-500 hover:text-gray-300'}`}
           >
             <Network size={16} /> Topology
           </button>
           <button 
             onClick={() => setView('marketplace')}
             className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-all ${view === 'marketplace' ? 'bg-gray-800 text-white shadow-inner' : 'text-gray-500 hover:text-gray-300'}`}
           >
             <ShoppingBag size={16} /> Marketplace
           </button>
           <button 
             onClick={() => setView('installer')}
             className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-all ${view === 'installer' ? 'bg-sws-orange text-black shadow-[0_0_10px_rgba(255,153,0,0.4)]' : 'text-gray-500 hover:text-gray-300'}`}
           >
             <PlusCircle size={16} /> Add Node
           </button>
        </nav>

        <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
           <div className="flex items-center gap-1"><Globe size={14} className="text-blue-500" /><span>Region: SN-DKR-1</span></div>
           <button onClick={() => setIsAuthenticated(false)} className="hover:text-white transition-colors" title="Logout"><LogIn size={14} className="rotate-180"/></button>
        </div>
      </header>

      <main className="flex-1 overflow-auto relative">
        <div className="absolute inset-0 z-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #FF9900 0%, transparent 50%)' }}></div>
        <div className="relative z-10 w-full mx-auto">
           {view === 'dashboard' && <div className="max-w-7xl mx-auto py-8"><Dashboard nodes={nodes} onUpdateNode={handleUpdateNode} /></div>}
           {view === 'architecture' && <Architecture nodes={nodes} />}
           {view === 'marketplace' && <Marketplace nodes={nodes} onDeploy={handleMarketplaceDeploy} />}
           {view === 'installer' && <div className="max-w-7xl mx-auto py-8 px-6 mt-12"><Installer onComplete={handleInstallerComplete} /></div>}
        </div>
      </main>
    </div>
  );
};

export default App;