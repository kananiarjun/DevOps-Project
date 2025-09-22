import React, { useState } from 'react';

export default function App() {
    const [scenario, setScenario] = useState('');
    const [prediction, setPrediction] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * This function calls our Node.js back-end server.
     */
    const getPrediction = async (currentScenario) => {
        const serverUrl = process.env.REACT_APP_SERVER_URL || 'http://localhost:5001/api/predict';

        const response = await fetch(serverUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scenario: currentScenario })
        });

        if (!response.ok) {
            let errorData = {};
            try { errorData = await response.json(); } catch {}
            throw new Error(errorData.error || `Server responded with status: ${response.status}`);
        }

        const result = await response.json();
        return result.prediction;
    };

    const handlePredict = async () => {
        if (!scenario.trim()) {
            setError({ message: "Please enter a scenario to analyze." });
            setPrediction('');
            return;
        }

        setIsLoading(true);
        setError(null);
        setPrediction('');

        try {
            const resultHtml = await getPrediction(scenario);
            setPrediction(resultHtml);
        } catch (err) {
            console.error("Failed to get prediction:", err);
            setError({ message: err.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-slate-50 text-gray-900 flex items-center justify-center min-h-screen p-4 font-sans">
            <div className="w-full max-w-3xl mx-auto">
                <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-10 border border-gray-200">
                    <header className="text-center mb-8">
                        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-700 to-black">
                            Prediction Maker AI
                        </h1>
                        <p className="text-gray-600 mt-3 text-lg">Analyze any scenario to foresee all possible futures.</p>
                    </header>

                    <main>
                         <div className="space-y-6">
                            <div>
                                <label htmlFor="scenario-input" className="block text-sm font-medium text-gray-700 mb-2">
                                    Enter your scenario:
                                </label>
                                <textarea 
                                    id="scenario-input" 
                                    rows="5"
                                    value={scenario}
                                    onChange={(e) => setScenario(e.target.value)}
                                    className="w-full bg-white border-gray-300 rounded-lg p-4 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none transition duration-200 border"
                                    placeholder="e.g., If AI adoption in healthcare doubles in the next 10 years, what will happen to jobs and patient care?"
                                />
                            </div>
                            <button 
                                onClick={handlePredict}
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-gray-800 to-black hover:from-gray-700 hover:to-gray-800 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform hover:scale-105 transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Analyzing...' : 'Analyze Outcomes'}
                            </button>
                        </div>

                        <div className="mt-10">
                            {isLoading && <div className="text-center"><p>Loading...</p></div>}
                            {error && <div className="bg-red-100 text-red-800 p-4 rounded-lg"><p>{error.message}</p></div>}
                            {prediction && (
                                <div 
                                    className="prose max-w-none" 
                                    dangerouslySetInnerHTML={{ __html: prediction }}
                                />
                            )}
                        </div>
                    </main>
                </div>
                 <footer className="text-center mt-6 text-gray-500 text-sm">
                    <p>&copy; 2024 Prediction Maker AI. All rights reserved.</p>
                </footer>
            </div>
        </div>
    );
}
