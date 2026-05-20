import { Bot, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Agent } from '../types/openclaw';

interface AgentGridProps {
    agents: Agent[];
    onSelectAgent: (id: string) => void;
}

const AgentGrid = ({ agents, onSelectAgent }: AgentGridProps) => {
    return (
        <div className="agent-grid pane">
            <h2><Bot size={18} /> ACTIVE AI AGENTS</h2>
            <div className="agent-list">
                {agents.map(agent => (
                    <div key={agent.id} className={`agent-card status-${agent.status.toLowerCase()} interactive`} onClick={() => onSelectAgent(agent.id)}>
                        <div className="agent-header">
                            <span className="agent-name">AGENT-{agent.id}</span>
                            <span className="agent-progress">{agent.progress > 0 ? `${agent.progress}%` : '--'}</span>
                        </div>

                        <div className="agent-status-row">
                            <div className={`status-badge ${agent.status.toLowerCase()}`}>
                                {agent.status === 'WARN' && <AlertTriangle size={12} />}
                                {agent.status === 'ERROR' && <AlertTriangle size={12} />}
                                {agent.status === 'ACTIVE' && <CheckCircle2 size={12} />}
                                <span>{agent.status}</span>
                            </div>
                            {agent.warning && <span className="status-note text-amber">{agent.warning}</span>}
                            {agent.error && <span className="status-note text-red">{agent.error}</span>}
                        </div>

                        <div className="agent-footer">
                            <div className="footer-col">
                                <span className="label">UPTIME</span>
                                <span className="val">{agent.uptime}</span>
                            </div>
                            <div className="footer-col flex-1">
                                <span className="label">TASK</span>
                                <div className="task-bar-container">
                                    <span className="task-name">{agent.task}</span>
                                    <div className="progress-bar mini"><div className="fill" style={{ width: `${agent.progress}%` }}></div></div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AgentGrid;
