import { useState, useEffect, useRef } from 'react';
import {
    Zap, Bot, Clock, MessageSquare, RotateCcw, X,
    AlertTriangle, Check, Loader2, Search
} from 'lucide-react';
import { api } from '../services/api';

interface Action {
    id: string;
    icon: typeof Zap;
    label: string;
    description: string;
    category: 'agent' | 'cron' | 'message' | 'system';
    dangerous?: boolean;
    needsInput?: boolean;
    inputPlaceholder?: string;
}

const ACTIONS: Action[] = [
    { id: 'spawn-agent', icon: Bot, label: 'Spawn Agent', description: 'Start a new agent with a task description', category: 'agent', needsInput: true, inputPlaceholder: 'Describe the agent task...' },
    { id: 'trigger-cron', icon: Clock, label: 'Trigger Cron Job', description: 'Manually fire a scheduled job', category: 'cron', needsInput: true, inputPlaceholder: 'Cron job name or command...' },
    { id: 'send-message', icon: MessageSquare, label: 'Send Quick Message', description: 'Send a message to an active agent', category: 'message', needsInput: true, inputPlaceholder: 'Enter your message...' },
    { id: 'restart-gateway', icon: RotateCcw, label: 'Restart Gateway', description: 'Restart the OpenClaw gateway process', category: 'system', dangerous: true },
];

type PaletteState = 'idle' | 'confirm' | 'input' | 'executing' | 'done' | 'error';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
}

const CommandPalette = ({ isOpen, onClose }: CommandPaletteProps) => {
    const [search, setSearch] = useState('');
    const [selectedAction, setSelectedAction] = useState<Action | null>(null);
    const [state, setState] = useState<PaletteState>('idle');
    const [inputValue, setInputValue] = useState('');
    const [result, setResult] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setState('idle');
            setSearch('');
            setSelectedAction(null);
            setInputValue('');
            setResult('');
            setTimeout(() => searchRef.current?.focus(), 100);
        }
    }, [isOpen]);

    useEffect(() => {
        if (state === 'input') {
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [state]);

    const filteredActions = ACTIONS.filter(a =>
        a.label.toLowerCase().includes(search.toLowerCase()) ||
        a.description.toLowerCase().includes(search.toLowerCase())
    );

    const handleSelect = (action: Action) => {
        setSelectedAction(action);
        if (action.dangerous) {
            setState('confirm');
        } else if (action.needsInput) {
            setState('input');
        } else {
            executeAction(action, '');
        }
    };

    const executeAction = async (action: Action, input: string) => {
        setState('executing');
        try {
            let response = '';
            switch (action.id) {
                case 'spawn-agent':
                    response = await api.sendChat(`Spawn a new sub-agent with the following task: ${input}`);
                    break;
                case 'trigger-cron':
                    response = await api.sendChat(`Trigger the following cron job immediately: ${input}`);
                    break;
                case 'send-message':
                    response = await api.sendChat(input);
                    break;
                case 'restart-gateway':
                    await api.invokeTool('shell', { command: 'openclaw gateway restart' });
                    response = 'Gateway restart command sent.';
                    break;
            }
            setResult(response || 'Command executed successfully.');
            setState('done');
        } catch (err) {
            setResult(err instanceof Error ? err.message : 'Unknown error');
            setState('error');
        }
    };

    const handleConfirm = () => {
        if (selectedAction) executeAction(selectedAction, inputValue);
    };

    const handleInputSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedAction && inputValue.trim()) {
            executeAction(selectedAction, inputValue);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="palette-overlay" onClick={onClose}>
            <div className="palette-container" onClick={e => e.stopPropagation()}>

                {state === 'idle' && (
                    <>
                        <div className="palette-search">
                            <Search size={16} />
                            <input
                                ref={searchRef}
                                type="text"
                                placeholder="Type a command..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            <kbd className="kbd">ESC</kbd>
                        </div>
                        <div className="palette-actions">
                            {filteredActions.map(action => (
                                <button
                                    key={action.id}
                                    className={`palette-action ${action.dangerous ? 'dangerous' : ''}`}
                                    onClick={() => handleSelect(action)}
                                >
                                    <action.icon size={18} />
                                    <div className="action-text">
                                        <span className="action-label">{action.label}</span>
                                        <span className="action-desc">{action.description}</span>
                                    </div>
                                    <span className="action-category">{action.category}</span>
                                </button>
                            ))}
                            {filteredActions.length === 0 && (
                                <div className="palette-empty">No matching commands</div>
                            )}
                        </div>
                    </>
                )}

                {state === 'input' && selectedAction && (
                    <form className="palette-input-view" onSubmit={handleInputSubmit}>
                        <div className="input-header">
                            <selectedAction.icon size={18} />
                            <span>{selectedAction.label}</span>
                        </div>
                        <input
                            ref={inputRef}
                            type="text"
                            className="palette-text-input"
                            placeholder={selectedAction.inputPlaceholder}
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                        />
                        <div className="palette-footer">
                            <button type="button" className="btn outline" onClick={() => setState('idle')}>Back</button>
                            <button type="submit" className="btn primary" disabled={!inputValue.trim()}>Execute</button>
                        </div>
                    </form>
                )}

                {state === 'confirm' && selectedAction && (
                    <div className="palette-confirm">
                        <AlertTriangle size={32} className="warn-icon" />
                        <h3>Confirm: {selectedAction.label}</h3>
                        <p>{selectedAction.description}</p>
                        <p className="warn-text">This action may disrupt running operations.</p>
                        <div className="palette-footer">
                            <button className="btn outline" onClick={() => setState('idle')}>Cancel</button>
                            <button className="btn danger" onClick={handleConfirm}>Confirm</button>
                        </div>
                    </div>
                )}

                {state === 'executing' && (
                    <div className="palette-status">
                        <Loader2 size={32} className="spinner" />
                        <span>Executing...</span>
                    </div>
                )}

                {state === 'done' && (
                    <div className="palette-status success">
                        <Check size={32} />
                        <span>Success</span>
                        <p className="result-text">{result}</p>
                        <button className="btn outline" onClick={onClose}>Close</button>
                    </div>
                )}

                {state === 'error' && (
                    <div className="palette-status error">
                        <X size={32} />
                        <span>Failed</span>
                        <p className="result-text">{result}</p>
                        <div className="palette-footer">
                            <button className="btn outline" onClick={() => setState('idle')}>Back</button>
                            <button className="btn outline" onClick={onClose}>Close</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommandPalette;
