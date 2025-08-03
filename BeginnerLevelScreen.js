import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, BackHandler, Alert, Platform, TouchableOpacity, Image, Animated, Easing, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-audio';
import Icon from 'react-native-vector-icons/FontAwesome';
import WordTile from './WordTile';
import { GenerateSentence } from './GenerateSentence';
import sentenceImageMap from './beginnerSentenceImageMap';
import { useLevel } from './LevelContext';
import wordBackgroundMap from './wordBackgroundMap';

const shuffleArray = (array) => {
  const shuffledArray = [...array];
  for (let i = shuffledArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]];
  }
  return shuffledArray;
};

const levels = ['levelOne', 'levelTwo', ];
const levelNames = [
  { name: 'Level One', description: 'Greetings' },
  { name: 'Level Two', description: 'Asking Questions' },

];
const scoreThresholds = [50, 100, 150];

const BeginnerLevelScreen = () => {
  const navigation = useNavigation();
  const { unlockLevel } = useLevel();

  const [sentenceVariations, setSentenceVariations] = useState([]);
  const [shuffledSentence, setShuffledSentence] = useState([]);
  const [arrangedWords, setArrangedWords] = useState([]);
  const [currentImage, setCurrentImage] = useState(null);
  const [currentBackgroundImage, setCurrentBackgroundImage] = useState(require('./assets/img/default.png'));
  const [error, setError] = useState(null);
  const [showButton, setShowButton] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [timeLeft, setTimeLeft] = useState(50 * levels.length);
  const [additionalTime, setAdditionalTime] = useState(0);
  const [completedSentences, setCompletedSentences] = useState([]);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [lifelines, setLifelines] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintsEarned, setHintsEarned] = useState(0);
  const [correctSound, setCorrectSound] = useState(null);
  const [incorrectSound, setIncorrectSound] = useState(null);
  const [timeIncrementSound, setTimeIncrementSound] = useState(null);

  const soundPlayedRef = useRef({ correct: false, incorrect: false });
  const scaleValue = useRef(new Animated.Value(1)).current;
  const [selectedIndices, setSelectedIndices] = useState([]);
  const hintTimerRef = useRef(null);
  const [lastFailedSentence, setLastFailedSentence] = useState('');
  const [correctSentence, setCorrectSentence] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

