import React, { useState } from 'react';
import { 
  Box, 
  Database, 
  Globe, 
  Gamepad2, 
  Code2, 
  Zap, 
  Check,
  Server,
  ArrowRight,
  X,
  Cpu,
  Activity,
  Loader,
  Wifi
} from './Icons';
import { Node, NodeStatus } from '../types';

interface MarketplaceProps {
  nodes: Node[];
  onDeploy: (nodeId: string, appName: string, cost: number) => void;
}

const APPS = [
  {
    id: 'minecraft',
    name: 'Minecraft Server',
    category: 'Gaming',
    icon: Gamepad2,
    description: 'Java Edition server. Pre-configured with 4GB RAM allocation.',
    specs: { cpu: 2, ram: '4GB' },
    cost: 15, // FCFA/hr
    color: 'text-green-500',
    borderColor: 'group-hover:border-green-500'
  },
  {
    id: 'wordpress',
    name: 'WordPress Blog',
    category: 'Web',
    icon: Globe,
    description: 'The world\'s most popular CMS. Includes MariaDB database.',
    specs: { cpu: 1, ram: '1GB' },
    cost: 8,
    color: 'text-blue-500',
    borderColor: 'group-hover:border-blue-500'
  },
  {
    id: 'postgres',
    name: 'PostgreSQL DB',
    category: 'Database',
    icon: Database,
    description: 'Enterprise class relational database version 16.0.',
    specs: { cpu: 1, ram: '2GB' },
    cost: 10,
    color: 'text-purple-500',
    borderColor: 'group-hover:border-purple-500'
  },
  {
    id: 'node',
    name: 'Node.js API Starter',
    category: 'Dev',
    icon: Code2,
    description: 'Express.js boilerplate with Swagger and Jest pre-installed.',
    specs: { cpu: 0.5, ram: '512MB' },
    cost: 5,
    color: 'text-yellow-500',
    borderColor: 'group-hover:border-yellow-500'
  },
  {
    id: 'nginx',
    name: 'Nginx Load Balancer',
    category: 'Web',
    icon: Server,
    description: 'High performance HTTP server and reverse proxy.',
    specs: { cpu: 0.5, ram: '256MB' },
    cost: 3,
    color: 'text-red-500',
    borderColor: 'group-hover:border-red-500'
  }
];

