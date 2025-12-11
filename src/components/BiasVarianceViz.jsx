import React, { useState, useEffect, useMemo } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    ScatterChart, Scatter, ZAxis, ComposedChart, ReferenceLine, Area
} from 'recharts';
import { RefreshCw, Info, Activity, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { generateData, fitPolynomial, predict } from '../utils/regression';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-xl border border-slate-100 text-xs">
                <p className="font-bold text-slate-700 mb-1">{`Values (x: ${Number(label).toFixed(2)})`}</p>
                {payload.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 mb-1" style={{ color: entry.color }}>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="font-medium capitalize">{entry.name}:</span>
                        <span className="font-mono">{Number(entry.value).toFixed(3)}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const BiasVarianceViz = () => {
    const [degree, setDegree] = useState(1);
    const [dataState, setDataState] = useState({ train: { x: [], y: [] }, test: { x: [], y: [] } });
    const [isAnimating, setIsAnimating] = useState(false);

    // Generate data on mount
    useEffect(() => {
        handleRegenerate();
    }, []);

    const handleRegenerate = () => {
        setIsAnimating(true);
        const train = generateData(15, 0.3);
        const test = generateData(15, 0.3);
        setDataState({ train, test });
        setTimeout(() => setIsAnimating(false), 500);
    };

    const complexityCurves = useMemo(() => {
        const { train, test } = dataState;
        if (train.x.length === 0) return [];

        const stats = [];
        for (let d = 1; d <= 12; d++) {
            const beta = fitPolynomial(train.x, train.y, d);

            let trainSSE = 0;
            for (let i = 0; i < train.x.length; i++) {
                const pred = predict(train.x[i], beta);
                trainSSE += Math.pow(train.y[i] - pred, 2);
            }
            const trainMSE = trainSSE / train.x.length;

            let testSSE = 0;
            for (let i = 0; i < test.x.length; i++) {
                const pred = predict(test.x[i], beta);
                testSSE += Math.pow(test.y[i] - pred, 2);
            }
            const testMSE = testSSE / test.x.length;

            stats.push({
                degree: d,
                trainError: trainMSE,
                testError: testMSE,
            });
        }
        return stats;
    }, [dataState]);

    const currentModelData = useMemo(() => {
        const { train } = dataState;
        if (train.x.length === 0) return [];

        const beta = fitPolynomial(train.x, train.y, degree);

        const plotData = [];
        const steps = 100;
        const maxVal = 2 * Math.PI;
        for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * maxVal;
            const yTrue = Math.sin(x);
            const yPred = predict(x, beta);
            plotData.push({ x, yTrue, yPred });
        }
        return plotData;
    }, [dataState, degree, isAnimating]); // Recalc when data changes

    const trainScatterData = dataState.train.x.map((x, i) => ({ x, y: dataState.train.y[i] }));

    // Determine state
    const modelState = degree < 3 ? "Underfitting" : degree > 8 ? "Overfitting" : "Optimal";
    const stateColor = degree < 3 ? "text-amber-500" : degree > 8 ? "text-rose-500" : "text-emerald-500";
    const stateBg = degree < 3 ? "bg-amber-500" : degree > 8 ? "bg-rose-500" : "bg-emerald-500";

    return (
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-8 font-sans">

            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row justify-between items-end gap-6"
            >
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-200">
                            <Activity className="text-white" size={24} />
                        </div>
                        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
                            Bias-Variance Tradeoff
                        </h1>
                    </div>
                    <p className="text-slate-500 text-lg max-w-2xl">
                        Explore the delicate balance between <span className="font-semibold text-slate-700">Model Complexity</span> and <span className="font-semibold text-slate-700">Generalization Error</span>.
                    </p>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRegenerate}
                    className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl shadow-lg shadow-slate-200/50 border border-slate-200 transition-all group"
                >
                    <RefreshCw size={18} className={clsx("transition-transform group-hover:rotate-180", isAnimating && "animate-spin")} />
                    <span>Regenerate Dataset</span>
                </motion.button>
            </motion.div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

                {/* Left Panel: Controls & Info (4 cols) */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="xl:col-span-4 space-y-6"
                >
                    {/* Controls Card */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 shadow-2xl shadow-slate-200/50 border border-white/20 ring-1 ring-slate-200/50">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <TrendingUp size={20} className="text-indigo-600" />
                                Model Complexity
                            </h2>
                            <div className={clsx("px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2 bg-opacity-10", stateColor, stateBg.replace('bg-', 'bg-opacity-10'))}>
                                <div className={clsx("w-2 h-2 rounded-full animate-pulse", stateBg)}></div>
                                {modelState}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm font-medium text-slate-500 mb-4">
                                    <span>Polynomial Degree</span>
                                    <span className="text-indigo-600 font-bold text-2xl">{degree}</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="12"
                                    value={degree}
                                    onChange={(e) => setDegree(parseInt(e.target.value))}
                                    className="range-slider mb-2"
                                />
                                <div className="flex justify-between text-xs font-semibold tracking-wider text-slate-400 uppercase mt-2">
                                    <span>Underfitting</span>
                                    <span>Optimal</span>
                                    <span>Overfitting</span>
                                </div>
                            </div>

                            {/* Dynamic Explanation Box */}
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={modelState}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className={clsx("p-4 rounded-xl border text-sm leading-relaxed",
                                        degree < 3 ? "bg-amber-50 border-amber-100 text-amber-800" :
                                            degree > 8 ? "bg-rose-50 border-rose-100 text-rose-800" :
                                                "bg-emerald-50 border-emerald-100 text-emerald-800"
                                    )}
                                >
                                    <div className="flex gap-3">
                                        {degree < 3 ? <AlertCircle size={20} className="shrink-0 pt-1" /> :
                                            degree > 8 ? <Activity size={20} className="shrink-0 pt-1" /> :
                                                <CheckCircle2 size={20} className="shrink-0 pt-1" />}
                                        <p>
                                            {degree < 3 && "The model is too simple to capture the underlying pattern. This corresponds to HIGH BIAS."}
                                            {degree > 8 && "The model is too complex and is fitting the noise in the training data. This corresponds to HIGH VARIANCE."}
                                            {(degree >= 3 && degree <= 8) && "The model strikes a good balance, capturing the true pattern without overreacting to noise."}
                                        </p>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Legend/Stats Card */}
                    <div className="bg-white/60 backdrop-blur-md rounded-3xl p-6 shadow-xl shadow-slate-200/30 border border-white/50">
                        <h3 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wider opacity-70">Visual Guide</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-1 bg-emerald-500 rounded-full"></div>
                                    <span className="text-slate-600 font-medium">True Function (Sin Wave)</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>
                                    <span className="text-slate-600 font-medium">Training Points (Noisy)</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-1 bg-rose-500 rounded-full"></div>
                                    <span className="text-slate-600 font-medium">Current Model Prediction</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Right Panel: Charts (8 cols) */}
                <div className="xl:col-span-8 space-y-6">

                    {/* Top Chart: Fit */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-3xl shadow-2xl shadow-indigo-100/50 border border-slate-100 overflow-hidden relative"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                        <div className="p-6">
                            <div className="h-[400px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                        <defs>
                                            <linearGradient id="gridModel" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                                        <XAxis dataKey="x" type="number" domain={[0, 6.28]} hide />
                                        <YAxis domain={[-2, 2]} hide />
                                        <Tooltip content={<CustomTooltip />} />

                                        <Line data={currentModelData} dataKey="yTrue" stroke="#10b981" strokeWidth={2} strokeDasharray="6 6" dot={false} isAnimationActive={false} />
                                        <Area type="monotone" data={currentModelData} dataKey="yPred" stroke="none" fill="url(#gridModel)" />
                                        <Line data={currentModelData} dataKey="yPred" stroke="#f43f5e" strokeWidth={3} dot={false} animationDuration={500} />
                                        <Scatter data={trainScatterData} fill="#3b82f6" shape={<circle r={4} stroke="white" strokeWidth={2} />} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </motion.div>

                    {/* Bottom Chart: Error Curves */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-3xl shadow-2xl shadow-indigo-100/50 border border-slate-100 overflow-hidden"
                    >
                        <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Bias-Variance Decomposition</h3>
                            <div className="flex gap-4 text-xs font-semibold">
                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Training Error</div>
                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Test Error</div>
                            </div>
                        </div>
                        <div className="h-[300px] p-6 pt-2">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={complexityCurves} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                                    <XAxis dataKey="degree" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <Tooltip content={<CustomTooltip />} />

                                    <Line type="monotone" dataKey="trainError" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="testError" stroke="#f97316" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />

                                    <ReferenceLine x={degree} stroke="#6366f1" strokeDasharray="4 4" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                </div>
            </div>
        </div>
    );
};

export default BiasVarianceViz;
