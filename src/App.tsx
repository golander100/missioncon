import { useState, useEffect, useCallback } from 'react';
import GatewayHealth from './components/GatewayHealth';
import AgentGrid from './components/AgentGrid';
import AttentionPanel from './components/AttentionPanel';
import CommandPalette from './components/CommandPalette';
import { api } from './services/api';
import { Agent, Alert, GatewayMetrics } from './types/openclaw';

function App() {
    const [activeAgent, setActiveAgent] = useState<string | null>(null);
    const [metrics, setMetrics] = useState<GatewayMetrics | null>(null);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [paletteOpen, setPaletteOpen] = useState(false);

    // Data polling
    useEffect(() => {
        Promise.all([
            api.fetchGatewayHealth(),
            api.fetchActiveAgents(),
            api.fetchAlerts()
        ]).then(([health, agentData, alertData]) => {
            setMetrics(health);
            setAgents(agentData);
            setAlerts(alertData);
        });

        const interval = setInterval(() => {
            api.fetchGatewayHealth().then(setMetrics);
            api.fetchActiveAgents().then(setAgents);
            api.fetchAlerts().then(setAlerts);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    // Cmd+K / Ctrl+K keyboard shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setPaletteOpen(prev => !prev);
            }
            if (e.key === 'Escape') {
                setPaletteOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Agent drawer actions — wired to real OpenClaw
    const handlePause = useCallback(async () => {
        if (!activeAgent) return;
        try {
            await api.sendChat(`Pause agent ${activeAgent} immediately. Halt all current tasks and enter standby mode.`);
            console.log(`[MC] Pause sent to ${activeAgent}`);
        } catch (err) {
            console.error('Pause failed:', err);
        }
    }, [activeAgent]);

    const handleOverride = useCallback(async () => {
        if (!activeAgent) return;
        try {
            await api.sendChat(`Override agent ${activeAgent}. Force restart its current task with elevated priority.`);
            console.log(`[MC] Override sent to ${activeAgent}`);
        } catch (err) {
            console.error('Override failed:', err);
        }
    }, [activeAgent]);

    return (
        <div className={`layout-grid ${activeAgent ? 'drawer-open' : ''}`}>
            <header className="global-header">
                <h1>OPENCLAW MISSION CONTROL</h1>
                <button className="cmd-k-btn" onClick={() => setPaletteOpen(true)}>
                    <span>Actions</span>
                    <kbd className="kbd">⌘K</kbd>
                </button>
            </header>
            <main className="dashboard-content">
                <GatewayHealth metrics={metrics} />
                <AgentGrid agents={agents} onSelectAgent={setActiveAgent} />
                <AttentionPanel alerts={alerts} />
            </main>

            {activeAgent && (
                <div className="agent-drawer">
                    <div className="drawer-header">
                        <h2>AGENT {activeAgent} LOGS</h2>
                        <button className="close-btn" onClick={() => setActiveAgent(null)}>×</button>
                    </div>
                    <div className="drawer-content">
                        <div className="log-entry"><span className="time">23:45:10</span> [SYSTEM] Received generic request to build plan...</div>
                        <div className="log-entry"><span className="time">23:45:15</span> [THINK] Decomposing goal into subtasks...</div>
                        <div className="log-entry"><span className="time">23:46:01</span> [ACT] Triggered webhook: Start-Processing</div>
                        <div className="drawer-actions">
                            <button className="btn outline" onClick={handlePause}>PAUSE AGENT</button>
                            <button className="btn primary" onClick={handleOverride}>OVERRIDE</button>
                        </div>
                    </div>
                </div>
            )}

            <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </div>
    );
}

export default App;
