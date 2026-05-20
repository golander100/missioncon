export interface Agent {
    id: string;
    status: 'ACTIVE' | 'WARN' | 'ERROR';
    task: string;
    progress: number;
    uptime: string;
    warning?: string;
    error?: string;
}

export interface Alert {
    id: number;
    level: 'HIGH' | 'MED' | 'APP';
    title: string;
    type: string;
    time: string;
    source: string;
    msg: string;
    act: string;
}

export interface GatewayMetrics {
    latency: number;
    throughput: number;
    errorRate: number;
    cpu: number;
    mem: number;
    disk: number;
    // Live fields from /health
    gatewayStatus: string;
    gatewayOk: boolean;
}

export interface SystemState {
    agents: Agent[];
    alerts: Alert[];
    metrics: GatewayMetrics;
}
