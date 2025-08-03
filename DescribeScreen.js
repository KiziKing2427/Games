// DescribeScreen.js
import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, Animated, Image, Dimensions, KeyboardAvoidingView, Platform, ImageBackground } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import ImageDisplay from './ImageDisplay';
import DescriptionInput from './DescriptionInput';
import { images } from './images';
import { validateDescription } from './utils/validation';
import { useNavigation } from '@react-navigation/native';

const TOTAL_DESCRIPTIONS = 2;
const animationDuration = 1000;
const { width, height } = Dimensions.get('window');
const GAME_DURATION = 60; // Game duration in seconds
const TIMER_INCREMENT = 5; // Timer increment in seconds for each correct description

const DescribeScreen = () => {
  const navigation = useNavigation();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [description, setDescription] = useState('');
  const [correctDescriptions, setCorrectDescriptions] = useState([]);
  const [incorrectDescriptions, setIncorrectDescriptions] = useState([]);
  const [showGoodMark, setShowGoodMark] = useState(false);
  const [checkMarkIndex, setCheckMarkIndex] = useState(null);
  const [shakeAnimation, setShakeAnimation] = useState(new Animated.Value(0));
  const [timerIncrementVisible, setTimerIncrementVisible] = useState(false);
  const timerIncrementOpacity = useRef(new Animated.Value(0)).current;
  const timerIncrementValue = useRef(new Animated.Value(0)).current;
  const animation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const [correctSound, setCorrectSound] = useState();
  const [incorrectSound, setIncorrectSound] = useState();
  const [gameOverSound, setGameOverSound] = useState();
  const [timerIncrementSound, setTimerIncrementSound] = useState();
  const [showPrompt, setShowPrompt] = useState(false);
  const [promptMessage, setPromptMessage] = useState('');
  const [extraTrial, setExtraTrial] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [timer, setTimer] = useState(GAME_DURATION);
  const [points, setPoints] = useState(0);

  const image = images[currentImageIndex];

  const playCorrectSound = async () => {
    const { sound } = await Audio.Sound.createAsync(require('./assets/checkmark.mp3'));
    setCorrectSound(sound);
    await sound.playAsync();
  };

  const playIncorrectSound = async () => {
    const { sound } = await Audio.Sound.createAsync(require('./assets/incorrect.mp3'));
    setIncorrectSound(sound);
    await sound.playAsync();
  };

  const playGameOverSound = async () => {
    const { sound } = await Audio.Sound.createAsync(require('./assets/over.mp3'));
    setGameOverSound(sound);
    await sound.playAsync();
  };

  const playTimerIncrementSound = async () => {
    const { sound } = await Audio.Sound.createAsync(require('./assets/score_sound.mp3'));
    setTimerIncrementSound(sound);
    await sound.playAsync();
  };

  useEffect(() => {
    return correctSound
      ? () => {
          correctSound.unloadAsync();
        }
      : undefined;
  }, [correctSound]);

  useEffect(() => {
    return incorrectSound
      ? () => {
          incorrectSound.unloadAsync();
        }
      : undefined;
  }, [incorrectSound]);

  useEffect(() => {
    return gameOverSound
      ? () => {
          gameOverSound.unloadAsync();
        }
      : undefined;
  }, [gameOverSound]);

  useEffect(() => {
    return timerIncrementSound
      ? () => {
          timerIncrementSound.unloadAsync();
        }
      : undefined;
  }, [timerIncrementSound]);

  useEffect(() => {
    if (checkMarkIndex !== null) {
      playCorrectSound();
    }
  }, [checkMarkIndex]);

  useEffect(() => {
    if (timer > 0 && !gameOver) {
      const timerId = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(timerId);
    } else if (timer === 0) {
      setGameOver(true);
      playGameOverSound();
    }
  }, [timer, gameOver]);

  const triggerIncorrectFeedback = async (isGameOver = false) => {
    const sound = isGameOver ? playGameOverSound() : playIncorrectSound();
    await Promise.all([
      sound,
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
      triggerShakeAnimation()
    ]);
  };

  const triggerShakeAnimation = () => {
    shakeAnimation.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -1, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -1, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const showPromptMessage = (message, duration = 2000) => {
    setPromptMessage(message);
    setShowPrompt(true);
    setTimeout(() => {
      setShowPrompt(false);
      setPromptMessage('');
    }, duration);
  };

  const handleSubmit = () => {
    if (!description.trim()) return;

    if (validateDescription(description, image.descriptions) && !correctDescriptions.includes(description)) {
      const newCorrectDescriptions = [...correctDescriptions, description];
      setCorrectDescriptions(newCorrectDescriptions);
      setDescription(''); // Clear the input after successful submission
      setPoints(points + 10); // Increase points for correct description

      // Increment the timer for the next description
      setTimer(prevTimer => prevTimer + TIMER_INCREMENT);

      // Trigger the display of the timer increment
      setTimerIncrementVisible(true);
      Animated.sequence([
        Animated.timing(timerIncrementOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(timerIncrementOpacity, {
          toValue: 0,
          duration: 1000,
          delay: 500,
          useNativeDriver: true,
        }),
      ]).start(() => setTimerIncrementVisible(false));

      playTimerIncrementSound();

      setTimeout(() => {
        Animated.sequence([
          Animated.timing(scaleAnimation, {
            toValue: 0.5,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnimation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start(() => {
          showPromptMessage(`${TOTAL_DESCRIPTIONS - newCorrectDescriptions.length} description left!`);
        });
      }, 1000);

      setTimeout(() => {
        setCheckMarkIndex(newCorrectDescriptions.length - 1);
        setTimeout(() => setCheckMarkIndex(null), 1000);
      }, 500);

      if (newCorrectDescriptions.length === TOTAL_DESCRIPTIONS) {
        setShowGoodMark(true);
        Animated.timing(animation, {
          toValue: 1,
          duration: animationDuration,
          useNativeDriver: true,
        }).start(() => {
          setTimeout(() => {
            setShowGoodMark(false);
            animation.setValue(0);
            if (currentImageIndex < images.length - 1) {
              setCurrentImageIndex(currentImageIndex + 1);
              setCorrectDescriptions([]);
              setIncorrectDescriptions([]);
            }
          }, animationDuration);
        });
      }
    } else {
      if (!incorrectDescriptions.includes(description)) {
        setIncorrectDescriptions([...incorrectDescriptions, description]);
        setDescription(''); // Clear the input after incorrect submission
        if (extraTrial) {
          setGameOver(true);
          triggerIncorrectFeedback(true);
        } else {
          showPromptMessage('1 more trial allowed!', 3000);
          setExtraTrial(true);
          triggerIncorrectFeedback();
        }
      } else if (extraTrial) {
        setGameOver(true);
        triggerIncorrectFeedback(true);
      }
    }
  };

  const handleExitGame = () => {
    navigation.navigate('Home');
  };

  const goodMarkStyle = {
    opacity: animation,
    transform: [
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [-50, 0],
        }),
      },
    ],
  };

  const shakeStyle = {
    transform: [
      {
        translateX: shakeAnimation.interpolate({
          inputRange: [-1, 1],
          outputRange: [-10, 10],
        }),
      },
    ],
  };

  const timerIncrementStyle = {
    opacity: timerIncrementOpacity,
    transform: [
      {
        translateY: timerIncrementOpacity.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -20],
        }),
      },
    ],
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ImageBackground source={require('./assets/img/background.png')} style={styles.backgroundImage}>
        <View style={styles.header}>
          <Text style={styles.timerText}>Time: {timer}s</Text>
          {timerIncrementVisible && (
            <Animated.Text style={[styles.timerIncrementText, timerIncrementStyle]}>
              +{TIMER_INCREMENT}s
            </Animated.Text>
          )}
          <Text style={styles.pointsText}>Points: {points}</Text>
        </View>
        <View style={styles.imageContainer}>
          <ImageDisplay source={image.src} />
          {correctDescriptions.length > 0 && (
            <ScrollView style={styles.correctDescriptionsContainer}>
              {correctDescriptions.map((desc, index) => (
                <View key={index} style={styles.descriptionContainer}>
                  <Text style={styles.correctDescription}>
                    {desc.split(' ').map((word, wordIndex) => (
                      <Text key={wordIndex} style={{ color: getColor(wordIndex) }}>
                        {word}{' '}
                      </Text>
                    ))}
                  </Text>
                  {checkMarkIndex === index && (
                    <Text style={styles.checkMark}>✔</Text>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
          {incorrectDescriptions.length > 0 && (
            <ScrollView style={styles.incorrectDescriptionsContainer}>
              {incorrectDescriptions.map((desc, index) => (
                <Animated.View key={index} style={[styles.descriptionContainer, shakeStyle]}>
                  <Text style={styles.incorrectDescription}>
                    {desc}
                  </Text>
                  <Text style={styles.crossMark}>✘</Text>
                </Animated.View>
              ))}
            </ScrollView>
          )}
        </View>
        {!gameOver && (
          <>
            <DescriptionInput value={description} onChangeText={setDescription} style={styles.input} />
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Describe</Text>
            </TouchableOpacity>
          </>
        )}
        {showGoodMark && (
          <Animated.View style={[styles.goodMark, goodMarkStyle]}>
            <Image source={require('./assets/img/thumbs.png')} style={styles.bigThumbsUpImage} />
          </Animated.View>
        )}
        {showPrompt && (
          <View style={styles.promptContainer}>
            <Text style={styles.promptText}>{promptMessage}</Text>
          </View>
        )}
        {gameOver && (
          <Animated.View style={[styles.gameOverContainer, shakeStyle]}>
            <Text style={styles.gameOverText}>Game Over!</Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.button} onPress={handleExitGame}>
                <Text style={styles.buttonText}>Exit Game</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </ImageBackground>
    </KeyboardAvoidingView>
  );
};

const getColor = (index) => {
  const colors = ['red', 'blue', 'green', 'purple', 'orange', 'black', 'gray'];
  return colors[index % colors.length];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 20,
    position: 'absolute',
    top: 50,
    zIndex: 1,
  },
  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'red',
  },
  timerIncrementText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
    position: 'center',
    top: 0,
  },
  pointsText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'red',
  },
  imageContainer: {
    alignItems: 'center',
    marginTop: 19,
    width: '100%',
  },
  correctDescriptionsContainer: {
    marginTop: -40,
    width: '100%',
    maxHeight: 150,
    backgroundColor: '#f5f5f5',
    padding: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  incorrectDescriptionsContainer: {
    marginTop: 10,
    width: '100%',
    maxHeight: 150,
    backgroundColor: '#f5f5f5',
    padding: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f5f5f5',
  },
  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  correctDescription: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 2,
    fontSize: 23,
    fontFamily: 'ComicSansMS',
  },
  incorrectDescription: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 2,
    fontSize: 23,
    fontWeight: 'bold',
    color: 'red',
  },
  checkMark: {
    fontSize: 40,
    color: 'green',
  },
  crossMark: {
    fontSize: 40,
    color: 'red',
  },
  input: {
    width: '80%',
    height: 50,
    borderColor: '#d0d0d0',
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    marginVertical: 10,
    backgroundColor: '#ffffff',
    fontSize: 18,
  },
  submitButton: {
    backgroundColor: 'firebrick',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 10,
    marginTop: 2,
    width: '80%',
    alignSelf: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  goodMark: {
    position: 'absolute',
    top: height / 2 - 50,
    left: width / 2 - 50,
  },
  bigThumbsUpImage: {
    width: 100,
    height: 100,
  },
  promptContainer: {
    position: 'absolute',
    bottom: 100,
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 10,
    paddingVertical: 1,
    width: 300,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    top: 200,
    left: 31,
  },
  promptText: {
    color: '#8b0000',
    fontSize: 25,
    textAlign: 'center',
    fontFamily: 'ComicSansMS',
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
    color: 'white',
    marginBottom: 20,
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
    fontSize: 20,
    fontFamily: 'ComicSansMS',
  },
});

export default DescribeScreen;
