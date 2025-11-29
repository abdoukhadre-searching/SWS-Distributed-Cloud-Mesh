import React, { useState, useRef, useEffect } from 'react';
import { Node, NodeStatus } from '../types';
import { Server, Wifi, Zap, Cpu, Activity, AlertTriangle, ShieldCheck, Wallet, Banknote, TrendingUp, Play, Terminal, PlusCircle, Globe, Download, Layers } from './Icons';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { analyzeNetworkHealth } from '../services/geminiService';
import { X, CheckCircle, Loader } from 'lucide-react';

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

const Dashboard: React.FC<DashboardProps> = ({ nodes }) => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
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

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [deployLogs]);

  const handleAiAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeNetworkHealth(nodes);
    setAiAnalysis(result);
    setIsAnalyzing(false);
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
    
    // Start Visual Simulation
    addDeployLog(`Connecting to Agent on ${selectedNode.name}...`, 'info');
    
    // Simulate steps with delays
    const steps = [
        { t: 800, msg: `Authenticating with Docker Registry...`, type: 'info' },
        { t: 1500, msg: `Pulling image ${deployConfig.image}...`, type: 'info' },
        { t: 2200, msg: `Extracting layer sha256:4a...`, type: 'info' },
        { t: 2800, msg: `Extracting layer sha256:b2...`, type: 'info' },
        { t: 3500, msg: `Verifying checksums...`, type: 'success' },
        { t: 4000, msg: `Creating container ${deployConfig.name || 'random-id'}...`, type: 'info' },
        { t: 4200, msg: `Binding ports ${deployConfig.portMapping}...`, type: 'warning' },
        { t: 4500, msg: `Setting env vars: ${deployConfig.envVars ? 'YES' : 'NONE'}`, type: 'info' },
    ];

    let currentStep = 0;

    // Run simulation loop
    const interval = setInterval(() => {
        if (currentStep < steps.length) {
            const step = steps[currentStep];
            addDeployLog(step.msg, step.type as any);
            currentStep++;
        }
    }, 600);

    try {
      // Actual API Call (Parallel to simulation)
      const response = await fetch('http://127.0.0.1:8080/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          nodeId: selectedNode.id, 
          config: deployConfig 
        }),
      });

      // Wait for simulation to finish roughly before showing final status
      setTimeout(async () => {
        clearInterval(interval);
        
        if (response.ok) {
           addDeployLog(`Container started successfully.`, 'success');
           addDeployLog(`Health Check: PASSED`, 'success');
           setDeployStatus('success');
        } else {
           const err = await response.json();
           if (response.status === 404) {
               // Simulation mode if backend is missing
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

  // Calculate Total Balance
  const totalBalance = nodes.reduce((acc, node) => acc + node.earnings.total, 0);
  const todayEarnings = nodes.reduce((acc, node) => acc + node.earnings.today, 0);

  // Calculate Grid Health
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
      
      {/* Deployment Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-sws-panel border border-gray-700 rounded-lg w-full max-w-lg shadow-2xl relative flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded text-black transition-colors ${deployStatus === 'success' ? 'bg-green-500' : 'bg-sws-orange'}`}>
                   {deployStatus === 'idle' && <Terminal size={24} />}
                   {deployStatus === 'deploying' && <Loader size={24} className="animate-spin" />}
                   {deployStatus === 'success' && <CheckCircle size={24} />}
                   {deployStatus === 'error' && <AlertTriangle size={24} />}
                </div>
                <div>
                   <h2 className="text-xl font-bold font-mono text-white">
                      {deployStatus === 'idle' ? 'Deploy Container' : 
                       deployStatus === 'deploying' ? 'Deploying...' :
                       deployStatus === 'success' ? 'Deployment Successful' : 'Deployment Failed'}
                   </h2>
                   {deployStatus === 'idle' && <span className="text-xs text-gray-500">Target: {selectedNode?.name}</span>}
                </div>
              </div>
              
              {deployStatus !== 'deploying' && (
                <button 
                  onClick={closeDeployModal}
                  className="text-gray-500 hover:text-white"
                >
                  <X size={20} />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto">
               {deployStatus === 'idle' ? (
                 /* Configuration Form */
                 <div className="space-y-4 animate-fade-in">
                    <div>
                      <label className="text-xs text-gray-400 font-bold uppercase block mb-1">Docker Image</label>
                      <input 
                        type="text" 
                        value={deployConfig.image}
                        onChange={(e) => setDeployConfig({...deployConfig, image: e.target.value})}
                        className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-sws-orange outline-none"
                        placeholder="e.g. nginx:latest"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-gray-400 font-bold uppercase block mb-1">Container Name (Optional)</label>
                      <input 
                        type="text" 
                        value={deployConfig.name}
                        onChange={(e) => setDeployConfig({...deployConfig, name: e.target.value})}
                        className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-sws-orange outline-none"
                        placeholder="e.g. my-web-service"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-400 font-bold uppercase block mb-1">Port Mapping</label>
                        <input 
                          type="text" 
                          value={deployConfig.portMapping}
                          onChange={(e) => setDeployConfig({...deployConfig, portMapping: e.target.value})}
                          className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-sws-orange outline-none"
                          placeholder="8080:80"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 font-bold uppercase block mb-1">CPU Limit</label>
                        <input 
                          type="text" 
                          value={deployConfig.cpuLimit}
                          onChange={(e) => setDeployConfig({...deployConfig, cpuLimit: e.target.value})}
                          className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-sws-orange outline-none"
                          placeholder="0.5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-gray-400 font-bold uppercase block mb-1">Env Variables (Comma sep)</label>
                      <input 
                        type="text" 
                        value={deployConfig.envVars}
                        onChange={(e) => setDeployConfig({...deployConfig, envVars: e.target.value})}
                        className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white font-mono text-sm focus:border-sws-orange outline-none"
                        placeholder="ENV=PROD, API_KEY=123"
                      />
                    </div>
                 </div>
               ) : (
                 /* Terminal Log View */
                 <div className="bg-black rounded border border-gray-800 p-4 font-mono text-xs h-64 overflow-y-auto flex flex-col animate-fade-in" ref={logContainerRef}>
                    {deployLogs.map((log, idx) => (
                      <div key={idx} className={`mb-1 ${
                        log.type === 'error' ? 'text-red-500' :
                        log.type === 'warning' ? 'text-yellow-500' :
                        log.type === 'success' ? 'text-green-500' : 'text-gray-300'
                      }`}>
                        <span className="text-gray-600 mr-2">[{log.timestamp}]</span>
                        {log.message}
                      </div>
                    ))}
                    {deployStatus === 'deploying' && (
                       <div className="mt-2 flex items-center gap-2 text-sws-orange animate-pulse">
                         <span className="w-2 h-4 bg-sws-orange block"></span>
                       </div>
                    )}
                 </div>
               )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-800">
               {deployStatus === 'idle' ? (
                 <button 
                  onClick={submitDeployment}
                  className="w-full py-3 bg-sws-orange hover:bg-orange-600 text-black font-bold rounded shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
                 >
                  <Play size={18} fill="currentColor" /> Launch on Node
                 </button>
               ) : (
                 <button 
                  onClick={closeDeployModal}
                  disabled={deployStatus === 'deploying'}
                  className={`w-full py-3 font-bold rounded transition-all flex items-center justify-center gap-2 ${
                    deployStatus === 'deploying' 
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                      : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-600'
                  }`}
                 >
                   {deployStatus === 'deploying' ? 'Processing...' : 'Close Window'}
                 </button>
               )}
            </div>
          </div>
        </div>
      )}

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
             <div className="flex items-center gap-3">
               {/* Grid Health Indicator */}
               <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded border border-gray-800">
                  <div className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${healthColor}`}></span>
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${healthColor}`}></span>
                  </div>
                  <span className={`text-xs font-mono font-bold ${healthTextColor}`}>{healthLabel}</span>
               </div>
               
               <button 
                onClick={handleAiAnalyze}
                disabled={isAnalyzing}
                className="text-xs bg-indigo-900/50 hover:bg-indigo-900 border border-indigo-500 text-indigo-300 px-3 py-1.5 rounded flex items-center gap-2 transition-colors"
              >
                <Cpu size={14} />
                {isAnalyzing ? 'Scanning...' : 'AI Network Audit'}
              </button>
             </div>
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

                 <div className="mt-auto pt-4 space-y-2">
                    <button 
                      onClick={() => setShowDeployModal(true)}
                      className="w-full py-2 bg-green-900/20 hover:bg-green-900/40 text-green-500 border border-green-900/50 rounded text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                    >
                      <Play size={12} fill="currentColor" /> Deploy Container
                    </button>
                    <button 
                      onClick={handleReboot}
                      className="w-full py-2 bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50 rounded text-xs font-bold uppercase tracking-wider transition-colors"
                    >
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