const Marketplace: React.FC<MarketplaceProps> = ({ nodes, onDeploy }) => {
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [deployStep, setDeployStep] = useState<'select' | 'provisioning' | 'success'>('select');

  const onlineNodes = nodes.filter(n => n.status === NodeStatus.ONLINE);

  const handleOpenModal = (app: any) => {
    setSelectedApp(app);
    setDeployStep('select');
    setSelectedNodeId(null);
  };

  const handleCloseModal = () => {
    setSelectedApp(null);
    setDeployStep('select');
  };

  const handleDeploy = () => {
    if (!selectedApp || !selectedNodeId) return;
    
    setDeployStep('provisioning');
    
    // Simulate provisioning delay
    setTimeout(() => {
        setDeployStep('success');
        // Trigger actual logic in App
        setTimeout(() => {
            onDeploy(selectedNodeId, selectedApp.name, selectedApp.cost);
            handleCloseModal();
        }, 1500);
    }, 2000);
  };

  // Find best node (simple logic: lowest CPU usage)
  const bestNode = onlineNodes.sort((a, b) => a.stats.cpuUsage - b.stats.cpuUsage)[0];

  return (
    <div className="max-w-7xl mx-auto py-8 px-6 space-y-8 animate-fade-in relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-gray-800 pb-6">
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">App Marketplace</h2>
           <p className="text-gray-400">One-click deployments optimized for the SWS Mesh.</p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <span className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-400">Gaming</span>
          <span className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-400">Web</span>
          <span className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-400">Database</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {APPS.map((app) => (
          <div key={app.id} className={`bg-sws-panel border border-gray-800 rounded-xl p-6 relative group transition-all hover:-translate-y-1 hover:shadow-2xl ${app.borderColor}`}>
             <div className="flex justify-between items-start mb-4">
               <div className={`p-3 bg-gray-900 rounded-lg ${app.color}`}>
                 <app.icon size={28} />
               </div>
               <div className="text-right">
                 <div className="text-lg font-bold text-white">{app.cost} FCFA</div>
                 <div className="text-[10px] text-gray-500 uppercase">per hour</div>
               </div>
             </div>

             <h3 className="text-xl font-bold text-white mb-2">{app.name}</h3>
             <p className="text-sm text-gray-400 h-10 mb-6">{app.description}</p>

             {/* Specs */}
             <div className="grid grid-cols-2 gap-2 mb-6 text-xs font-mono text-gray-500">
                <div className="flex items-center gap-2 bg-black/20 p-2 rounded">
                  <Zap size={12} /> {app.specs.cpu} vCPU
                </div>
                <div className="flex items-center gap-2 bg-black/20 p-2 rounded">
                  <Box size={12} /> {app.specs.ram} RAM
                </div>
             </div>

             <button 
                onClick={() => handleOpenModal(app)}
                className="w-full py-3 bg-gray-800 hover:bg-sws-orange hover:text-black text-white font-bold rounded flex items-center justify-center gap-2 transition-all group-hover:shadow-[0_0_15px_rgba(255,153,0,0.3)]"
             >
                Deploy Now <ArrowRight size={16} />
             </button>
          </div>
        ))}

        {/* Custom Container Card */}
        <div className="border border-dashed border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-gray-500 transition-colors cursor-pointer group">
           <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mb-4 group-hover:bg-gray-800">
             <Box size={32} className="text-gray-500" />
           </div>
           <h3 className="font-bold text-white mb-1">Custom Container</h3>
           <p className="text-sm text-gray-500 mb-4">Pull any image from Docker Hub</p>
           <span className="text-xs text-sws-orange font-mono group-hover:underline">Configure Spec &rarr;</span>
        </div>
      </div>

      {/* Deployment Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-[#1a1a1a] border border-gray-700 rounded-lg w-full max-w-2xl shadow-2xl relative overflow-hidden">
                
                {/* Modal Header */}
                <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-[#111]">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 bg-gray-900 rounded ${selectedApp.color}`}><selectedApp.icon size={20}/></div>
                        <h3 className="text-xl font-bold font-mono text-white">
                            {deployStep === 'select' && `Deploy ${selectedApp.name}`}
                            {deployStep === 'provisioning' && `Provisioning ${selectedApp.name}...`}
                            {deployStep === 'success' && `Deployment Complete`}
                        </h3>
                    </div>
                    <button onClick={handleCloseModal} className="text-gray-500 hover:text-white"><X size={20}/></button>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                    {deployStep === 'select' && (
                        <div className="space-y-6">
                            <div className="flex items-start gap-4 p-4 bg-gray-900/50 border border-gray-800 rounded-lg">
                                <Activity className="text-blue-500 mt-1" size={20} />
                                <div>
                                    <h4 className="font-bold text-sm text-gray-300">Deployment Requirements</h4>
                                    <p className="text-xs text-gray-500 mt-1">
                                        This application requires {selectedApp.specs.cpu} vCPUs and {selectedApp.specs.ram} RAM. 
                                        Estimated cost: <span className="text-white font-bold">{selectedApp.cost} FCFA/hr</span>.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-bold text-gray-300 mb-3 flex items-center justify-between">
                                    <span>Select Host Node</span>
                                    <span className="text-xs font-normal text-sws-orange animate-pulse">AI Recommendation: {bestNode?.name}</span>
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                                    {onlineNodes.map(node => (
                                        <div 
                                            key={node.id} 
                                            onClick={() => setSelectedNodeId(node.id)}
                                            className={`p-3 rounded border cursor-pointer transition-all flex justify-between items-center ${selectedNodeId === node.id ? 'bg-sws-orange text-black border-sws-orange' : 'bg-black border-gray-700 hover:border-gray-500'}`}
                                        >
                                            <div>
                                                <div className="font-bold text-xs">{node.name}</div>
                                                <div className={`text-[10px] ${selectedNodeId === node.id ? 'text-black/70' : 'text-gray-500'}`}>{node.specs.cpu} • {node.network.connectionType}</div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-mono text-xs font-bold">{node.stats.cpuUsage}% CPU</div>
                                                {bestNode?.id === node.id && (
                                                    <div className={`text-[9px] font-bold uppercase ${selectedNodeId === node.id ? 'text-black' : 'text-sws-orange'}`}>Best Match</div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {deployStep === 'provisioning' && (
                        <div className="flex flex-col items-center justify-center py-12 space-y-6">
                            <div className="relative">
                                <div className="w-20 h-20 rounded-full border-4 border-gray-800 border-t-sws-orange animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <selectedApp.icon className="text-gray-500 animate-pulse" size={24}/>
                                </div>
                            </div>
                            <div className="space-y-2 text-center font-mono text-sm">
                                <div className="text-green-500">→ Pulling Docker Image...</div>
                                <div className="text-green-500 delay-75">→ Configuring Virtual Network...</div>
                                <div className="text-gray-500 animate-pulse">→ Starting Container on {nodes.find(n => n.id === selectedNodeId)?.name}...</div>
                            </div>
                        </div>
                    )}

                    {deployStep === 'success' && (
                        <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
                            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4 text-black shadow-[0_0_20px_rgba(34,197,94,0.5)]">
                                <Check size={32} strokeWidth={3} />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Service Deployed!</h3>
                            <p className="text-gray-400 text-sm max-w-sm">
                                <strong>{selectedApp.name}</strong> is now running on <strong>{nodes.find(n => n.id === selectedNodeId)?.name}</strong>.
                                Access it via the Dashboard Console.
                            </p>
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                {deployStep === 'select' && (
                    <div className="p-6 border-t border-gray-800 flex justify-end gap-3 bg-[#111]">
                        <button onClick={handleCloseModal} className="px-4 py-2 text-sm text-gray-500 hover:text-white transition-colors">Cancel</button>
                        <button 
                            onClick={handleDeploy}
                            disabled={!selectedNodeId}
                            className="px-6 py-2 bg-sws-orange disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-600 text-black font-bold rounded shadow-lg shadow-orange-500/20 transition-all flex items-center gap-2"
                        >
                            <Zap size={16} fill="currentColor"/> Launch Instance
                        </button>
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;