import { formatDate, meetsTarget } from '../utils/progressService';
import { getMetricIcon } from '../utils/challengeService';
import './ProgressLogList.css';

const ProgressLogList = ({ logs, challenge }) => {
    if (!logs || logs.length === 0) {
        return (
            <div className="progress-log-list-container">
                <h3>Progress History</h3>
                <div className="empty-logs">
                    <p>No progress logged yet. Start logging your daily activity!</p>
                </div>
            </div>
        );
    }

    const targetMetrics = challenge?.targetMetrics;
    const metricType = targetMetrics?.type;

    const getMetricDisplay = (log) => {
        switch (metricType) {
            case 'steps':
                return `${log.metrics.steps?.toLocaleString() || 0} steps`;
            case 'distance':
                return `${log.metrics.distance || 0} ${log.metrics.unit || 'km'}`;
            case 'calories':
                return `${log.metrics.calories?.toLocaleString() || 0} calories`;
            default:
                return 'N/A';
        }
    };

    const checkTargetMet = (log) => {
        if (!targetMetrics) return false;

        switch (metricType) {
            case 'steps':
                return meetsTarget(log.metrics.steps || 0, targetMetrics.target);
            case 'distance':
                return meetsTarget(log.metrics.distance || 0, targetMetrics.target);
            case 'calories':
                return meetsTarget(log.metrics.calories || 0, targetMetrics.target);
            default:
                return false;
        }
    };

    // Reverse to show newest first
    const sortedLogs = [...logs].reverse();

    return (
        <div className="progress-log-list-container">
            <h3>Progress History ({logs.length} {logs.length === 1 ? 'day' : 'days'})</h3>

            <div className="progress-log-list">
                {sortedLogs.map(log => {
                    const targetMet = checkTargetMet(log);

                    return (
                        <div key={log._id} className={`progress-log-item ${targetMet ? 'target-met' : 'target-missed'}`}>
                            <div className="log-header">
                                <div className="log-date">
                                    <span className="date-icon">📅</span>
                                    <span>{formatDate(log.date)}</span>
                                </div>
                                <div className={`target-indicator ${targetMet ? 'met' : 'missed'}`}>
                                    {targetMet ? '✓ Target Met' : '✗ Below Target'}
                                </div>
                            </div>

                            <div className="log-body">
                                <div className="log-metric">
                                    <span className="metric-icon-log">{getMetricIcon(metricType)}</span>
                                    <div className="metric-details">
                                        <span className="metric-value-log">{getMetricDisplay(log)}</span>
                                        <span className="metric-target">Target: {targetMetrics.target.toLocaleString()} {targetMetrics.unit}</span>
                                    </div>
                                </div>

                                {log.workoutType && (
                                    <div className="log-workout">
                                        <span className="workout-label">Workout:</span>
                                        <span className="workout-value">{log.workoutType}</span>
                                    </div>
                                )}

                                {log.notes && (
                                    <div className="log-notes">
                                        <span className="notes-label">Notes:</span>
                                        <p className="notes-text">{log.notes}</p>
                                    </div>
                                )}
                            </div>

                            <div className="log-footer">
                                <span className="log-timestamp">
                                    Logged {new Date(log.createdAt).toLocaleDateString()} at {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProgressLogList;
