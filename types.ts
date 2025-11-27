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

export interface Node {
  id: string;
  name: string;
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
  hostedApps: number;
}

export interface InstallLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}