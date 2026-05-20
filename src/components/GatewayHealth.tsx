import { Activity, Cpu, HardDrive, Wifi, WifiOff } from 'lucide-react';
import { GatewayMetrics } from '../types/openclaw';

const GatewayHealth = ({ metrics }: { metrics: GatewayMetrics | null }) => {
    if (!metrics) return <div className="gateway-health pane"><div className="loading-state">Connecting to OpenClaw...</div></div>;

    const isLive = metrics.gatewayOk;

    return (
        <div className="gateway-health pane">
            <h2><Activity size={18} /> GATEWAY HEALTH</h2>

            <div className={`connection-badge ${isLive ? 'live' : 'dead'}`}>
                {isLive ? <Wifi size={14} /> : <WifiOff size={14} />}
                <span>{isLive ? `LIVE · ${metrics.gatewayStatus}` : `OFFLINE · ${metrics.gatewayStatus}`}</span>
            </div>

            <div className="metrics">
                <div className="metric-row">
                    <span className="metric-label">Gateway Latency</span>
                    <span className="metric-value">{metrics.latency.toFixed(1)}ms Avg</span>
                </div>
                <div className="graph-placeholder sparkline-blue"></div>

                <div className="metric-row">
                    <span className="metric-label">Throughput</span>
                    <span className="metric-value">{metrics.throughput.toFixed(0)} MB/s</span>
                </div>
                <div className="graph-placeholder sparkline-blue"></div>

                <div className="metric-row">
                    <span className="metric-label">Error Rate</span>
                    <span className={`metric-value ${metrics.errorRate > 1 ? 'text-red' : ''}`}>{metrics.errorRate.toFixed(2)}%</span>
                </div>
                <div className="graph-placeholder bars-blue"></div>
            </div>

            <div className="system-metrics">
                <h3>SYSTEM METRICS</h3>
                <div className="sys-row">
                    <span className="sys-label"><Cpu size={14} /> CPU</span>
                    <div className="progress-bar"><div className="fill" style={{ width: `${metrics.cpu}%` }}></div></div>
                    <span className="sys-val">{metrics.cpu.toFixed(0)}%</span>
                </div>
                <div className="sys-row">
                    <span className="sys-label"><Activity size={14} /> MEM</span>
                    <div className="progress-bar"><div className="fill" style={{ width: `${metrics.mem}%` }}></div></div>
                    <span className="sys-val">{(8 * metrics.mem / 100).toFixed(1)}/8GB</span>
                </div>
                <div className="sys-row">
                    <span className="sys-label"><HardDrive size={14} /> DISK</span>
                    <div className="progress-bar"><div className="fill" style={{ width: `${metrics.disk}%` }}></div></div>
                    <span className="sys-val">{(4 * metrics.disk / 100).toFixed(1)}TB/4TB</span>
                </div>
            </div>
        </div>
    );
};

export default GatewayHealth;
