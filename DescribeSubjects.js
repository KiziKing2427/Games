import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Image, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const DescribeSubjectScreen = () => {
  const navigation = useNavigation();

  // Function to handle button presses and navigate accordingly
  const handleLinkPress = (subject) => {
    if (subject === 'Mathematics') {
      navigation.navigate('Mathematics');
    } else if (subject === 'Sciences') {
      navigation.navigate('Sciences');
    }
  };

  // Function to navigate to the "Describe" screen
  const handleDescribeIt = () => {
    navigation.navigate('Describe');
  };

  return (
    <ImageBackground
      source={require('./assets/img/sciencebg.png')}
      style={styles.backgroundImage}
    >
      <View style={styles.overlay}>
        <Image
          source={require('./assets/img/science.png')}
          style={styles.overlayImage}
        />
        <Animated.View style={styles.centerContent}>
          <TouchableOpacity onPress={() => handleLinkPress('')}>
            <Text style={styles.gameText}>
              <Text style={styles.highlightedText}>Select Preference</Text>
            </Text>
          </TouchableOpacity>

          {/* Button to navigate to Mathematics */}
          <TouchableOpacity style={styles.button} onPress={() => handleLinkPress('Mathematics')}>
            <Text style={styles.gameTextButton}>Mathematics</Text>
          </TouchableOpacity>

          {/* Button to navigate to Sciences */}
          <TouchableOpacity style={styles.button} onPress={() => handleLinkPress('Sciences')}>
            <Text style={styles.gameTextButton}>Sciences</Text>
          </TouchableOpacity>

          {/* Button to navigate to Describe screen */}
          <TouchableOpacity style={styles.button} onPress={handleDescribeIt}>
            <Text style={styles.gameTextButton}>Describing Things</Text>
          </TouchableOpacity>
        </Animated.View>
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
  overlayImage: {
    width: 360,
    height: 360,
    marginBottom: 20,
    marginTop: 80,
  },
  gameText: {
    fontSize: 36,
    color: 'firebrick',
    marginBottom: 200,
    marginTop: -420,
    fontFamily: 'ComicSansMS',
    textAlign: 'center',
  },
  highlightedText: {
    backgroundColor: 'darkorange', // Highlight color
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  button: {
    backgroundColor: 'firebrick',
    paddingVertical: 8,
    paddingHorizontal: 1,
    borderRadius: 10,
    marginBottom: 40,
    elevation: 3,
    alignItems: 'center',
    marginTop: -22,
  },
  gameTextButton: {
    fontSize: 30,
    color: 'darkorange',
    fontFamily: 'ComicSansMS',
    textAlign: 'center',
  },
});

export default DescribeSubjectScreen;
