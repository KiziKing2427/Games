import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Animated, ImageBackground } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import * as Haptics from 'expo-haptics';
import HomeScreen from './HomeScreen';
import BeginnerLevelScreen from './BeginnerLevelScreen';
import LevelSelectScreen from './LevelSelectScreen';
import DescribeScreen from './DescribeScreen';
import Result from './Result';
import DescribeSubjectScreen from './DescribeSubjects';
import ConnectDots from './ConnectDots';
import ConnectDotsThree from './ConnectDotsThree';
import ConnectDotsFour from './ConnectDotsFour';
import Sciences from './Sciences';
import LogicGames from './LogicGames';
import { LevelProvider } from './LevelContext';
import MathsLogic from './MathsLogic';
import MathsScrabble from './MathsScrabble';




const Stack = createStackNavigator();

SplashScreen.preventAutoHideAsync();

const loadFonts = async () => {
  await Font.loadAsync({
   'ComicNeue-Bold': require('./assets/fonts/ComicNeue-Bold.ttf'),
  });
};

const App = () => {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    loadFonts().then(() => setFontsLoaded(true));
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null; // Render nothing while fonts are loading
  }

  return (
    <LevelProvider>
      <NavigationContainer>
        <Stack.Navigator 
          screenOptions={{
            headerShown: false,
            transitionSpec: {
              open: { animation: 'timing', config: { duration: 0.00000000001 } }, // Shortened duration
              close: { animation: 'timing', config: { duration: 0.00000000001 } }, // Shortened duration
            },
          }}
        >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Level" component={LevelSelectScreen} />
          <Stack.Screen name="BeginnerLevelScreen" component={BeginnerLevelScreen} />
          <Stack.Screen name="Describe" component={DescribeScreen} />
          <Stack.Screen name="Result" component={Result} />
          <Stack.Screen name="DescribeSubject" component={DescribeSubjectScreen} />
          <Stack.Screen name="Sciences" component={Sciences} />
          <Stack.Screen name="ConnectDots" component={ConnectDots} />
          <Stack.Screen name="ConnectDotsThree" component={ConnectDotsThree} />
          <Stack.Screen name="ConnectDotsFour" component={ConnectDotsFour} />
          <Stack.Screen name="LogicGames" component={LogicGames} />
          <Stack.Screen name="MathsLogic" component={MathsLogic} />
          <Stack.Screen name="MathsScrabble" component={MathsScrabble} />
       
        </Stack.Navigator>
      </NavigationContainer>
    </LevelProvider>
  );
};

const WelcomeScreen = ({ navigation }) => {
  const shakeAnimation = useRef(new Animated.Value(0)).current;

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

  const handleStartLearning = () => {
    navigation.navigate('Home');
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
    <ImageBackground
      source={require('./assets/img/background.png')}
      style={mainStyles.container}
    >
      <Animated.View style={[mainStyles.centerContent, shakeStyle]}>
  <Text style={mainStyles.overlayText}>
    Fun <Text style={mainStyles.highlightedText}>Learning</Text>
  </Text>
  <Image
    source={require('./assets/img/game.png')}
    style={mainStyles.image}
  />
  <TouchableOpacity style={mainStyles.welcomeButton} onPress={handleStartLearning}>
    <Text style={mainStyles.welcomeButtonText}>Start Playing</Text>
  </TouchableOpacity>
</Animated.View>
    </ImageBackground>
  );
};

const mainStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    alignItems: 'center',
  },
  welcomeButton: {
    backgroundColor: 'firebrick',
    paddingHorizontal: 53,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: 'black',
    shadowOffset: {
      width: 20,
      height: 50,
    },
    shadowOpacity: 50,
    shadowRadius: 50,
    elevation: 10,
    marginTop: -50,
    alignItems: 'center',
  },
  welcomeButtonText: {
    fontSize: 40,
    color: 'darkorange',
    textAlign: 'center',
   fontFamily: 'ComicNeue-Bold',
  },
  image: {
    width: 360,
    height: 400,
    resizeMode: 'contain',
    borderRadius: 20,
    marginBottom: 25,
  },
  overlayText: {
    fontSize: 50,
    color: 'firebrick',
    fontFamily: 'ComicNeue-Bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  highlightedText: {
    backgroundColor: 'darkorange',
    color: 'firebrick',
    paddingHorizontal: 20,
    fontFamily: 'ComicNeue-Bold',
  },
  gameTextButton: {
    fontSize: 50,
    color: 'darkorange',
    fontFamily: 'ComicNeue-Bold',
    textAlign: 'center',
  },
});

export default App;