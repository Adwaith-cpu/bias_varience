import React from 'react';
import BiasVarianceViz from './components/BiasVarianceViz';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Abstract Background Design Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0 opacity-40">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-blue-200 rounded-full blur-3xl opacity-30"></div>
      </div>

      <div className="relative z-10">
        <BiasVarianceViz />
      </div>
    </div>
  );
}

export default App;
