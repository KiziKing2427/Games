import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import MathsLogic from './MathsLogic';
import MathsScrabble from './MathsScrabble';

const LogicScreen = ({ navigation }) => {
  const [selectedGame, setSelectedGame] = useState(null);
  const [timer, setTimer] = useState(120);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const mathsLogicRef = useRef();
  const mathsScrabbleRef = useRef();

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? `0${secs}` : secs}`;
  };

  const addTime = (seconds) => {
    setTimer(prev => prev + seconds);
  };

  useEffect(() => {
    selectRandomGame();
  }, []);

  useEffect(() => {
    if (isGameOver) return;

    const timerInterval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval);
          setIsGameOver(true);
          handleGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [isGameOver]);

  const selectRandomGame = () => {
    const games = ['MathsLogic', 'MathsScrabble'];
    const randomIndex = Math.floor(Math.random() * games.length);
    setSelectedGame(games[randomIndex]);
    resetGameState();
  };

  const resetGameState = () => {
    setTimer(120);
    setIsGameOver(false);
    setScore(0);
  };

  const handleGameOver = () => {
    setTimeout(() => {
      navigation.navigate('Home', { score });
    }, 3000);
  };

  const handleScoreUpdate = (points) => {
    setScore(prev => prev + points);
  };

  const renderGame = () => {
    const commonProps = {
      onWrongMove: selectRandomGame,
      timer,
      isGameOver,
      setIsGameOver,
      navigation,
      onScoreUpdate: handleScoreUpdate,
      addTime
    };

    switch (selectedGame) {
      case 'MathsLogic':
        return <MathsLogic ref={mathsLogicRef} {...commonProps} />;
      case 'MathsScrabble':
        return <MathsScrabble ref={mathsScrabbleRef} {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.timer}>{formatTime(timer)}</Text>
      <View style={styles.scoreContainer}>
        <Text style={styles.scoreText}>Score: {score}</Text>
      </View>
      {renderGame()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'darkseagreen',
  },
  timer: {
    fontSize: 30,
    backgroundColor: 'red',
    fontWeight: '600',
    color: 'white',
    fontFamily: 'ComicNeue-Bold',
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 1,
  },
  scoreContainer: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 10,
    zIndex: 1,
  },
  scoreText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default LogicScreen;