import { useState } from 'react';
import api from '../utils/api';
import './ChallengeCreator.css';

const ChallengeCreator = ({ onChallengeCreated }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'steps',
        target: '',
        unit: 'steps',
        duration: 30
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Auto-update unit based on type
        if (name === 'type') {
            const units = {
                steps: 'steps',
                distance: 'km',
                calories: 'kcal'
            };
            setFormData(prev => ({
                ...prev,
                type: value,
                unit: units[value] || ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                duration: parseInt(formData.duration),
                targetMetrics: {
                    type: formData.type,
                    target: parseInt(formData.target),
                    unit: formData.unit
                }
            };

            const response = await api.post('/challenge/create', payload);

            if (response.data.success) {
                setSuccess('Challenge created successfully! 🎉');
                setFormData({
                    title: '',
                    description: '',
                    type: 'steps',
                    target: '',
                    unit: 'steps',
                    duration: 30
                });
                if (onChallengeCreated) onChallengeCreated();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create challenge');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="challenge-creator">
            <h3>✨ Create New Challenge</h3>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit} className="creator-form">
                <div className="form-group">
                    <label>Challenge Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g., 30-Day Step Master"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe the challenge goal..."
                        required
                        rows="3"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Goal Type</label>
                        <select name="type" value={formData.type} onChange={handleChange}>
                            <option value="steps">Steps</option>
                            <option value="distance">Distance</option>
                            <option value="calories">Calories</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Target Amount</label>
                        <input
                            type="number"
                            name="target"
                            value={formData.target}
                            onChange={handleChange}
                            placeholder="e.g., 10000"
                            required
                            min="1"
                        />
                    </div>

                    <div className="form-group">
                        <label>Unit</label>
                        <input
                            type="text"
                            name="unit"
                            value={formData.unit}
                            onChange={handleChange}
                            readOnly
                            className="input-readonly"
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Duration (Days)</label>
                    <input
                        type="number"
                        name="duration"
                        value={formData.duration}
                        onChange={handleChange}
                        required
                        min="1"
                        max="365"
                    />
                </div>

                <button type="submit" className="btn-create" disabled={loading}>
                    {loading ? 'Creating...' : '🚀 Launch Challenge'}
                </button>
            </form>
        </div>
    );
};

export default ChallengeCreator;
