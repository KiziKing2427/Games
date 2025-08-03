import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LevelContext = createContext();

export const LevelProvider = ({ children }) => {
  const [unlockedLevels, setUnlockedLevels] = useState(['Beginner']);

  useEffect(() => {
    const loadUnlockedLevels = async () => {
      const storedLevels = await AsyncStorage.getItem('unlockedLevels');
      if (storedLevels) {
        setUnlockedLevels(JSON.parse(storedLevels));
      }
    };
    loadUnlockedLevels();
  }, []);

  const unlockLevel = (level) => {
    setUnlockedLevels((prev) => {
      const newUnlockedLevels = [...prev, level];

      // Handle automatic unlocking of levels
      if (level === 'Level Three') {
        newUnlockedLevels.push('Intermediate');
      } else if (level === 'Intermediate') {
        newUnlockedLevels.push('Expert');
      }

      AsyncStorage.setItem('unlockedLevels', JSON.stringify(newUnlockedLevels));
      return newUnlockedLevels;
    });
  };

  return (
    <LevelContext.Provider value={{ unlockedLevels, unlockLevel }}>
      {children}
    </LevelContext.Provider>
  );
};

export const useLevel = () => useContext(LevelContext);
