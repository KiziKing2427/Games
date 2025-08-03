import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const LevelSelectScreen = () => {
  const navigation = useNavigation();

  const handleLevelSelect = (level) => {
    navigation.navigate(`${level}LevelScreen`);
  };

  return (
    <ImageBackground
      source={require('./assets/img/background.png')}
      style={styles.backgroundImage}
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>
          <Text style={styles.highlightedText}>Select a Level</Text>
        </Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={() => handleLevelSelect('Beginner')}>
            <Text style={styles.buttonText}>Beginner</Text>
          </TouchableOpacity>
        </View>

      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 40,
    color: 'firebrick',
    marginBottom: 200,
    fontFamily: 'ComicSansMS',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 1,
  },
  highlightedText: {
    backgroundColor: 'darkorange',  // Simulate a highlight with a background color
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  button: {
    backgroundColor: 'firebrick',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 1,
    elevation: 3,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 31,
    color: 'darkorange',
    fontFamily: 'ComicSansMS',
    textShadowColor: 'rgba(0, 0, 0, 8.25)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 1,
    textAlign: 'center',
  },
});

export default LevelSelectScreen;
