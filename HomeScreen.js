import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import LottieView from 'lottie-react-native';

const HomeScreen = () => {
  const navigation = useNavigation(); 
  const route = useRoute();
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const score = route.params?.score || 0;

  useEffect(() => {
    const triggerShakeAnimation = () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      shakeAnimation.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnimation, { toValue: 1, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: -1, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: 1, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: -1, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    };

    triggerShakeAnimation();
  }, [shakeAnimation]);

  const handleLinkPress = (subject) => {
    Speech.speak(subject, {
      onDone: () => {
        if (subject === 'Mathematics') {
          navigation.navigate('Mathematics');
        } else if (subject === 'Sciences') {
          navigation.navigate('Sciences');
        }
      },
      onError: (error) => {
        console.error("Speech error:", error);
      }
    });
  };

  const handleGamePress = () => {
    navigation.navigate('Level'); 
  };
  
  const handleDescribeIt = () => {
    navigation.navigate('DescribeSubject');
  };
  
  const handleConnetDots = () => {
    navigation.navigate('ConnectDots');
  };
  
  const handleMathsScrabble = () => {
    navigation.navigate('MathsScrabble');
  };
  
  const handleLogicGames = () => {
    navigation.navigate('LogicGames');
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

  return (
    <View style={styles.container}>
      {/* Lottie Background Animations */}
      <LottieView
        source={require('./assets/img/puzzle.json')}
        autoPlay
        loop
        style={styles.backgroundAnimation}
      />
      <LottieView
        source={require('./assets/img/man.json')}
        autoPlay
        loop
        style={styles.backgroundAnimation}
      />
      
      {/* Content Container */}
      <View style={styles.contentContainer}>
        {/* Score Display Banner */}
        {score > 0 && (
          <View style={styles.scoreBanner}>
            <Text style={styles.scoreText}>Your Score: {score}</Text>
          </View>
        )}

        {/* Main Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.overlayText}>
            Check <Text style={styles.highlightedText}>Your IQ</Text>
          </Text>
        </View>

        {/* Game Buttons */}
        <View style={styles.buttonsContainer}>
          <Animated.View style={[styles.centerContent, shakeStyle]}>
            <TouchableOpacity 
              style={styles.button} 
              onPress={handleGamePress}
            >
              <Text style={styles.gameTextButton}>STEM Challenge</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.button} 
              onPress={handleLogicGames}
            >
              <Text style={styles.gameTextButton}>Logic Games</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'wheat',
  },
  backgroundAnimation: {
    position: 'absolute',
    width: 500,
    height: 500,
    zIndex: 0,
    alignSelf: 'center',
    top: '50%',
    marginTop: -270,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 1,
    paddingTop: 50,
    paddingVertical: 40,
  },
  scoreBanner: {
    position: 'absolute',
    top: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 15,
    borderRadius: 10,
    zIndex: 2,
  },
  scoreText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
    fontFamily: 'ComicNeue-Bold',
  },
  titleContainer: {
    marginBottom: 30,
    marginTop: 50,
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 15,
  },
  centerContent: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 15,
    width: '80%',
  },
  overlayText: {
    fontSize: 50,
    color: 'firebrick',
    textAlign: 'center',
    fontFamily: 'ComicNeue-Bold',
  },
  highlightedText: {
    backgroundColor: 'darkorange',
    color: 'firebrick',
    fontFamily: 'ComicNeue-Bold',
    paddingHorizontal: 20,
  },
  gameTextButton: {
    fontSize: 35,
    color: 'darkorange',
    fontFamily: 'ComicNeue-Bold',
    textAlign: 'center',
  },
  button: {
    backgroundColor: 'firebrick',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: -350,
    elevation: 5,
    alignItems: 'center',
    marginTop: 360,
    width: 250,
  },
  buttonsContainer: {
    width: '100%',
    alignItems: 'center',
  },
});

export default HomeScreen;