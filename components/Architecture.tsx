import React from 'react';
import { Node, NodeStatus } from '../types';
import { 
  Server, 
  Globe, 
  Database, 
  Lock, 
  ShieldCheck, 
  Wifi, 
  Cpu, 
  Layers, 
  Box, 
  Zap,
  Terminal,
  Globe2
} from './Icons';

interface ArchitectureProps {
  nodes: Node[];
}

const Architecture: React.FC<ArchitectureProps> = ({ nodes }) => {
  const onlineNodes = nodes.filter(n => n.status === NodeStatus.ONLINE);

  return (
    <div className="p-8 h-full min-h-screen bg-[#0a0a0a] text-gray-200 overflow-hidden relative">
      {/* Background Grid */}
      <div className="absolute inset-0 z-0 opacity-10" 
           style={{ backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center space-y-12">
        
        {/* LAYER 1: THE PUBLIC INTERNET & USERS */}
        <div className="w-full text-center space-y-4">
           <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-blue-900/20 border border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
              <Globe className="text-blue-400 animate-pulse" size={24} />
              <span className="font-mono text-blue-200 font-bold tracking-widest">PUBLIC INTERNET / TRAFFIC ENTRY</span>
           </div>
           <div className="text-xs text-gray-500 font-mono">*.sws.mesh (Wildcard DNS)</div>
           
           {/* Downward flow lines */}
           <div className="flex justify-center h-12 relative overflow-hidden">
              <div className="w-px h-full bg-gradient-to-b from-blue-500 to-transparent absolute"></div>
              <div className="w-1 h-3 bg-blue-400 absolute top-0 animate-[drop_1.5s_infinite]"></div>
           </div>
        </div>

        {/* LAYER 2: CONTROL PLANE (SWS CLOUD) */}
        <div className="w-full max-w-4xl bg-[#151515] border border-gray-700 rounded-xl p-6 relative shadow-2xl">
           <div className="absolute -top-3 left-6 bg-[#151515] px-2 text-xs font-mono text-gray-500 border border-gray-700 rounded uppercase">Layer 1: Control Plane</div>
           
           <div className="flex justify-around items-center">
              {/* Load Balancer */}
              <div className="flex flex-col items-center gap-2 group">
                 <div className="p-4 rounded-lg bg-gray-800 border border-gray-600 group-hover:border-sws-orange transition-colors relative">
                    <Globe2 size={32} className="text-blue-400" />
                    <div className="absolute -right-1 -top-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                 </div>
                 <span className="text-xs font-mono text-gray-400">Reverse Proxy (Caddy/Nginx)</span>
                 <span className="text-[9px] text-gray-600">Routes *.sws.mesh &rarr; Tunnel ID</span>
              </div>

              {/* The Brain */}
              <div className="flex flex-col items-center gap-2">
                 <div className="p-6 rounded-lg bg-sws-panel border border-sws-orange shadow-[0_0_15px_rgba(255,153,0,0.2)]">
                    <Server size={40} className="text-sws-orange" />
                 </div>
                 <span className="text-sm font-bold text-white">SWS Controller (Node.js)</span>
                 <span className="text-[10px] font-mono text-gray-500">Orchestrator & API</span>
              </div>

              {/* Database */}
              <div className="flex flex-col items-center gap-2 group">
                 <div className="p-4 rounded-lg bg-gray-800 border border-gray-600">
                    <Database size={32} className="text-purple-400" />
                 </div>
                 <span className="text-xs font-mono text-gray-400">Redis / State Store</span>
              </div>
           </div>
        </div>

        {/* CONNECTION: THE VPN TUNNEL */}
        <div className="w-full max-w-2xl h-24 relative flex justify-center items-center">
           {/* The Tunnel Pipe */}
           <div className="absolute w-2 h-full bg-gray-800 rounded-full overflow-hidden">
              <div className="w-full h-12 bg-green-500/50 absolute top-0 animate-[flow_2s_linear_infinite] blur-sm"></div>
           </div>
           
           <div className="z-10 bg-[#0a0a0a] px-4 py-2 border border-green-900/50 rounded-full flex items-center gap-2">
              <Lock size={16} className="text-green-500" />
              <span className="text-xs font-mono text-green-400">WireGuard Encrypted Mesh (Headscale)</span>
           </div>
        </div>

        {/* LAYER 3: THE ZOMBIE GRID */}
        <div className="w-full relative">
           <div className="text-center mb-6">
              <span className="text-xs font-mono text-gray-500 uppercase tracking-[0.2em] border-b border-gray-800 pb-2">Layer 2: Distributed Physical Nodes</span>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {onlineNodes.map((node) => (
                 <div key={node.id} className="relative group">
                    {/* Connection Line to Trunk */}
                    <div className="absolute left-1/2 -top-8 w-px h-8 bg-gray-700 group-hover:bg-green-500 transition-colors"></div>

                    {/* Node Chassis */}
                    <div className="bg-[#1a1a1a] border border-gray-700 rounded-lg p-1 overflow-hidden group-hover:shadow-[0_0_20px_rgba(255,153,0,0.15)] group-hover:border-sws-orange transition-all duration-300">
                       
                       {/* Header: Physical Hardware */}
                       <div className="bg-[#252525] p-3 border-b border-gray-800 flex justify-between items-center">
                          <div className="flex items-center gap-2">
                             <Wifi size={14} className={node.network.connectionType === 'WiFi' ? 'text-yellow-500' : 'text-green-500'} />
                             <span className="text-xs font-bold text-gray-300">{node.name}</span>
                          </div>
                          <span className="text-[10px] font-mono text-sws-orange">*.{node.subdomain}</span>
                       </div>

                       <div className="p-4 space-y-4">
                          
                          {/* Hardware Stats */}
                          <div className="flex justify-between text-[10px] font-mono text-gray-400 mb-2">
                             <span className="flex items-center gap-1"><Cpu size={10}/> {node.specs.cpu}</span>
                             <span className="flex items-center gap-1"><Zap size={10}/> {node.stats.cpuUsage}% Load</span>
                          </div>

                          {/* Visualization Stack inside the Node */}
                          <div className="space-y-1">
                             
                             {/* Component: Agent */}
                             <div className="bg-blue-900/10 border border-blue-900/30 rounded px-2 py-1 flex items-center justify-between">
                                <span className="text-[10px] text-blue-400 font-mono">Go Agent (Daemon)</span>
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                             </div>

                             {/* Component: Hypervisor */}
                             <div className="bg-purple-900/10 border border-purple-900/30 rounded px-2 py-1 flex items-center justify-between">
                                <span className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                                   <Layers size={10} /> 
                                   {node.specs.hypervisorType?.toUpperCase() || 'FIRECRACKER'}
                                </span>
                             </div>

                             {/* Component: Containers */}
                             <div className="bg-gray-900 border border-gray-700 border-dashed rounded p-2 min-h-[40px] flex flex-wrap gap-2">
                                {node.hostedApps.map((app, i) => (
                                   <div key={i} className="group/container relative">
                                      <Box size={16} className="text-sws-orange hover:text-white transition-colors cursor-help" />
                                      {/* Tooltip for container */}
                                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-black text-[9px] text-white rounded opacity-0 group-hover/container:opacity-100 pointer-events-none whitespace-nowrap border border-gray-700 z-20">
                                         {app.url}
                                      </div>
                                   </div>
                                ))}
                                {node.hostedApps.length === 0 && <span className="text-[9px] text-gray-600 italic">Idle...</span>}
                             </div>

                          </div>
                       </div>
                       
                       {/* Footer: Network Interface */}
                       <div className="bg-[#111] py-1 px-3 border-t border-gray-800 flex justify-between items-center">
                          <span className="text-[9px] font-mono text-gray-500 flex items-center gap-1">
                             <Terminal size={8}/> wg0 (Mesh)
                          </span>
                          <div className="flex gap-0.5">
                             <div className="w-0.5 h-2 bg-green-500 animate-[pulse_1s_infinite]"></div>
                             <div className="w-0.5 h-2 bg-green-500 animate-[pulse_1.2s_infinite]"></div>
                             <div className="w-0.5 h-2 bg-green-500 animate-[pulse_0.8s_infinite]"></div>
                          </div>
                       </div>
                    </div>
                 </div>
              ))}
              
              {/* Add Node Placeholder */}
              <div className="border border-gray-800 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-gray-600">
                 <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center mb-2">
                    <Wifi size={20} className="opacity-20" />
                 </div>
                 <span className="text-xs font-mono">Scanning for new nodes...</span>
              </div>
           </div>
        </div>

      </div>

      <style>{`
        @keyframes drop {
          0% { top: -100%; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes flow {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
};

export default Architecture;