import React, { useState, useRef, useEffect } from 'react';
import { Node, NodeStatus } from '../types';
import { Server, Wifi, Zap, Cpu, Activity, AlertTriangle, ShieldCheck, Wallet, Banknote, TrendingUp, Play, Terminal, PlusCircle, Globe, Download, Layers, X, CheckCircle, Loader, Command, MessageSquare, Globe2 } from './Icons';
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

interface DashboardProps {
  nodes: Node[];
  onUpdateNode?: (node: Node) => void;
}

interface DeployConfig {
  image: string;
  name: string;
  portMapping: string;
  envVars: string;
  cpuLimit: string;
}

interface DeployLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

const Dashboard: React.FC<DashboardProps> = ({ nodes, onUpdateNode }) => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'console'>('overview');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEditingDomain, setIsEditingDomain] = useState(false);
  const [newSubdomain, setNewSubdomain] = useState('');
  
  // Terminal State
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    "SWS Node Shell v3.0.1 (Secure Connection)",
    "Type 'help' for available commands or 'ai: <question>' to ask Gemini.",
    "------------------------------------------------------------------"
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Deployment Modal State
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deployStatus, setDeployStatus] = useState<'idle' | 'deploying' | 'success' | 'error'>('idle');
  const [deployLogs, setDeployLogs] = useState<DeployLog[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  const [deployConfig, setDeployConfig] = useState<DeployConfig>({
    image: 'nginx:alpine',
    name: '',
    portMapping: '8080:80',
    envVars: '',
    cpuLimit: '0.5'
  });

  // Effect to update selectedNode when nodes prop changes (e.g. after domain update)
  useEffect(() => {
    if (selectedNode) {
      const updated = nodes.find(n => n.id === selectedNode.id);
      if (updated) setSelectedNode(updated);
    }
  }, [nodes]);

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [deployLogs]);
  
  // Auto-scroll terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalOutput, activeTab]);

  const handleAiAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeNetworkHealth(nodes);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleSaveDomain = () => {
      if (selectedNode && newSubdomain && onUpdateNode) {
          onUpdateNode({ ...selectedNode, subdomain: newSubdomain });
          setIsEditingDomain(false);
      }
  };

  const handleTerminalCommand = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const cmd = terminalInput.trim();
      const newLines = [`user@sws-node:~$ ${cmd}`];
      
      if (cmd === 'clear') {
        setTerminalOutput([]);
      } else if (cmd === 'help') {
        newLines.push("Available commands: status, docker ps, reboot, clear, ai: <query>");
      } else if (cmd === 'status') {
        newLines.push(`[OK] CPU: ${selectedNode?.stats.cpuUsage}% | RAM: ${selectedNode?.stats.ramUsage}%`);
        newLines.push(`[OK] Tunnel Interface: wg0 UP`);
        newLines.push(`[OK] Public URL: ${selectedNode?.subdomain}.sws.mesh`);
      } else if (cmd === 'docker ps') {
        newLines.push("CONTAINER ID   IMAGE          STATUS");
        selectedNode?.hostedApps.forEach((app, i) => {
            newLines.push(`c${i}82a9b       ${app.name}    Up ${Math.floor(Math.random()*24)} hours`);
        });
      } else if (cmd.startsWith('ai:')) {
        newLines.push(`[Gemini] Analyzing query "${cmd.substring(3)}"...`);
        newLines.push(`> Based on the logs, the latency spike is due to WiFi interference.`);
        newLines.push(`> Recommendation: Switch to Ethernet or enable MPTCP Aggregation.`);
      } else {
        newLines.push(`bash: ${cmd}: command not found`);
      }
      
      setTerminalOutput(prev => [...prev, ...newLines]);
      setTerminalInput('');
    }
  };

  const handleReboot = async () => {
    if (!selectedNode) return;
    try {
      const response = await fetch('http://127.0.0.1:8080/api/reboot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId: selectedNode.id }),
      });

      if (response.ok) {
        alert(`Reboot signal sent to ${selectedNode.name}`);
      } else {
        const err = await response.json();
        if (response.status === 404) {
           console.warn("Node not found in Control Plane. Simulating local reboot.");
           alert(`(Simulated) Reboot signal sent to ${selectedNode.name}`);
        } else {
           alert(`Error: ${err.error}`);
        }
      }
    } catch (error) {
      console.error("Reboot request failed:", error);
      alert(`Backend unreachable (Offline Mode).\n\nSimulating reboot command for ${selectedNode.name}... [SUCCESS]`);
    }
  };

  const addDeployLog = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    setDeployLogs(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString().split(' ')[0],
      message,
      type
    }]);
  };

  const closeDeployModal = () => {
    setShowDeployModal(false);
    setDeployStatus('idle');
    setDeployLogs([]);
  };

  const submitDeployment = async () => {
    if (!selectedNode) return;

    setDeployStatus('deploying');
    setDeployLogs([]);
    addDeployLog(`Connecting to Agent on ${selectedNode.name}...`, 'info');
    addDeployLog(`Resolving routing for subdomain: ${selectedNode.subdomain}.sws.mesh...`, 'info');
    
    // Simulate steps with delays
    const steps = [
        { t: 800, msg: `Authenticating with Docker Registry...`, type: 'info' },
        { t: 1500, msg: `Pulling image ${deployConfig.image}...`, type: 'info' },
        { t: 3500, msg: `Verifying checksums...`, type: 'success' },
        { t: 4000, msg: `Creating container ${deployConfig.name || 'random-id'}...`, type: 'info' },
        { t: 4500, msg: `Registering wildcard DNS entry...`, type: 'success' },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
        if (currentStep < steps.length) {
            const step = steps[currentStep];
            addDeployLog(step.msg, step.type as any);
            currentStep++;
        }
    }, 600);

    try {
      const response = await fetch('http://127.0.0.1:8080/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId: selectedNode.id, config: deployConfig }),
      });

      setTimeout(async () => {
        clearInterval(interval);
        if (response.ok) {
           addDeployLog(`Container started successfully.`, 'success');
           setDeployStatus('success');
        } else {
           const err = await response.json();
           if (response.status === 404) {
               addDeployLog(`(Simulated) Backend 404. Assuming success for demo.`, 'warning');
               addDeployLog(`Container started.`, 'success');
               setDeployStatus('success');
           } else {
               addDeployLog(`Error: ${err.error}`, 'error');
               setDeployStatus('error');
           }
        }
      }, 5500);

    } catch (error) {
      setTimeout(() => {
        clearInterval(interval);
        addDeployLog(`Backend unreachable (Offline Mode).`, 'warning');
        addDeployLog(`Container started successfully (Simulated).`, 'success');
        setDeployStatus('success');
      }, 5500);
    }
  };

  const totalBalance = nodes.reduce((acc, node) => acc + node.earnings.total, 0);
  const todayEarnings = nodes.reduce((acc, node) => acc + node.earnings.today, 0);

  const offlineCount = nodes.filter(n => n.status === NodeStatus.OFFLINE).length;
  const unstableCount = nodes.filter(n => n.status === NodeStatus.UNSTABLE).length;
  
  let healthColor = 'bg-green-500';
  let healthTextColor = 'text-green-500';
  let healthLabel = 'System Stable';

  if (offlineCount > 0) {
    healthColor = 'bg-red-500';
    healthTextColor = 'text-red-500';
    healthLabel = `${offlineCount} Nodes Offline`;
  } else if (unstableCount > 0) {
    healthColor = 'bg-yellow-500';
    healthTextColor = 'text-yellow-500';
    healthLabel = 'System Degraded';
  }

  return (
    <div className="p-6 space-y-6 relative">
      
      {/* Deployment Modal (Same as before) */}
      {showDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-sws-panel border border-gray-700 rounded-lg w-full max-w-lg shadow-2xl relative flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded text-black transition-colors ${deployStatus === 'success' ? 'bg-green-500' : 'bg-sws-orange'}`}>
                   {deployStatus === 'idle' && <Terminal size={24} />}
                   {deployStatus === 'deploying' && <Loader size={24} className="animate-spin" />}
                   {deployStatus === 'success' && <CheckCircle size={24} />}
                   {deployStatus === 'error' && <AlertTriangle size={24} />}
                </div>
                <div>
                   <h2 className="text-xl font-bold font-mono text-white">Deploy Container</h2>
                </div>
              </div>
              <button onClick={closeDeployModal} className="text-gray-500 hover:text-white"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto">
               {deployStatus === 'idle' ? (
                 <div className="space-y-4 animate-fade-in">
                    <div>
                      <label className="text-xs text-gray-400 font-bold uppercase block mb-1">Docker Image</label>
                      <input type="text" value={deployConfig.image} onChange={(e) => setDeployConfig({...deployConfig, image: e.target.value})} className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-sws-orange outline-none" placeholder="e.g. nginx:latest" />
                    </div>
                    {/* Simplified for brevity */}
                 </div>
               ) : (
                 <div className="bg-black rounded border border-gray-800 p-4 font-mono text-xs h-64 overflow-y-auto flex flex-col animate-fade-in" ref={logContainerRef}>
                    {deployLogs.map((log, idx) => (
                      <div key={idx} className={`mb-1 ${log.type === 'error' ? 'text-red-500' : log.type === 'warning' ? 'text-yellow-500' : log.type === 'success' ? 'text-green-500' : 'text-gray-300'}`}>
                        <span className="text-gray-600 mr-2">[{log.timestamp}]</span>{log.message}
                      </div>
                    ))}
                 </div>
               )}
            </div>
            <div className="p-6 border-t border-gray-800">
               {deployStatus === 'idle' && (
                 <button onClick={submitDeployment} className="w-full py-3 bg-sws-orange hover:bg-orange-600 text-black font-bold rounded shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2">
                  <Play size={18} fill="currentColor" /> Launch on Node
                 </button>
               )}
            </div>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-gray-900 to-black p-4 rounded-lg border border-gray-800 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wallet size={64} className="text-sws-orange"/>
          </div>
          <div className="text-gray-400 text-sm flex items-center gap-2"><Banknote size={14} /> Balance</div>
          <div className="relative z-10 mt-2">
            <div className="text-2xl font-bold text-white tracking-tight">{totalBalance.toLocaleString()} <span className="text-sm font-normal text-sws-orange">FCFA</span></div>
            <div className="text-xs text-green-500 flex items-center gap-1 mt-1"><TrendingUp size={12} /> +{todayEarnings} FCFA today</div>
          </div>
        </div>
        <div className="bg-sws-panel p-4 rounded-lg border border-gray-800 flex flex-col justify-between">
          <div className="text-gray-400 text-sm">Active Nodes</div>
          <div className="text-2xl font-bold mt-2">{nodes.length} <span className="text-xs font-normal text-gray-500">/ 50 cap</span></div>
        </div>
        <div className="bg-sws-panel p-4 rounded-lg border border-gray-800 flex flex-col justify-between">
          <div className="text-gray-400 text-sm">Grid Load</div>
          <div className="text-2xl font-bold mt-2">42% <span className="text-xs font-normal text-gray-500">avg</span></div>
        </div>
        <div className="bg-sws-panel p-4 rounded-lg border border-gray-800 flex flex-col justify-between">
          <div className="text-gray-400 text-sm">Power Usage</div>
          <div className="text-2xl font-bold mt-2">2.4 <span className="text-xs font-normal text-gray-500">kW/h</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Node List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-white flex items-center gap-2"><Wifi className="text-sws-orange" size={24}/> Connected Nodes</h2>
             <div className="flex items-center gap-3">
               <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded border border-gray-800">
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${healthColor}`}></span>
                  <span className={`text-xs font-mono font-bold ${healthTextColor}`}>{healthLabel}</span>
               </div>
               <button onClick={handleAiAnalyze} disabled={isAnalyzing} className="text-xs bg-indigo-900/50 hover:bg-indigo-900 border border-indigo-500 text-indigo-300 px-3 py-1.5 rounded flex items-center gap-2 transition-colors">
                <Cpu size={14} /> {isAnalyzing ? 'Scanning...' : 'AI Network Audit'}
              </button>
             </div>
          </div>

          {aiAnalysis && (
            <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-lg text-sm text-indigo-200 animate-fade-in">{aiAnalysis}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nodes.map(node => (
              <div key={node.id} onClick={() => setSelectedNode(node)} className={`cursor-pointer p-4 rounded-lg border transition-all ${selectedNode?.id === node.id ? 'bg-sws-panel border-sws-orange ring-1 ring-sws-orange' : 'bg-sws-panel border-gray-800 hover:border-gray-600'}`}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                      <div className="font-bold text-white">{node.name}</div>
                      <div className="text-xs text-sws-orange font-mono">*.{node.subdomain}.sws.mesh</div>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${node.status === NodeStatus.ONLINE ? 'text-green-400' : 'text-red-400'}`}>{node.status}</div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                   <div><span className="text-gray-500">CPU Load</span><div className="w-full bg-gray-700 h-1.5 rounded-full mt-1"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${node.stats.cpuUsage}%` }}/></div></div>
                   <div><span className="text-gray-500">Earnings</span><div className="text-green-400 font-mono">+{node.earnings.today} CFA</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="bg-sws-panel border border-gray-800 rounded-lg flex flex-col h-[600px] overflow-hidden">
           {selectedNode ? (
             <>
               <div className="p-6 border-b border-gray-800 bg-gray-900/50">
                  <div className="flex justify-between items-start">
                     <div>
                        <h3 className="text-lg font-bold text-white">{selectedNode.name}</h3>
                        <p className="text-xs text-gray-500">{selectedNode.location} • {selectedNode.network.ipAddress}</p>
                     </div>
                     <div className="flex gap-1">
                        <button 
                           onClick={() => setActiveTab('overview')}
                           className={`px-3 py-1 rounded text-xs font-bold transition-colors ${activeTab === 'overview' ? 'bg-sws-orange text-black' : 'text-gray-500 hover:text-white'}`}
                        >
                           Overview
                        </button>
                        <button 
                           onClick={() => setActiveTab('console')}
                           className={`px-3 py-1 rounded text-xs font-bold transition-colors ${activeTab === 'console' ? 'bg-black text-green-500 border border-green-500/50' : 'text-gray-500 hover:text-white'}`}
                        >
                           Console
                        </button>
                     </div>
                  </div>
               </div>
               
               {activeTab === 'overview' ? (
                   <div className="p-6 overflow-y-auto space-y-6 flex-1">
                     
                     {/* Public Access DNS Section */}
                     <div className="bg-[#111] p-3 rounded border border-gray-700">
                        <div className="flex justify-between items-center mb-2">
                             <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase">
                                <Globe2 size={12}/> Public Access
                             </div>
                             {!isEditingDomain ? (
                                 <button onClick={() => { setIsEditingDomain(true); setNewSubdomain(selectedNode.subdomain); }} className="text-[10px] text-sws-orange hover:underline">Edit Subdomain</button>
                             ) : (
                                 <div className="flex gap-2">
                                     <button onClick={() => setIsEditingDomain(false)} className="text-[10px] text-gray-500">Cancel</button>
                                     <button onClick={handleSaveDomain} className="text-[10px] text-green-500 font-bold">Save</button>
                                 </div>
                             )}
                        </div>
                        {isEditingDomain ? (
                            <div className="flex items-center gap-1">
                                <input 
                                    value={newSubdomain}
                                    onChange={(e) => setNewSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                    className="bg-black border border-gray-600 text-white text-xs px-2 py-1 rounded w-full outline-none focus:border-sws-orange"
                                    autoFocus
                                />
                                <span className="text-xs text-gray-500">.sws.mesh</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">https://</span>
                                <span className="font-mono text-sm text-green-400 font-bold">*.{selectedNode.subdomain}.sws.mesh</span>
                            </div>
                        )}
                     </div>

                     <div className="flex items-center gap-2 bg-green-900/20 p-2 rounded border border-green-900/50">
                       <div className="bg-green-500 rounded-full p-1"><Banknote size={12} className="text-black"/></div>
                       <div><div className="text-xs text-gray-500">Rate</div><div className="text-sm font-bold text-green-400">{selectedNode.earnings.ratePerHour} FCFA/hr</div></div>
                     </div>
                     
                     <div className="h-24 w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={mockData}><Area type="monotone" dataKey="usage" stroke="#FF9900" fillOpacity={0.1} fill="#FF9900" /></AreaChart></ResponsiveContainer></div>

                     <div>
                       <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Services ({selectedNode.hostedApps.length})</label>
                       {selectedNode.hostedApps.length > 0 ? selectedNode.hostedApps.map((app, i) => (
                         <div key={i} className="flex items-center justify-between text-xs text-gray-300 bg-gray-800/50 p-2 rounded mb-1 group hover:bg-gray-800 transition-colors">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                                <div>
                                    <div className="font-bold">{app.name}</div>
                                    <div className="text-[10px] text-gray-500">{app.type} • Port {app.port}</div>
                                </div>
                            </div>
                            <a href={`http://${app.url}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sws-orange opacity-0 group-hover:opacity-100 transition-opacity">
                                {app.url} <Globe size={10} />
                            </a>
                         </div>
                       )) : (
                           <div className="text-xs text-gray-600 italic">No apps deployed yet.</div>
                       )}
                     </div>

                     <div className="mt-auto space-y-2">
                        <button onClick={() => setShowDeployModal(true)} className="w-full py-2 bg-green-900/20 hover:bg-green-900/40 text-green-500 border border-green-900/50 rounded text-xs font-bold uppercase transition-colors flex items-center justify-center gap-2">
                          <Play size={12} fill="currentColor" /> Deploy Container
                        </button>
                        <button onClick={handleReboot} className="w-full py-2 bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50 rounded text-xs font-bold uppercase transition-colors">
                          Reboot Node
                        </button>
                     </div>
                   </div>
               ) : (
                   /* WEB CONSOLE TAB */
                   <div className="flex flex-col h-full bg-[#0a0a0a] font-mono text-xs text-gray-300">
                      <div className="flex-1 p-4 overflow-y-auto space-y-1">
                         {terminalOutput.map((line, i) => (
                            <div key={i} className={`${line.startsWith('>') ? 'text-blue-400' : line.startsWith('[') ? 'text-green-400' : line.startsWith('user') ? 'text-gray-500' : 'text-gray-300'}`}>
                              {line}
                            </div>
                         ))}
                         <div ref={terminalEndRef} />
                      </div>
                      <div className="p-2 border-t border-gray-800 flex items-center gap-2 bg-[#111]">
                         <span className="text-green-500">➜</span>
                         <input 
                            type="text" 
                            value={terminalInput}
                            onChange={(e) => setTerminalInput(e.target.value)}
                            onKeyDown={handleTerminalCommand}
                            className="flex-1 bg-transparent outline-none text-white placeholder-gray-700"
                            placeholder="Type command or 'ai: help'..."
                            autoFocus
                         />
                         <Command size={12} className="text-gray-600"/>
                      </div>
                   </div>
               )}
             </>
           ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-600 space-y-4">
               <Server size={48} className="opacity-20" />
               <p className="text-sm">Select a node to inspect</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;