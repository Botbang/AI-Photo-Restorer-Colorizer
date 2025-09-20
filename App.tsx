
import React, { useState, useEffect } from 'react';
import { Theme } from './types';
import { MoonIcon, SunIcon } from './components/icons';
import ImageProcessor from './components/ImageProcessor';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const neumorphicStyles = {
    light: {
      container: 'bg-slate-200 text-slate-800',
      button: 'bg-slate-200 shadow-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff] active:shadow-inner-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff]',
      title: 'text-slate-700',
      description: 'text-slate-500'
    },
    dark: {
      container: 'bg-slate-800 text-slate-200',
      button: 'bg-slate-800 shadow-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569] active:shadow-inner-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569]',
      title: 'text-slate-200',
      description: 'text-slate-400'
    }
  };

  const currentStyles = neumorphicStyles[theme];

  return (
    <div className={`min-h-screen w-full ${currentStyles.container} transition-colors duration-500 font-sans`}>
      <header className="absolute top-0 right-0 p-4 sm:p-6">
        <button
          onClick={toggleTheme}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none ${currentStyles.button}`}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <MoonIcon className="w-6 h-6 text-slate-700" /> : <SunIcon className="w-6 h-6 text-yellow-400" />}
        </button>
      </header>
      <main className="container mx-auto px-4 py-16 sm:py-24 flex flex-col items-center text-center">
        <h1 className={`text-4xl sm:text-5xl md:text-6xl font-bold ${currentStyles.title} mb-4`}>
          AI Photo Restorer & Colorizer
        </h1>
        <p className={`max-w-2xl text-lg ${currentStyles.description} mb-10`}>
          Breathe new life into your old memories. Upload your black and white or faded photos, and let our AI restore and colorize them with stunning accuracy.
        </p>
        <ImageProcessor theme={theme} />
      </main>
      <footer className={`text-center p-4 text-sm ${currentStyles.description}`}>
        <p>&copy; {new Date().getFullYear()} AI Photo Restorer. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
