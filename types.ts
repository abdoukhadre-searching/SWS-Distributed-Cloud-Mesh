export enum NodeStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  INSTALLING = 'INSTALLING',
  UNSTABLE = 'UNSTABLE'
}

export type HypervisorType = 'kvm' | 'firecracker' | 'qemu';
export type NetworkStrategy = 'standard' | 'mptcp' | 'sdwan';

export interface ResourceStats {
  cpuUsage: number; // Percentage
  ramUsage: number; // Percentage
  diskUsage: number; // Percentage
  temperature: number; // Celsius
}

export interface NetworkStats {
  latency: number; // ms
  uploadSpeed: number; // Mbps
  downloadSpeed: number; // Mbps
  connectionType: 'WiFi' | 'Ethernet' | '4G' | 'Multipath';
  ipAddress: string;
  isTunnelActive: boolean;
  resilienceMode?: NetworkStrategy;
}

export interface EarningsStats {
  today: number; // FCFA
  total: number; // FCFA
  ratePerHour: number; // FCFA
  lastPayoutDate: string;
}

export interface DeployedApp {
  id: string;
  name: string;
  type: string;
  port: number;
  url: string;
  status: 'running' | 'stopped';
}

export interface Node {
  id: string;
  name: string;
  subdomain: string; // The customizable part: {subdomain}.sws.mesh
  owner: string;
  location: string;
  status: NodeStatus;
  specs: {
    cpu: string;
    ramTotal: string;
    isHypervisorInstalled: boolean;
    hypervisorType?: HypervisorType;
  };
  stats: ResourceStats;
  network: NetworkStats;
  earnings: EarningsStats;
  hostedApps: DeployedApp[];
}

export interface InstallLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}