useEffect(() => {
  let correctSound, incorrectSound, timeIncrementSound;

  const loadSounds = async () => {
    correctSound = await loadSound(require('./assets/correct.mp3'));
    incorrectSound = await loadSound(require('./assets/incorrect.mp3'));
    timeIncrementSound = await loadSound(require('./assets/time.mp3'));

    setCorrectSound(correctSound);
    setIncorrectSound(incorrectSound);
    setTimeIncrementSound(timeIncrementSound);
  };

  loadSounds();

  return () => {
    if (correctSound) correctSound.unloadAsync();
    if (incorrectSound) incorrectSound.unloadAsync();
    if (timeIncrementSound) timeIncrementSound.unloadAsync();
  };
}, []);

  const startHintAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleValue, {
          toValue: 1.5,
          duration: 500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(scaleValue, {
          toValue: 1,
          duration: 500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopHintAnimation = () => {
    scaleValue.stopAnimation();
    scaleValue.setValue(1);
  };

  const playSound = async (sound) => {
  if (sound) {
    try {
      await sound.replayAsync();
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }
};

  const formatTimeLeft = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const generateRandomSentence = (level) => {
    try {
      const variations = GenerateSentence(level);
      setSentenceVariations(variations);
      const shuffledSentence = shuffleArray(variations[0]);
      setShuffledSentence(shuffledSentence);
      setArrangedWords(Array(variations[0].length).fill(''));
      setSelectedIndices([]);
      setIsCorrect(false);
      setShowButton(false);
      
      const currentSentence = variations[0].join(' ');
      setCorrectSentence(currentSentence);

      // Set the main image
      const image = sentenceImageMap[level][currentSentence];
      if (!image) {
        throw new Error(`Image not found for sentence: ${currentSentence}`);
      }
      setCurrentImage(image);

      // Set the background image
      const backgroundImage = wordBackgroundMap[currentSentence];
      if (backgroundImage) {
        setCurrentBackgroundImage(backgroundImage);
      } else {
        // Fallback to default background if no specific one is found
        setCurrentBackgroundImage(require('./assets/img/default.png'));   
      }
    } catch (err) {
      console.error('Error generating sentence:', err);
      setError('Error generating sentence');
    }
  };

  const rearrangeSentence = (word, index) => {
    if (selectedIndices.includes(index)) return;

    const wordIndex = arrangedWords.findIndex((w) => w === '');
    if (wordIndex !== -1) {
      const newArrangedWords = [...arrangedWords];
      newArrangedWords[wordIndex] = { letter: word, originalIndex: index };
      setArrangedWords(newArrangedWords);
      setSelectedIndices([...selectedIndices, index]);
      setShowButton(newArrangedWords.filter(Boolean).length === shuffledSentence.length);

      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current);
      }

      hintTimerRef.current = setTimeout(() => {
        if (lifelines > 0 && !hintUsed) {
          startHintAnimation();
        }
      }, 4000);
    }
  };

  const removeWordFromSentence = (wordObj) => {
    const wordIndex = arrangedWords.findIndex((w) => w === wordObj);
    if (wordIndex !== -1) {
      const newArrangedWords = [...arrangedWords];
      newArrangedWords[wordIndex] = '';
      setArrangedWords(newArrangedWords);
      setSelectedIndices(selectedIndices.filter((i) => i !== wordObj.originalIndex));

      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current);
      }

      stopHintAnimation();
    }
  };

  const checkAchievements = () => {
    if (currentLevelIndex === levels.length - 1 && !unlockedAchievements.includes('Intermediate')) {
      unlockLevel('Intermediate');
    }
  };

  useEffect(() => {
    setUnlockedAchievements(['Beginner']);
  }, []);

  const grantLifeline = () => {
    if (lifelines === 0 && score >= scoreThresholds[currentLevelIndex]) {
      setLifelines(lifelines + 1);
    }

    if (currentLevelIndex > 0 && currentLevelIndex % 3 === 0 && !hintUsed) {
      setHintsEarned((prevHints) => prevHints + 1);
      setLifelines((prevLifelines) => prevLifelines + 1);
    }
  };

  const handleRefreshPress = async () => {
    if (isCorrect) {
      const completionBonus = timeLeft > 0 ? Math.round(timeLeft * 0.5) : 0;
      const newScore = 10 + completionBonus;
      setScore((prevScore) => prevScore + newScore);

      if (currentLevelIndex < levels.length - 1) {
        setCurrentLevelIndex((prevIndex) => prevIndex + 1);
        setCompletedSentences([]);
        setError(null);
        generateRandomSentence(levels[currentLevelIndex + 1]);
        setHintsEarned((prevHints) => prevHints + 1);
      } else {
        checkAchievements();
        setTimeout(() => {
          navigation.navigate('IntermediateLevelScreen');
        }, 2000);
      }

      setTimeout(() => {
        setAdditionalTime((prevTime) => prevTime + 30);
        setTimeLeft((prevTime) => prevTime + 30);
        playSound(timeIncrementSound);
      }, 2000);
    } else {
      setArrangedWords(Array(shuffledSentence.length).fill(''));
      setSelectedIndices([]);
      setShowButton(false);
    }

    checkAchievements();
    grantLifeline();
    soundPlayedRef.current = { correct: false, incorrect: false };
  };

  const handleHintPress = () => {
    if (hintsEarned > 0) {
      const firstIncorrectIndex = arrangedWords.findIndex(
        (wordObj, index) => wordObj && wordObj.letter !== sentenceVariations[0][index]
      );

      if (firstIncorrectIndex !== -1) {
        const correctWord = sentenceVariations[0][firstIncorrectIndex];
        const correctWordIndex = shuffledSentence.findIndex(
          (word, index) => word === correctWord && !selectedIndices.includes(index)
        );

        if (correctWordIndex !== -1) {
          const newArrangedWords = [...arrangedWords];
          newArrangedWords[firstIncorrectIndex] = { letter: correctWord, originalIndex: correctWordIndex };
          setArrangedWords(newArrangedWords);
          setSelectedIndices([...selectedIndices, correctWordIndex]);
          setHintUsed(true);
          setHintsEarned(hintsEarned - 1);
          stopHintAnimation();
        }
      }
    }
  };

  const handleExitGame = () => {
    navigation.navigate('Home');
  };

  const togglePause = () => {
    setIsPaused((prevPaused) => !prevPaused);
  };

  useEffect(() => {
    if (timeLeft === 0) {
      setGameOver(true);
    }
  }, [timeLeft]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime === 0 || isPaused) {
          clearInterval(timer);
          return prevTime;
        } else {
          return prevTime - 1;
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    const isCorrectOrder = sentenceVariations.some(
      (variation) => arrangedWords.map(w => w?.letter).join(' ') === variation.join(' ')
    );
    setIsCorrect(isCorrectOrder);

    if (isCorrectOrder) {
      if (!soundPlayedRef.current.correct) {
        playSound(correctSound);
        soundPlayedRef.current.correct = true;
      }
    } else if (arrangedWords.filter(Boolean).length === shuffledSentence.length) {
      if (!soundPlayedRef.current.incorrect) {
        playSound(incorrectSound);
        soundPlayedRef.current.incorrect = true;
      }
    }

    setShowButton(arrangedWords.filter(Boolean).length === shuffledSentence.length);
  }, [arrangedWords, sentenceVariations]);

  useEffect(() => {
    generateRandomSentence(levels[currentLevelIndex]);
  }, []);

  useEffect(() => {
    if (isCorrect) {
      setCompletedSentences((prevCompletedSentences) => [
        ...prevCompletedSentences,
        sentenceVariations[0].join(' '),
      ]);
    }
  }, [isCorrect, sentenceVariations]);

  useEffect(() => {
    grantLifeline();
  }, [score]);

  useEffect(() => {
    if (lifelines > 0 && !hintUsed) {
      startHintAnimation();
    } else {
      stopHintAnimation();
    }
  }, [lifelines, hintUsed]);

  useEffect(() => {
    // Handle Android back button
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        confirmExit();
        return true;
      }
    );

    return () => {
      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current);
      }
      backHandler.remove();
    };
  }, []);

  const confirmExit = () => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit the game?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => {
            navigation.navigate('Home');
          },
        },
      ],
      { cancelable: false }
    );
  };

  return (
    <ImageBackground
      source={currentBackgroundImage}
      style={styles.backgroundImage}
    >
       <TouchableOpacity 
        style={styles.exitButton} 
        onPress={confirmExit}
        activeOpacity={0.7}
      >
        <Text style={styles.exitButtonText}>Exit</Text>
      </TouchableOpacity>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.timer}>
            {formatTimeLeft(timeLeft)}
            {additionalTime > 0 && (
              <Text style={styles.additionalTime}> +{formatTimeLeft(additionalTime)}</Text>
            )}
          </Text>
          <Text style={styles.score}>
            Score: <Text style={styles.scoreValue}>{score}</Text>
          </Text>
        </View>
        <View style={styles.hintContainer}>
          {hintsEarned > 0 && (
            <TouchableOpacity onPress={handleHintPress}>
              <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
                <Icon name="lightbulb-o" size={30} color="#FFD700" />
              </Animated.View>
              <Text style={styles.hintsText}>Hints: +{hintsEarned}</Text>
            </TouchableOpacity>
          )}
        </View>
        {currentImage && <Image source={currentImage} style={styles.image} />}
        {error && <Text style={styles.errorText}>{error}</Text>}
        <View style={styles.sentenceContainer}>
          {arrangedWords.map((wordObj, index) => (
            <TouchableOpacity
              key={index}
              style={
                wordObj
                  ? {
                      paddingHorizontal: 7,
                      paddingVertical: -2,
                      marginHorizontal: 2,
                      marginVertical: 5,
                      backgroundColor: 'floralwhite',
                      borderRadius: 5,
                      borderWidth: 4,
                      borderColor: 'bisque',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }
                  : null
              }
              onPress={() => removeWordFromSentence(wordObj)}
            >
              <Text style={[styles.wordText, { color: colors[index % colors.length] }]}>
                {wordObj?.letter || ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView
          style={styles.wordContainer}
          contentContainerStyle={styles.wordContentContainer}
          horizontal={false}
        >
          {shuffledSentence.map((word, index) => (
            !selectedIndices.includes(index) && (
              <WordTile 
                key={index} 
                word={word} 
                onPress={() => rearrangeSentence(word, index)} 
              />
            )
          ))}
        </ScrollView>

        {showButton && (
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: isCorrect ? 'green' : 'red' }]}
              onPress={handleRefreshPress}
            >
              <Text style={styles.actionButtonText}>{isCorrect ? 'Correct' : 'Wrong'}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={togglePause} style={styles.actionButton}>
              <Text style={styles.actionButtonText}>
                {isPaused ? 'Resume' : 'Pause'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {gameOver && (
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverText}>Game Over!</Text>
            {correctSentence && (
              <View style={styles.correctSentenceBox}>
                <Text style={styles.correctSentenceText}>
                  : 
                  <Text style={styles.correctSentenceValue}> "{correctSentence}"</Text>
                </Text>
              </View>
            )}
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.button} onPress={handleExitGame}>
                <Text style={styles.buttonText}>Exit Game</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.achievementsContainer}>
          <Text style={styles.achievementsTitle}>Unlocked Achievements:</Text>
          {unlockedAchievements.map((achievement, index) => (
            <Text key={index} style={styles.lockedAchievement}>
              {achievement}
            </Text>
          ))}
          <Text style={styles.currentLevelText}>
            {levelNames[currentLevelIndex].name} -{' '}
            <Text style={styles.descriptionText}>
              {levelNames[currentLevelIndex].description}
            </Text>
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
};

const colors = ['#8B0000', '#FF0000', '#00008B', '#FFA500', '#006400', '#800080', '#4A0000'];

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
   
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    padding: 20,
   
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  hintContainer: {
    position: 'absolute',
    right: 50,
    top: 700,
    marginBottom: 10,
    zIndex: 1,
  },
  hintsText: {
    fontSize: 16,
    color: 'green',
    textAlign: 'center',
    fontWeight: 'bold',
  },
   image: {
    width: '120%',        // Changed from 120% to 100%
    height: 300,
    resizeMode: 'contain', // Changed from 'cover' to 'contain' to maintain aspect ratio
    marginBottom: -3,
    alignSelf: 'center',  // Added to ensure centered alignment
  },
  wordContainer: {
    marginBottom: 10,
  },
  wordContentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  sentenceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 50,
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
  timer: {
    textAlign: 'left',
    fontSize: 25,
    color: 'firebrick',
    fontFamily: 'ComicSansMS',
    marginBottom: 5,
    top: 20,
  },
  additionalTime: {
    fontSize: 17,
    color: 'green',
    fontFamily: 'ComicSansMS',
  },
  score: {
    textAlign: 'right',
    fontSize: 25,
    color: 'firebrick',
    fontFamily: 'ComicSansMS',
    marginBottom: 5,
    top: 20,
  },
  scoreValue: {
    fontWeight: 'bold',
  },
  wordText: {
    fontSize: 25,
    fontFamily: 'ComicSansMS',
    textAlign: 'center',
  },
  gameOverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  gameOverText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    fontFamily: 'ComicSansMS',
  },
  correctSentenceBox: {
    borderWidth: 2,
    backgroundColor: 'white',
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },
  correctSentenceText: {
    fontSize: 20,
    color: 'black',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'ComicSansMS',
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginHorizontal: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    fontFamily: 'ComicSansMS',
  },
  achievementsContainer: {
    marginTop: 20,
  },
  achievementsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  lockedAchievement: {
    color: 'gray',
    fontWeight: 'bold',
  },
  currentLevelText: {
    marginTop: -3,
    color: 'gray',
    fontWeight: 'bold',
  },
  descriptionText: {
    color: 'green',
    fontFamily: 'ComicSansMS',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    backgroundColor: '#007bff',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    fontFamily: 'ComicSansMS',
  },
   exitButton: {
    position: 'absolute',
    bottom: Platform.select({
      ios: 30,
      android: 50,
      default: 25
    }),
    right: 20,
    backgroundColor: 'red',
    padding: Platform.select({
      ios: 12,
      android: 10,
      default: 11
    }),
    borderRadius: 10,
    zIndex: 100,
  },
  exitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: Platform.select({
      ios: 18,
      android: 16,
      default: 17
    }),
  },
});

export default BeginnerLevelScreen;