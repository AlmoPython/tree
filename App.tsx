
import React from 'react';
import Scene from './components/Scene';
import UI from './components/UI';
import HandTracker from './components/HandTracker';

const App: React.FC = () => {
  return (
    <main className="relative w-full h-screen bg-black overflow-hidden select-none">
      <Scene />
      <UI />
      <HandTracker />
      
      {/* Decorative Overlay for a festive feel */}
      <div className="fixed inset-0 pointer-events-none border-[20px] border-white/5 z-30 transition-all duration-1000"></div>
    </main>
  );
};

export default App;
