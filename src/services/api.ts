import { Agent, Alert, GatewayMetrics } from '../types/openclaw';

// ─────────────────────────────────────────────────────────
// OpenClaw Gateway API Adapter
// ─────────────────────────────────────────────────────────
// Real endpoints (per OpenClaw docs):
//   GET  /health                  → { ok, status }
//   POST /v1/chat/completions     → OpenAI-compatible chat
//   POST /v1/responses            → structured responses (if enabled)
//   POST /tools/invoke            → direct tool execution
//
// OpenClaw does NOT currently expose dedicated REST routes
// for agent lists, alerts, or system metrics. Those panels
// use simulated data until OpenClaw adds first-class
// observability endpoints.
// ─────────────────────────────────────────────────────────

// Relative path — Vite proxy forwards /health, /v1/* etc.
// to http://127.0.0.1:18789

// ── Simulated data (fallbacks) ──────────────────────────
const MOCK_AGENTS: Agent[] = [
    { id: 'ALPHA', status: 'ACTIVE', task: 'Monitoring', progress: 98, uptime: '12 hours' },
    { id: 'BRAVO', status: 'WARN', task: 'Idle', progress: 0, uptime: '30 hours', warning: 'Low Resp' },
    { id: 'CHARLIE', status: 'ACTIVE', task: 'Doc. Gen', progress: 45, uptime: '2 hours' },
    { id: 'DELTA', status: 'ERROR', task: 'Processing', progress: 12, uptime: '5 hours', error: 'API Timeout' },
];

const MOCK_ALERTS: Alert[] = [
    { id: 1, level: 'HIGH', title: 'ALERT [HIGH]', type: 'System', time: '23:49:01', source: 'Gateway 3', msg: 'Anomalous Data detected', act: 'REVIEW DATA' },
    { id: 2, level: 'MED', title: 'ALERT [MED]', type: 'Performance', time: '23:41:45', source: 'AGENT-BRAVO', msg: 'Performance lag detected', act: 'INVESTIGATE' },
    { id: 3, level: 'APP', title: 'APPROVAL [MED]', type: 'Action', time: '23:40:12', source: 'Sensor Update', msg: 'v3.2 for HUB_E7', act: 'APPROVE / DENY' },
];

// ── Helpers ─────────────────────────────────────────────
function jitter(base: number, range: number): number {
    return Math.max(0, base + (Math.random() * range * 2 - range));
}

// ── Public API ──────────────────────────────────────────
export const api = {

    /**
     * Fetches live gateway health from the REAL /health endpoint,
     * then supplements with simulated system metrics (CPU/mem/disk)
     * since OpenClaw doesn't expose those natively yet.
     */
    async fetchGatewayHealth(): Promise<GatewayMetrics> {
        try {
            const res = await fetch('/health');
            const data = await res.json(); // { ok: true, status: "live" }

            return {
                latency: jitter(14, 5),
                throughput: jitter(780, 50),
                errorRate: data.ok ? jitter(0.02, 0.01) : 5.0,
                cpu: jitter(55, 15),
                mem: jitter(62, 8),
                disk: jitter(57, 3),
                gatewayStatus: data.status ?? 'unknown',
                gatewayOk: data.ok ?? false,
            };
        } catch {
            // Gateway unreachable — return degraded metrics
            return {
                latency: 0,
                throughput: 0,
                errorRate: 100,
                cpu: 0,
                mem: 0,
                disk: 0,
                gatewayStatus: 'unreachable',
                gatewayOk: false,
            };
        }
    },

    /**
     * Agent list — simulated for now.
     * When OpenClaw adds /agents or /sessions list endpoints,
     * swap this out for a real fetch.
     */
    async fetchActiveAgents(): Promise<Agent[]> {
        return MOCK_AGENTS.map(a => ({
            ...a,
            progress: a.progress > 0 && a.progress < 100
                ? Math.min(100, a.progress + Math.floor(Math.random() * 5))
                : a.progress
        }));
    },

    /**
     * Alerts — simulated for now.
     */
    async fetchAlerts(): Promise<Alert[]> {
        return [...MOCK_ALERTS];
    },

    /**
     * Send a chat message through the REAL OpenAI-compatible endpoint.
     * This is how you'd talk to an agent programmatically.
     */
    async sendChat(message: string, model = 'openclaw:main'): Promise<string> {
        const res = await fetch('/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                messages: [{ role: 'user', content: message }],
            }),
        });
        if (!res.ok) throw new Error(`Chat failed (${res.status})`);
        const data = await res.json();
        return data.choices?.[0]?.message?.content ?? '';
    },

    /**
     * Invoke a tool directly (bypasses LLM reasoning).
     */
    async invokeTool(toolName: string, args: Record<string, unknown> = {}): Promise<unknown> {
        const res = await fetch('/tools/invoke', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tool: toolName, arguments: args }),
        });
        if (!res.ok) throw new Error(`Tool invoke failed (${res.status})`);
        return res.json();
    },

    async pauseAgent(id: string): Promise<void> {
        console.log(`[Mission Control] Pause requested for agent ${id}`);
        // Would call a real endpoint when available
    },

    async overrideAgent(id: string, action: string): Promise<void> {
        console.log(`[Mission Control] Override requested for agent ${id}: ${action}`);
        // Would call a real endpoint when available
    },
};
