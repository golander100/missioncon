import { AlertCircle } from 'lucide-react';
import { Alert } from '../types/openclaw';

const AttentionPanel = ({ alerts }: { alerts: Alert[] }) => {
    return (
        <div className="attention-panel pane">
            <h2><AlertCircle size={18} /> ATTENTION REQUIRED</h2>
            <div className="alert-list">
                {alerts.map(a => (
                    <div key={a.id} className={`alert-card level-${a.level.toLowerCase()}`}>
                        <div className="alert-header">
                            <span className="alert-title">{a.title}</span>
                            <button className="btn-action">{a.act}</button>
                        </div>
                        <div className="alert-body">
                            <span className="alert-time">{a.time} - {a.source}</span>
                            <span className="alert-msg">{a.msg}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="device-grid-mini">
                <h3>IOT DEVICES</h3>
                <div className="hex-grid">
                    {/* Mocking device hexes */}
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className={`hex-node ${i % 3 === 0 ? 'amber' : (i === 7 ? 'red' : 'green')}`}>
                            <span className="node-icon">⬡</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AttentionPanel;
