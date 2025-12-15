import { useState } from 'react';
import { logProgress, getTodayDate } from '../utils/progressService';
import './ProgressLogForm.css';

const ProgressLogForm = ({ challenge, userChallenge, onLogSuccess }) => {
    const [formData, setFormData] = useState({
        date: getTodayDate(),
        steps: '',
        distance: '',
        calories: '',
        unit: 'km',
        workoutType: '',
        notes: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const metricType = challenge?.targetMetrics?.type;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear messages on input
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Build metrics object based on challenge type
        const metrics = {};

        if (metricType === 'steps' && formData.steps) {
            metrics.steps = parseInt(formData.steps);
        } else if (metricType === 'distance' && formData.distance) {
            metrics.distance = parseFloat(formData.distance);
            metrics.unit = formData.unit;
        } else if (metricType === 'calories' && formData.calories) {
            metrics.calories = parseInt(formData.calories);
        }

        // Validate that required metric is provided
        if (Object.keys(metrics).length === 0) {
            setError(`Please enter your ${metricType} for this log`);
            setLoading(false);
            return;
        }

        const result = await logProgress(challenge._id, {
            date: formData.date,
            metrics,
            workoutType: formData.workoutType || undefined,
            notes: formData.notes || undefined
        });

        if (result.success) {
            setSuccess(result.message || 'Progress logged successfully!');

            // Reset form
            setFormData({
                date: getTodayDate(),
                steps: '',
                distance: '',
                calories: '',
                unit: 'km',
                workoutType: '',
                notes: ''
            });

            // Call success callback
            if (onLogSuccess) {
                onLogSuccess(result.data);
            }

            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(''), 3000);
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="progress-log-form-container">
            <h3>Log Your Progress</h3>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit} className="progress-log-form">
                <div className="form-group">
                    <label htmlFor="date">Date</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        max={getTodayDate()}
                        required
                    />
                </div>

                {metricType === 'steps' && (
                    <div className="form-group">
                        <label htmlFor="steps">
                            Steps <span className="target-hint">(Target: {challenge.targetMetrics.target.toLocaleString()})</span>
                        </label>
                        <input
                            type="number"
                            id="steps"
                            name="steps"
                            value={formData.steps}
                            onChange={handleChange}
                            min="0"
                            placeholder="Enter steps"
                            required
                        />
                    </div>
                )}

                {metricType === 'distance' && (
                    <>
                        <div className="form-group">
                            <label htmlFor="distance">
                                Distance <span className="target-hint">(Target: {challenge.targetMetrics.target} {challenge.targetMetrics.unit})</span>
                            </label>
                            <input
                                type="number"
                                id="distance"
                                name="distance"
                                value={formData.distance}
                                onChange={handleChange}
                                min="0"
                                step="0.1"
                                placeholder="Enter distance"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="unit">Unit</label>
                            <select
                                id="unit"
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                            >
                                <option value="km">Kilometers</option>
                                <option value="miles">Miles</option>
                                <option value="meters">Meters</option>
                            </select>
                        </div>
                    </>
                )}

                {metricType === 'calories' && (
                    <div className="form-group">
                        <label htmlFor="calories">
                            Calories <span className="target-hint">(Target: {challenge.targetMetrics.target.toLocaleString()})</span>
                        </label>
                        <input
                            type="number"
                            id="calories"
                            name="calories"
                            value={formData.calories}
                            onChange={handleChange}
                            min="0"
                            placeholder="Enter calories burned"
                            required
                        />
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="workoutType">Workout Type (Optional)</label>
                    <input
                        type="text"
                        id="workoutType"
                        name="workoutType"
                        value={formData.workoutType}
                        onChange={handleChange}
                        maxLength="100"
                        placeholder="e.g., Morning Run, Gym Session"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="notes">Notes (Optional)</label>
                    <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        maxLength="500"
                        rows="3"
                        placeholder="Add any notes about your workout..."
                    />
                </div>

                <button type="submit" className="btn-submit-progress" disabled={loading}>
                    {loading ? 'Logging...' : 'Log Progress'}
                </button>
            </form>
        </div>
    );
};

export default ProgressLogForm;
