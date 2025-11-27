import React, { useState } from 'react';
import { Node, NodeStatus } from '../types';
import { Server, Wifi, Zap, Cpu, Activity, AlertTriangle, ShieldCheck, Wallet, Banknote, TrendingUp } from './Icons';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { analyzeNetworkHealth } from '../services/geminiService';

const mockData = [
  { time: '10:00', usage: 45 },
  { time: '10:05', usage: 52 },
  { time: '10:10', usage: 48 },
  { time: '10:15', usage: 61 },
  { time: '10:20', usage: 55 },
  { time: '10:25', usage: 67 },
  { time: '10:30', usage: 60 }
];

const earningData = [
  { day: 'Mon', amount: 3500 },
  { day: 'Tue', amount: 4200 },
  { day: 'Wed', amount: 3800 },
  { day: 'Thu', amount: 5100 },
  { day: 'Fri', amount: 4900 },
  { day: 'Sat', amount: 6200 },
  { day: 'Sun', amount: 5800 }
];

interface DashboardProps {
  nodes: Node[];
}

const Dashboard: React.FC<DashboardProps> = ({ nodes }) => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAiAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeNetworkHealth(nodes);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  // Calculate Total Balance from all nodes (Mock logic)
  const totalBalance = nodes.reduce((acc, node) => acc + node.earnings.total, 0);
  const todayEarnings = nodes.reduce((acc, node) => acc + node.earnings.today, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Wallet Card */}
        <div className="bg-gradient-to-br from-gray-900 to-black p-4 rounded-lg border border-gray-800 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wallet size={64} className="text-sws-orange"/>
          </div>
          <div className="flex justify-between items-start relative z-10">
            <div className="text-gray-400 text-sm flex items-center gap-2">
              <Banknote size={14} /> Balance
            </div>
            <div className="bg-green-900/40 text-green-400 text-[10px] px-2 py-0.5 rounded font-bold border border-green-800">
              READY
            </div>
          </div>
          <div className="relative z-10 mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">
              {totalBalance.toLocaleString()} <span className="text-sm font-normal text-sws-orange">FCFA</span>
            </div>
            <div className="text-xs text-green-500 flex items-center gap-1 mt-1">
              <TrendingUp size={12} />
              +{todayEarnings} FCFA today
            </div>
          </div>
          <div className="mt-3 relative z-10">
            <button className="w-full py-1.5 bg-sws-orange hover:bg-orange-600 text-black text-xs font-bold rounded flex items-center justify-center gap-2 transition-colors">
              Withdraw (Wave/OM)
            </button>
          </div>
        </div>

        <div className="bg-sws-panel p-4 rounded-lg border border-gray-800 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="text-gray-400 text-sm">Active Nodes</div>
            <Server size={18} className="text-sws-orange" />
          </div>
          <div className="text-2xl font-bold mt-2">{nodes.length} <span className="text-xs font-normal text-gray-500">/ 50 cap</span></div>
        </div>
        <div className="bg-sws-panel p-4 rounded-lg border border-gray-800 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="text-gray-400 text-sm">Grid Load</div>
            <Activity size={18} className="text-green-400" />
          </div>
          <div className="text-2xl font-bold mt-2">42% <span className="text-xs font-normal text-gray-500">avg</span></div>
        </div>
        <div className="bg-sws-panel p-4 rounded-lg border border-gray-800 flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start relative z-10">
            <div className="text-gray-400 text-sm">Power Usage</div>
            <Zap size={18} className="text-yellow-400" />
          </div>
          <div className="text-2xl font-bold mt-2 relative z-10">2.4 <span className="text-xs font-normal text-gray-500">kW/h</span></div>
          <div className="absolute -bottom-4 -right-4 opacity-10 text-yellow-500">
             <Zap size={64} />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Node List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-white flex items-center gap-2">
               <Wifi className="text-sws-orange" size={24}/>
               Connected "Zombie" Nodes
             </h2>
             <button 
              onClick={handleAiAnalyze}
              disabled={isAnalyzing}
              className="text-xs bg-indigo-900/50 hover:bg-indigo-900 border border-indigo-500 text-indigo-300 px-3 py-1.5 rounded flex items-center gap-2 transition-colors"
            >
              <Cpu size={14} />
              {isAnalyzing ? 'Scanning...' : 'AI Network Audit'}
            </button>
          </div>

          {aiAnalysis && (
            <div className="bg-gradient-to-r from-indigo-900/20 to-purple-900/20 border border-indigo-500/30 p-4 rounded-lg text-sm text-indigo-200 animate-fade-in flex gap-3">
              <div className="mt-1"><Zap size={16} className="text-yellow-400" /></div>
              <div>
                <strong className="block text-white mb-1">SWS Intelligence Report:</strong>
                {aiAnalysis}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nodes.map(node => (
              <div 
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`cursor-pointer p-4 rounded-lg border transition-all hover:scale-[1.01] ${
                  selectedNode?.id === node.id 
                    ? 'bg-sws-panel border-sws-orange ring-1 ring-sws-orange' 
                    : 'bg-sws-panel border-gray-800 hover:border-gray-600'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-bold text-white">{node.name}</div>
                    <div className="text-xs text-gray-500 font-mono">{node.id}</div>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    node.status === NodeStatus.ONLINE ? 'bg-green-900/30 text-green-400 border border-green-800' :
                    node.status === NodeStatus.UNSTABLE ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800' :
                    'bg-red-900/30 text-red-400 border border-red-800'
                  }`}>
                    {node.status}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                   <div>
                     <span className="text-gray-500 block">CPU Load</span>
                     <div className="w-full bg-gray-700 h-1.5 rounded-full mt-1">
                       <div 
                         className="h-full bg-blue-500 rounded-full" 
                         style={{ width: `${node.stats.cpuUsage}%` }}
                       />
                     </div>
                   </div>
                   <div>
                     <span className="text-gray-500 block">Earned (24h)</span>
                     <div className="text-green-400 font-mono font-bold mt-0.5">
                       +{node.earnings.today} FCFA
                     </div>
                   </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-800 flex justify-between items-center text-xs text-gray-400 font-mono">
                  <div className="flex items-center gap-1">
                     <Wifi size={12} className={node.network.connectionType === 'WiFi' ? 'text-sws-orange' : 'text-gray-600'} />
                     {node.network.connectionType}
                  </div>
                  <div className="flex items-center gap-1">
                    {node.network.isTunnelActive ? (
                      <span className="text-green-500 flex items-center gap-1"><ShieldCheck size={10}/> Tunnel OK</span>
                    ) : (
                      <span className="text-red-500 flex items-center gap-1"><AlertTriangle size={10}/> Exposed</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="bg-sws-panel border border-gray-800 rounded-lg p-6 flex flex-col h-full">
           {selectedNode ? (
             <>
               <div className="mb-6">
                 <h3 className="text-lg font-bold text-white mb-1">{selectedNode.name}</h3>
                 <p className="text-xs text-gray-500">Owned by {selectedNode.owner} • {selectedNode.location}</p>
                 <div className="mt-3 flex items-center gap-2 bg-green-900/20 p-2 rounded border border-green-900/50">
                   <div className="bg-green-500 rounded-full p-1"><Banknote size={12} className="text-black"/></div>
                   <div>
                      <div className="text-[10px] text-gray-400 uppercase tracking-wider">Current Rate</div>
                      <div className="text-sm font-bold text-green-400">{selectedNode.earnings.ratePerHour} FCFA <span className="text-gray-500">/ hour</span></div>
                   </div>
                 </div>
               </div>
               
               <div className="space-y-6">
                 <div>
                   <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">Income History (7 Days)</label>
                   <div className="h-24 w-full mt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={earningData}>
                          <defs>
                            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="amount" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>
                 </div>

                 <div>
                   <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">Real-time Load</label>
                   <div className="h-24 w-full mt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={mockData}>
                          <defs>
                            <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#FF9900" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#FF9900" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="usage" stroke="#FF9900" fillOpacity={1} fill="url(#colorUsage)" />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div className="bg-black/20 p-3 rounded border border-gray-800">
                     <div className="text-gray-500 text-xs">Latency</div>
                     <div className="text-lg font-mono text-white">{selectedNode.network.latency}ms</div>
                   </div>
                   <div className="bg-black/20 p-3 rounded border border-gray-800">
                     <div className="text-gray-500 text-xs">Temp</div>
                     <div className="text-lg font-mono text-white">{selectedNode.stats.temperature}°C</div>
                   </div>
                 </div>

                 <div>
                   <label className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-2 block">Hosted Micro-Services</label>
                   <div className="space-y-2">
                     {[...Array(selectedNode.hostedApps)].map((_, i) => (
                       <div key={i} className="flex items-center gap-2 text-xs text-gray-300 bg-gray-800/50 p-2 rounded">
                          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                          <span>docker-container-{100 + i}</span>
                       </div>
                     ))}
                   </div>
                 </div>

                 <div className="mt-auto pt-4">
                    <button className="w-full py-2 bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50 rounded text-xs font-bold uppercase tracking-wider transition-colors">
                      Reboot Hypervisor
                    </button>
                 </div>
               </div>
             </>
           ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-600 space-y-4">
               <Server size={48} className="opacity-20" />
               <p className="text-sm">Select a node to view details</p>
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;