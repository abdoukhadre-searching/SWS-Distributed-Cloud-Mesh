import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Wifi, 
  Cpu, 
  ShieldCheck, 
  Download, 
  Activity, 
  Layers, 
  Zap, 
  Signal, 
  Radio,
  Play
} from './Icons';
import { InstallLog, HypervisorType, NetworkStrategy } from '../types';
import { generateInstallerConfig } from '../services/geminiService';

const Installer: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  // Steps: 0=Intro, 1=Hypervisor, 2=Network, 3=AI Plan, 4=Installing, 5=Done
  const [step, setStep] = useState(0);
  const [logs, setLogs] = useState<InstallLog[]>([]);
  const [aiPlan, setAiPlan] = useState<{ yaml: string, script: string }>({ yaml: '', script: '' });
  const [viewMode, setViewMode] = useState<'yaml' | 'script' | 'agent' | 'server'>('yaml');
  
  // Selection States
  const [selectedHypervisor, setSelectedHypervisor] = useState<HypervisorType>('firecracker');
  const [networkStrategy, setNetworkStrategy] = useState<NetworkStrategy>('mptcp');
  
  const bottomRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), message, type }]);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    if (step === 3) {
      // Fetch AI Plan
      const fetchPlan = async () => {
        setAiPlan({ yaml: '', script: '' });
        const plan = await generateInstallerConfig(
          "Intel i7, 16GB RAM, 512GB NVMe", 
          selectedHypervisor, 
          networkStrategy
        );
        setAiPlan(plan);
      };
      fetchPlan();
    }
    
    if (step === 4) {
      // Simulate Installation Dynamic Logs
      let progress = 0;
      const interval = setInterval(() => {
        progress += 4; // Slower progress for realism

        // General Init
        if (progress === 4) addLog("Initializing SWS Bootstrapper v3.0.1...", 'info');
        if (progress === 12) addLog("Verifying hardware virtualization extensions (VT-x/AMD-v)...", 'success');

        // Hypervisor Specifics
        if (progress === 20) {
          if (selectedHypervisor === 'firecracker') {
            addLog("Downloading Firecracker binary (v1.6.0)...", 'info');
            addLog("Setting up jailer permissions and cgroups...", 'info');
          } else if (selectedHypervisor === 'kvm') {
            addLog("Installing qemu-kvm libvirt-daemon-system...", 'info');
            addLog("Modprobe kvm_intel...", 'info');
          } else {
            addLog("Configuring QEMU software emulation layers...", 'warning');
          }
        }

        if (progress === 36) addLog(`Hypervisor Engine: ${selectedHypervisor.toUpperCase()} [OK]`, 'success');

        // Network Specifics
        if (progress === 44) {
            addLog("Executing infra/setup_tunnel.sh...", 'info');
          if (networkStrategy === 'mptcp') {
            addLog("Installing mptcpd (Multipath TCP Daemon)...", 'info');
            addLog("Scanning interfaces: wlan0 (WiFi), eth0 (Wired)...", 'info');
            addLog("Creating MPTCP mesh endpoints...", 'info');
          } else if (networkStrategy === 'sdwan') {
            addLog("Pulling WireGuard kernel module...", 'info');
            addLog("Generating public/private keypair for Mesh...", 'info');
          } else {
            addLog("Binding standard eth0 interface...", 'info');
          }
        }

        // Integration Tests
        if (progress === 60) addLog("Allocating storage pool /var/lib/sws/images...", 'info');
        if (progress === 64) addLog("Compiling infra/agent.go...", 'info');
        if (progress === 72) addLog("Starting SWS Agent Service...", 'success');
        
        if (progress === 80) {
            addLog("Simulating network interruption...", 'warning');
            if (networkStrategy === 'mptcp') {
                addLog("MPTCP Handover Triggered: 0ms downtime.", 'success');
            } else if (networkStrategy === 'sdwan') {
                addLog("Mesh Reroute: 120ms latency spike (Accepted).", 'success');
            } else {
                addLog("Connection Reset (Standard Mode). Reconnecting...", 'warning');
            }
        }
        
        if (progress === 92) addLog("Registering node with SWS Control Plane...", 'success');
        
        if (progress >= 100) {
          clearInterval(interval);
          addLog("Installation Complete. Node is serving traffic.", 'success');
          setTimeout(() => setStep(5), 1500);
        }
      }, 300);
      return () => clearInterval(interval);
    }
  }, [step, selectedHypervisor, networkStrategy]);

  // Static content for Real Infra display
  const AGENT_CODE = `// infra/agent.go
package main
import ("github.com/gorilla/websocket"; "runtime")

func main() {
  // Connect to SWS Controller
  c, _, _ := websocket.DefaultDialer.Dial("ws://control.sws.cloud/ws", nil)
  
  // Send Handshake
  stats := map[string]interface{}{
    "id": "NODE_X",
    "cpu": runtime.NumCPU(),
  }
  c.WriteJSON(stats)
}`;

  const SERVER_CODE = `// infra/server.js
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', ws => {
  ws.on('message', message => {
    console.log('Received telemetry from Zombie Node:', message);
    // TODO: Store in Redis
  });
});`;

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-6 text-center animate-fade-in">
            <div className="p-6 rounded-full bg-sws-orange/10 border border-sws-orange text-sws-orange mb-4">
              <Download size={48} />
            </div>
            <h2 className="text-3xl font-bold font-mono">SWS Node Builder</h2>
            <p className="text-gray-400 max-w-md">
              Turn this workstation into a secure, distributed cloud node. 
              Earn credits by hosting encrypted micro-services.
            </p>
            <div className="grid grid-cols-2 gap-4 w-full max-w-md mt-8">
              <div className="bg-sws-panel p-4 rounded border border-gray-700 flex items-center gap-3">
                <Cpu size={20} className="text-blue-400" />
                <div className="text-left">
                  <div className="text-xs text-gray-500">CPU Check</div>
                  <div className="text-sm font-bold text-green-400">PASSED</div>
                </div>
              </div>
              <div className="bg-sws-panel p-4 rounded border border-gray-700 flex items-center gap-3">
                <Wifi size={20} className="text-purple-400" />
                <div className="text-left">
                  <div className="text-xs text-gray-500">Network</div>
                  <div className="text-sm font-bold text-yellow-400">Available</div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setStep(1)}
              className="mt-8 px-8 py-3 bg-sws-orange hover:bg-orange-600 text-black font-bold rounded shadow-lg shadow-orange-500/20 transition-all"
            >
              Start Configuration
            </button>
          </div>
        );
      
      case 1: // Hypervisor Selection
        return (
          <div className="flex flex-col h-full space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold font-mono">Select Hypervisor Engine</h2>
              <p className="text-gray-400 text-sm mt-2">Choose the virtualization technology for this node.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div 
                onClick={() => setSelectedHypervisor('firecracker')}
                className={`p-6 rounded-lg border cursor-pointer transition-all ${selectedHypervisor === 'firecracker' ? 'bg-orange-900/20 border-sws-orange ring-1 ring-sws-orange' : 'bg-sws-panel border-gray-700 hover:border-gray-500'}`}
              >
                <Zap size={32} className="text-sws-orange mb-4" />
                <h3 className="font-bold text-lg">Firecracker</h3>
                <div className="text-xs text-sws-orange mt-1 mb-2 font-mono">RECOMMENDED</div>
                <p className="text-xs text-gray-400">MicroVM technology used by AWS Lambda. Extremely fast boot times (&lt;125ms) and low memory footprint.</p>
              </div>

              <div 
                onClick={() => setSelectedHypervisor('kvm')}
                className={`p-6 rounded-lg border cursor-pointer transition-all ${selectedHypervisor === 'kvm' ? 'bg-blue-900/20 border-blue-500 ring-1 ring-blue-500' : 'bg-sws-panel border-gray-700 hover:border-gray-500'}`}
              >
                <Layers size={32} className="text-blue-500 mb-4" />
                <h3 className="font-bold text-lg">KVM Standard</h3>
                <div className="text-xs text-blue-500 mt-1 mb-2 font-mono">STABLE</div>
                <p className="text-xs text-gray-400">Kernel-based Virtual Machine. Full Linux virtualization. Best for long-running, heavy containers.</p>
              </div>

              <div 
                onClick={() => setSelectedHypervisor('qemu')}
                className={`p-6 rounded-lg border cursor-pointer transition-all ${selectedHypervisor === 'qemu' ? 'bg-purple-900/20 border-purple-500 ring-1 ring-purple-500' : 'bg-sws-panel border-gray-700 hover:border-gray-500'}`}
              >
                <Terminal size={32} className="text-purple-500 mb-4" />
                <h3 className="font-bold text-lg">QEMU Emulation</h3>
                <div className="text-xs text-purple-500 mt-1 mb-2 font-mono">LEGACY</div>
                <p className="text-xs text-gray-400">Software emulation. Slower but works on older hardware without hardware virtualization support.</p>
              </div>
            </div>

            <div className="flex justify-end mt-auto pt-6">
               <button onClick={() => setStep(2)} className="px-6 py-2 bg-white text-black font-bold rounded hover:bg-gray-200">
                 Next: Network Strategy &rarr;
               </button>
            </div>
          </div>
        );

      case 2: // Network Strategy
        return (
          <div className="flex flex-col h-full space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold font-mono">Network Resilience</h2>
              <p className="text-gray-400 text-sm mt-2">How should the node handle connection drops (WiFi to 4G)?</p>
            </div>
            
            <div className="space-y-4 mt-4">
              <div 
                onClick={() => setNetworkStrategy('mptcp')}
                className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all ${networkStrategy === 'mptcp' ? 'bg-green-900/20 border-green-500' : 'bg-sws-panel border-gray-700'}`}
              >
                <div className="mt-1"><Signal className="text-green-500" /></div>
                <div>
                  <h3 className="font-bold text-white">Multipath TCP (Seamless Handover)</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Simultaneously utilizes Wi-Fi, Ethernet, and 4G. If Wi-Fi fails, packets continue flowing over 4G instantly without resetting the connection.
                  </p>
                </div>
              </div>

              <div 
                onClick={() => setNetworkStrategy('sdwan')}
                className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all ${networkStrategy === 'sdwan' ? 'bg-blue-900/20 border-blue-500' : 'bg-sws-panel border-gray-700'}`}
              >
                <div className="mt-1"><Radio className="text-blue-500" /></div>
                <div>
                  <h3 className="font-bold text-white">Software Defined Mesh (SD-WAN)</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Route optimization based on latency. Good for unstable connections, but handover may cause slight jitter (50-100ms).
                  </p>
                </div>
              </div>

              <div 
                onClick={() => setNetworkStrategy('standard')}
                className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all ${networkStrategy === 'standard' ? 'bg-gray-800 border-gray-600' : 'bg-sws-panel border-gray-700'}`}
              >
                <div className="mt-1"><Wifi className="text-gray-500" /></div>
                <div>
                  <h3 className="font-bold text-white">Standard Mode</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Single interface binding. Application will restart if network changes source IP.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-auto pt-6">
               <button onClick={() => setStep(1)} className="text-gray-500 hover:text-white">
                 &larr; Back
               </button>
               <button onClick={() => setStep(3)} className="px-6 py-2 bg-sws-orange text-black font-bold rounded hover:bg-orange-600">
                 Generate Config &rarr;
               </button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="flex flex-col h-full space-y-4">
             <div className="flex items-center justify-between border-b border-gray-700 pb-2 flex-shrink-0">
                <div className="flex gap-4">
                  <button 
                    onClick={() => setViewMode('yaml')}
                    className={`text-sm font-bold font-mono pb-2 border-b-2 transition-colors ${viewMode === 'yaml' ? 'border-sws-orange text-white' : 'border-transparent text-gray-500'}`}
                  >
                    Architect.yaml
                  </button>
                  <button 
                    onClick={() => setViewMode('script')}
                    className={`text-sm font-bold font-mono pb-2 border-b-2 transition-colors ${viewMode === 'script' ? 'border-green-500 text-white' : 'border-transparent text-gray-500'}`}
                  >
                    Install.sh
                  </button>
                  <button 
                    onClick={() => setViewMode('agent')}
                    className={`text-sm font-bold font-mono pb-2 border-b-2 transition-colors ${viewMode === 'agent' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500'}`}
                  >
                    Agent.go
                  </button>
                  <button 
                    onClick={() => setViewMode('server')}
                    className={`text-sm font-bold font-mono pb-2 border-b-2 transition-colors ${viewMode === 'server' ? 'border-purple-500 text-white' : 'border-transparent text-gray-500'}`}
                  >
                    Server.js
                  </button>
                </div>
             </div>
             
             {/* Scrollable Container */}
             <div className="flex-1 bg-black rounded border border-gray-700 relative overflow-hidden group min-h-0">
               {aiPlan.yaml || aiPlan.script ? (
                 <div className="absolute inset-0 overflow-y-auto">
                    {viewMode === 'yaml' && (
                       <div className="p-6">
                          <pre className="font-mono text-sm text-sws-orange whitespace-pre-wrap">{aiPlan.yaml}</pre>
                       </div>
                    )}
                    {viewMode === 'script' && (
                       <div className="p-6 space-y-4">
                          <div className="bg-gray-900 p-4 rounded border border-gray-700">
                             <div className="text-xs text-gray-500 mb-2">Run this on your node:</div>
                             <code className="text-green-400 font-mono text-sm block">
                               curl -sL https://sws.cloud/install.sh | sudo bash -s -- --token=sws_8x29a
                             </code>
                          </div>
                          <div className="border-t border-gray-800 pt-4">
                            <pre className="font-mono text-xs text-gray-400 whitespace-pre-wrap">{aiPlan.script}</pre>
                          </div>
                       </div>
                    )}
                    {viewMode === 'agent' && (
                       <div className="p-6">
                           <div className="text-xs text-gray-500 mb-2">Actual source code for the Zombie Agent (Golang):</div>
                           <pre className="font-mono text-sm text-blue-300 whitespace-pre-wrap">{AGENT_CODE}</pre>
                       </div>
                    )}
                    {viewMode === 'server' && (
                       <div className="p-6">
                           <div className="text-xs text-gray-500 mb-2">Actual source code for the Control Plane (Node.js):</div>
                           <pre className="font-mono text-sm text-purple-300 whitespace-pre-wrap">{SERVER_CODE}</pre>
                       </div>
                    )}
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center h-full gap-4 text-sws-orange">
                   <Activity size={32} className="animate-spin" />
                   <span className="font-mono animate-pulse">Consulting SWS Intelligence...</span>
                 </div>
               )}
               <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent h-[10%] w-full animate-scan pointer-events-none"></div>
             </div>

             <div className="flex gap-4 flex-shrink-0">
                 <button 
                  onClick={() => setStep(2)}
                  className="px-6 py-3 border border-gray-600 hover:bg-gray-800 text-gray-300 font-bold rounded transition-all"
                >
                  Back
                </button>
                 <button 
                  onClick={() => setStep(4)}
                  disabled={!aiPlan.yaml}
                  className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded flex items-center justify-center gap-2 transition-all"
                >
                  <Play size={18} fill="currentColor" />
                  Simulate Deployment
                </button>
             </div>
          </div>
        );
      case 4:
        return (
          <div className="flex flex-col h-full font-mono text-sm">
             <h2 className="text-xl font-bold mb-4 flex items-center gap-2 flex-shrink-0">
               <Activity className="animate-spin text-sws-orange" />
               Building Node Infrastructure
             </h2>
             <div className="flex-1 bg-black rounded border border-gray-800 p-4 overflow-y-auto font-mono text-xs min-h-0">
               {logs.map((log, idx) => (
                 <div key={idx} className={`mb-1 ${
                   log.type === 'error' ? 'text-red-500' :
                   log.type === 'warning' ? 'text-yellow-500' :
                   log.type === 'success' ? 'text-green-500' : 'text-gray-400'
                 }`}>
                   <span className="text-gray-600">[{log.timestamp}]</span> {log.message}
                 </div>
               ))}
               <div ref={bottomRef} />
             </div>
          </div>
        );
      case 5:
        return (
           <div className="flex flex-col items-center justify-center h-full space-y-6 text-center animate-fade-in">
            <div className="p-6 rounded-full bg-green-900/20 border border-green-500 text-green-500 mb-4">
              <ShieldCheck size={48} />
            </div>
            <h2 className="text-3xl font-bold font-mono text-white">Node Online</h2>
            <p className="text-gray-400 max-w-md">
              Your device is now part of the SWS grid using <span className="text-white">{selectedHypervisor}</span>. <br/>
              Handover Mode: <span className="text-sws-orange font-mono">{networkStrategy}</span>
            </p>
            <button 
              onClick={onComplete}
              className="mt-8 px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white font-bold rounded"
            >
              Go to Dashboard
            </button>
          </div>
        )
      default: 
        return null;
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto h-[600px] bg-sws-dark border border-gray-800 rounded-lg shadow-2xl overflow-hidden flex flex-col">
       <div className="bg-sws-panel px-4 py-2 border-b border-gray-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <div className="text-xs text-gray-500 font-mono">installer_v3.0.sh</div>
       </div>
       <div className="p-8 flex-1 relative min-h-0">
          {renderStep()}
       </div>
    </div>
  );
};

export default Installer;