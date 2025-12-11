import * as math from 'mathjs';

export const generateData = (numPoints = 20, noiseLevel = 0.5) => {
    const x = [];
    const y = [];
    const yTrue = [];

    for (let i = 0; i < numPoints; i++) {
        const valX = (i / (numPoints - 1)) * 2 * Math.PI; // 0 to 2pi
        // True function: sin(x)
        const valYTrue = Math.sin(valX);
        const noise = (Math.random() - 0.5) * noiseLevel * 2;

        x.push(valX);
        yTrue.push(valYTrue);
        y.push(valYTrue + noise);
    }

    return { x, y, yTrue };
};

export const fitPolynomial = (xData, yData, degree) => {
    // Create Vandermonde matrix X
    const N = xData.length;
    // If degree >= N, we can't fit (or it's perfect/singular), generally keep degree < N
    const X = [];
    for (let i = 0; i < N; i++) {
        const row = [];
        for (let j = 0; j <= degree; j++) {
            row.push(Math.pow(xData[i], j));
        }
        X.push(row);
    }

    // Y vector
    const Y = yData; // mathjs can handle array as vector

    // Beta = (X^T * X)^-1 * X^T * Y
    try {
        const Xt = math.transpose(X);
        const XtX = math.multiply(Xt, X);

        // Add small regularization term to diagonal for stability if strictly needed, 
        // but standard OLS should work for distinct points and low degree.
        // If degree is high, matrix can be ill-conditioned.

        const XtX_inv = math.inv(XtX);
        const XtY = math.multiply(Xt, Y);
        const beta = math.multiply(XtX_inv, XtY);

        return beta; // Array of coefficients
    } catch (e) {
        console.error("Matrix inversion failed usually due to singular matrix", e);
        return new Array(degree + 1).fill(0);
    }
};

export const predict = (x, beta) => {
    let yPred = 0;
    for (let j = 0; j < beta.length; j++) {
        yPred += beta[j] * Math.pow(x, j);
    }
    return yPred;
};

export const calculateMetrics = (xData, yData, yTrueData, beta) => {
    let mse = 0;
    let biasSquared = 0; // This is strictly not bias^2 of the ESTIMATOR, but squared error from true function for this specific fit
    // Bias/Variance decomposition usually requires expectation over many datasets.
    // For a single dataset visualization, we usually proxy:
    // Train Error ~ Estimator of Bias (High Error = High Bias)
    // Gap between Train and Test ~ Estimator of Variance.

    // We will calculate Train MSE.
    // If we had a Test set, we could calc Test MSE.

    let trainSSE = 0;
    for (let i = 0; i < xData.length; i++) {
        const yPred = predict(xData[i], beta);
        trainSSE += Math.pow(yData[i] - yPred, 2);
    }
    const trainMSE = trainSSE / xData.length;

    return trainMSE;
};
