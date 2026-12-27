import React, { createContext, useContext, useState, useEffect } from 'react';

const BackgroundContext = createContext();

export const useBackground = () => {
  const context = useContext(BackgroundContext);
  if (!context) {
    throw new Error('useBackground must be used within a BackgroundProvider');
  }
  return context;
};

export const BackgroundProvider = ({ children }) => {
  const [backgroundTheme, setBackgroundTheme] = useState(() => {
    const saved = localStorage.getItem('backgroundTheme');
    return saved || 'blue';
  });

  const backgroundThemes = {
    blue: {
      name: 'Ocean Blue',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      class: 'bg-theme-blue'
    },
    purple: {
      name: 'Purple Sunset',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      class: 'bg-theme-purple'
    },
    green: {
      name: 'Fresh Green',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      class: 'bg-theme-green'
    },
    orange: {
      name: 'Warm Orange',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      class: 'bg-theme-orange'
    },
    pink: {
      name: 'Rose Pink',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      class: 'bg-theme-pink'
    }
  };

  useEffect(() => {
    localStorage.setItem('backgroundTheme', backgroundTheme);
  }, [backgroundTheme]);

  const changeBackground = (theme) => {
    setBackgroundTheme(theme);
  };

  const value = {
    backgroundTheme,
    backgroundThemes,
    changeBackground,
    currentTheme: backgroundThemes[backgroundTheme]
  };

  return (
    <BackgroundContext.Provider value={value}>
      {children}
    </BackgroundContext.Provider>
  );
};