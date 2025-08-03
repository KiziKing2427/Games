import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Animated,
  TouchableOpacity,
  Alert,
  Vibration,
  Platform,
  Easing
} from "react-native";
import { useNavigation } from '@react-navigation/native';
import LottieView from 'lottie-react-native';
import { Audio } from 'expo-av';
import Icon from 'react-native-vector-icons/FontAwesome';

const CELL_WIDTH = 60;
const CELL_HEIGHT = 60;

// Sound and haptics setup
const playSound = async (soundFile) => {
  const { sound } = await Audio.Sound.createAsync(soundFile);
  await sound.playAsync();
};

const triggerHaptic = () => {
  if (Platform.OS === 'android' || Platform.OS === 'ios') {
    Vibration.vibrate(100);
  }
};

// Helper function to generate a random number between min and max values
const getRandomNumber = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Function to generate a random equation
const generateEquation = (num1) => {
  const num2 = getRandomNumber(1, 10);
  const operators = ["+", "-", "×", "÷"];
  const operator = operators[getRandomNumber(0, operators.length - 1)];

  let result;
  switch (operator) {
    case "+":
      result = num1 + num2;
      break;
    case "-":
      result = num1 - num2;
      break;
    case "×":
      result = num1 * num2;
      break;
    case "÷":
      result = num1 / num2;
      if (!Number.isInteger(result)) {
        return generateEquation(num1);
      }
      break;
  }

  return { num1, num2, operator, result };
};

// Function to check if the equations are correct
const areEquationsCorrect = (grid, horizontalEq, verticalEq, verticalEq2, horizontalEq2) => {
  // Check first horizontal equation
  const row1Left = parseInt(grid[0][0].values[0], 10);
  const row1Operator = grid[0][1].values[0];
  const row1Shared = parseInt(grid[0][2].values[0], 10);
  const row1Right = parseInt(grid[0][4].values[0], 10);

  let isRow1Correct = false;
  if (!isNaN(row1Left) && !isNaN(row1Shared) && !isNaN(row1Right)) {
    if (row1Operator === "+") isRow1Correct = row1Left + row1Shared === row1Right;
    if (row1Operator === "-") isRow1Correct = row1Left - row1Shared === row1Right;
    if (row1Operator === "×") isRow1Correct = row1Left * row1Shared === row1Right;
    if (row1Operator === "÷") isRow1Correct = row1Left / row1Shared === row1Right;
  }

  // Check second horizontal equation
  const row2Left = parseInt(grid[2][0].values[0], 10);
  const row2Operator = grid[2][1].values[0];
  const row2Shared = parseInt(grid[2][2].values[0], 10);
  const row2Right = parseInt(grid[2][4].values[0], 10);

  let isRow2Correct = false;
  if (!isNaN(row2Left) && !isNaN(row2Shared) && !isNaN(row2Right)) {
    if (row2Operator === "+") isRow2Correct = row2Left + row2Shared === row2Right;
    if (row2Operator === "-") isRow2Correct = row2Left - row2Shared === row2Right;
    if (row2Operator === "×") isRow2Correct = row2Left * row2Shared === row2Right;
    if (row2Operator === "÷") isRow2Correct = row2Left / row2Shared === row2Right;
  }

  // Check first vertical equation (column 0)
  const col1Top = parseInt(grid[2][0].values[0], 10);
  const col1Operator = grid[3][0].values[0];
  const col1Shared = parseInt(grid[4][0].values[0], 10);
  const col1Bottom = parseInt(grid[6][0].values[0], 10);

  let isCol1Correct = false;
  if (!isNaN(col1Top) && !isNaN(col1Shared) && !isNaN(col1Bottom)) {
    if (col1Operator === "+") isCol1Correct = col1Top + col1Shared === col1Bottom;
    if (col1Operator === "-") isCol1Correct = col1Top - col1Shared === col1Bottom;
    if (col1Operator === "×") isCol1Correct = col1Top * col1Shared === col1Bottom;
    if (col1Operator === "÷") isCol1Correct = col1Top / col1Shared === col1Bottom;
  }

  // Check second vertical equation (column 2)
  const col2Top = parseInt(grid[0][2].values[0], 10);
  const col2Operator = grid[1][2].values[0];
  const col2Shared = parseInt(grid[2][2].values[0], 10);
  const col2Bottom = parseInt(grid[4][2].values[0], 10);

  let isCol2Correct = false;
  if (!isNaN(col2Top) && !isNaN(col2Shared) && !isNaN(col2Bottom)) {
    if (col2Operator === "+") isCol2Correct = col2Top + col2Shared === col2Bottom;
    if (col2Operator === "-") isCol2Correct = col2Top - col2Shared === col2Bottom;
    if (col2Operator === "×") isCol2Correct = col2Top * col2Shared === col2Bottom;
    if (col2Operator === "÷") isCol2Correct = col2Top / col2Shared === col2Bottom;
  }

  return { 
    isRow1Correct, 
    isRow2Correct,
    isCol1Correct,
    isCol2Correct,
    allCorrect: isRow1Correct && isRow2Correct && isCol1Correct && isCol2Correct
  };
};

// Function to generate the grid and draggable values
const generateRandomGrid = () => {
  let grid, draggableValues, horizontalEq, verticalEq, verticalEq2, horizontalEq2;

  do {
    // Create a 7x5 grid
    grid = Array(7)
      .fill(null)
      .map(() => Array(5).fill({ values: [], disabled: false, highlight: false }));

    // Generate equations
    const horizontalSharedValue = getRandomNumber(1, 10);
    horizontalEq = generateEquation(horizontalSharedValue);
    
    const verticalSharedValue = getRandomNumber(1, 10);
    verticalEq = generateEquation(verticalSharedValue);
    
    const verticalSharedValue2 = getRandomNumber(1, 10);
    verticalEq2 = generateEquation(verticalSharedValue2);

    // Generate second horizontal equation (must share the same value at [2][2] as first vertical equation)
    horizontalEq2 = generateEquation(verticalSharedValue);

    // Set up first horizontal equation (row 0)
    grid[0][0] = { values: [], disabled: false };
    grid[0][1] = { values: [horizontalEq.operator], disabled: true };
    grid[0][2] = { values: [], disabled: false };
    grid[0][3] = { values: ["="], disabled: true };
    grid[0][4] = { values: [horizontalEq.result.toString()], disabled: true };

    // Set up second horizontal equation (row 2)
    grid[2][0] = { values: [], disabled: false };
    grid[2][1] = { values: [horizontalEq2.operator], disabled: true };
    grid[2][2] = { values: [], disabled: false };
    grid[2][3] = { values: ["="], disabled: true };
    grid[2][4] = { values: [horizontalEq2.result.toString()], disabled: true };

    // Set up first vertical equation (column 0)
    grid[2][0] = { values: [], disabled: false }; // Shared with horizontal equation
    grid[3][0] = { values: [verticalEq.operator], disabled: true };
    grid[4][0] = { values: [], disabled: false };
    grid[5][0] = { values: ["="], disabled: true };
    grid[6][0] = { values: [verticalEq.result.toString()], disabled: true };

    // Set up second vertical equation (column 2)
    grid[0][2] = { values: [], disabled: false };
    grid[1][2] = { values: [verticalEq2.operator], disabled: true };
    grid[2][2] = { values: [], disabled: false }; // Shared with horizontal equation
    grid[3][2] = { values: ["="], disabled: true };
    grid[4][2] = { values: [verticalEq2.result.toString()], disabled: true };

    // Disable unused cells
    const unusedCells = [
      [1,0], [1,1], [1,3], [1,4],
      [3,1], [3,3], [3,4],
      [4,1], [4,3], [4,4],
      [5,1], [5,2], [5,3], [5,4],
      [6,1], [6,2], [6,3], [6,4]
    ];
    
    unusedCells.forEach(([row, col]) => {
      grid[row][col] = { 
        values: [], 
        disabled: true, 
        highlight: false,
        unused: true
      };
    });

    // Collect all unique draggable values
    const uniqueDraggableValues = new Set([
      horizontalEq.num1,
      horizontalEq.num2,
      verticalEq.num1,
      verticalEq.num2,
      verticalEq2.num1,
      verticalEq2.num2,
      horizontalEq2.num1,
      horizontalEq2.num2
    ]);

    draggableValues = Array.from(uniqueDraggableValues).sort(() => Math.random() - 0.5)
    .slice(0, 6); // <-- This ensures at most 6 values

    // Test the equations
    const tempGrid = JSON.parse(JSON.stringify(grid));
    tempGrid[0][0].values = [horizontalEq.num1.toString()];
    tempGrid[0][2].values = [horizontalEq.num2.toString()];
    tempGrid[2][0].values = [horizontalEq2.num1.toString()];
    tempGrid[2][2].values = [horizontalEq2.num2.toString()];
    tempGrid[2][0].values = [verticalEq.num1.toString()];
    tempGrid[4][0].values = [verticalEq.num2.toString()];
    tempGrid[0][2].values = [verticalEq2.num1.toString()];
    tempGrid[2][2].values = [verticalEq2.num2.toString()];

    const { allCorrect } = areEquationsCorrect(tempGrid, horizontalEq, verticalEq, verticalEq2, horizontalEq2);
    
    if (allCorrect) break;
  } while (true);

  // Clear input cells
  grid[0][0].values = [];
  grid[0][2].values = [];
  grid[2][0].values = [];
  grid[2][2].values = [];
  grid[4][0].values = [];

  return {
    grid,
    draggableValues,
    horizontalEq,
    verticalEq,
    verticalEq2,
    horizontalEq2,
    solutionEquation: {
      horizontal: `${horizontalEq.num1} ${horizontalEq.operator} ${horizontalEq.num2} = ${horizontalEq.result}`,
      horizontal2: `${horizontalEq2.num1} ${horizontalEq2.operator} ${horizontalEq2.num2} = ${horizontalEq2.result}`,
      vertical1: `${verticalEq.num1} ${verticalEq.operator} ${verticalEq.num2} = ${verticalEq.result}`,
      vertical2: `${verticalEq2.num1} ${verticalEq2.operator} ${verticalEq2.num2} = ${verticalEq2.result}`
    }
  };
};

// Draggable value component
const DraggableValue = ({ value, onDragEnd, isActive, index }) => {
  const pan = useRef(new Animated.ValueXY()).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (e, gesture) => {
        pan.flattenOffset();
        onDragEnd({ 
          x: e.nativeEvent.pageX, 
          y: e.nativeEvent.pageY, 
          value 
        });
        Animated.spring(pan, { 
          toValue: { x: 0, y: 0 }, 
          useNativeDriver: false 
        }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(pan, { 
          toValue: { x: 0, y: 0 }, 
          useNativeDriver: false 
        }).start();
      }
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[styles.draggableValue, pan.getLayout(), { opacity: isActive ? 1 : 0.5 }]}
    >
      <Text style={styles.draggableText}>{value}</Text>
    </Animated.View>
  );
};

// Main component
const MathsScrabble = forwardRef(({ 
  onWrongMove, 
  timer, 
  isGameOver, 
  setIsGameOver,
  navigation,
  onScoreUpdate,
  addTime
}, ref) => {
  const { grid: initialGrid, draggableValues: initialDraggables, horizontalEq, horizontalEq2, verticalEq, verticalEq2, solutionEquation } = generateRandomGrid();
  const [grid, setGrid] = useState(initialGrid);
  const [draggableValues, setDraggableValues] = useState(initialDraggables);
  const [currentMessage, setCurrentMessage] = useState("");
  const gridRef = useRef(null);
  const [equationSolution, setEquationSolution] = useState(solutionEquation);
  const [showCelebration, setShowCelebration] = useState(false);
  const mascotRef = useRef(null);
  const celebrationRef = useRef(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [mascotPosition] = useState(new Animated.Value(0));
  const [isMascotMoving, setIsMascotMoving] = useState(false);
  const mascotOpacity = useRef(new Animated.Value(1)).current;
  const [timeCount, setTimeCount] = useState(0);
  const lottieRef = useRef();

  const moveMascot = () => {
    setIsMascotMoving(true);
    mascotPosition.setValue(0);
    mascotOpacity.setValue(1);

    Animated.timing(mascotPosition, {
      toValue: 1,
      duration: 1500,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(() => {
      Animated.timing(mascotOpacity, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start(() => {
        mascotPosition.setValue(0);
        Animated.timing(mascotOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start(() => {
          setIsMascotMoving(false);
        });
      });
    });
  };

 const handleAddTime = () => {
    if (timeCount > 0 && addTime) {
      const secondsToAdd = timeCount * 30;
      lottieRef.current?.play(0, 60);
      addTime(secondsToAdd);
      setCurrentMessage(`+${secondsToAdd} seconds added!`);
      setTimeout(() => setCurrentMessage(""), 1000);
      setTimeCount(0);
    }
  };

  const handleSuccess = () => {
    onScoreUpdate(10);
    setTimeCount(prev => prev + 1);
    setShowCelebration(true);
    playSound(require('./assets/correctS.mp3'));
    celebrationRef.current?.reset();
    celebrationRef.current?.play();
    mascotRef.current?.reset();
    mascotRef.current?.play();
    triggerHaptic();
    moveMascot();

    setTimeout(() => {
      setShowSuccessMessage(true);
    }, 1000);
    setTimeout(() => {
      setShowCelebration(false);
      setShowSuccessMessage(false);
      resetGame();
    }, 3000);
  };

  const handleFailure = () => {
    onScoreUpdate(-5);
    playSound(require('./assets/incorrect.mp3'));
    triggerHaptic();
  };

  const resetGame = () => {
    setGrid([]);
    setDraggableValues([]);
    setTimeout(() => {
      const newGame = generateRandomGrid();
      setGrid(newGame.grid);
      setDraggableValues(newGame.draggableValues);
      setEquationSolution(newGame.solutionEquation);
      setCurrentMessage("");
    }, 10);
  };

  const handleDragEnd = ({ x, y, value }) => {
    if (!gridRef.current || isGameOver) return;

    gridRef.current.measure((fx, fy, width, height, px, py) => {
      const relativeX = x - px;
      const relativeY = y - py;

      if (relativeX < 0 || relativeY < 0 || relativeX > width || relativeY > height) {
        return;
      }

      const cellWidth = CELL_WIDTH;
      const cellHeight = CELL_HEIGHT;
      const gridX = Math.floor(relativeX / cellWidth);
      const gridY = Math.floor(relativeY / cellHeight);

      if (gridX < 0 || gridX >= 5 || gridY < 0 || gridY >= 7) {
        return;
      }

      if (grid[gridY][gridX].disabled) {
        return;
      }

      const cellContent = grid[gridY][gridX].values;
      const isActuallyEmpty = cellContent.length === 0 || (cellContent.length === 1 && cellContent[0].trim() === "");
      
      if (!isActuallyEmpty) {
        return;
      }

      const newGrid = grid.map((row) => row.map((cell) => ({ ...cell, highlight: false })));
      newGrid[gridY][gridX].values.push(value.toString());

      const isHorizontal1Filled = newGrid[0][0].values.length > 0 && newGrid[0][2].values.length > 0;
      const isHorizontal2Filled = newGrid[2][0].values.length > 0 && newGrid[2][2].values.length > 0;
      const isVerticalFilled = newGrid[2][0].values.length > 0 && newGrid[4][0].values.length > 0;
      const isVertical2Filled = newGrid[0][2].values.length > 0 && newGrid[2][2].values.length > 0;

      const { isRow1Correct, isRow2Correct, isCol1Correct, isCol2Correct, allCorrect } = 
        areEquationsCorrect(newGrid, horizontalEq, verticalEq, verticalEq2, horizontalEq2);

      if (isHorizontal1Filled) {
        for (let colIndex = 0; colIndex < 5; colIndex++) {
          newGrid[0][colIndex].highlight = isRow1Correct ? "green" : "red";
        }
      }
      if (isHorizontal2Filled) {
        for (let colIndex = 0; colIndex < 5; colIndex++) {
          newGrid[2][colIndex].highlight = isRow2Correct ? "green" : "red";
        }
      }
      if (isVerticalFilled) {
        for (let rowIndex = 2; rowIndex < 7; rowIndex++) {
          newGrid[rowIndex][0].highlight = isCol1Correct ? "green" : "red";
        }
      }
      if (isVertical2Filled) {
        for (let rowIndex = 0; rowIndex < 5; rowIndex++) {
          newGrid[rowIndex][2].highlight = isCol2Correct ? "green" : "red";
        }
      }

      setGrid(newGrid);

      if (isHorizontal1Filled && !isRow1Correct) {
        setCurrentMessage(`The Correct Equation is: ${equationSolution.horizontal}`);
        handleFailure();
        setTimeout(() => resetGame(), 5000);
        return;
      }

      if (isHorizontal2Filled && !isRow2Correct) {
        setCurrentMessage(`The Correct Equation is: ${equationSolution.horizontal2}`);
        handleFailure();
        setTimeout(() => resetGame(), 5000);
        return;
      }

      if (isVerticalFilled && !isCol1Correct) {
        setCurrentMessage(`The Correct Equation is: ${equationSolution.vertical1}`);
        handleFailure();
        setTimeout(() => resetGame(), 5000);
        return;
      }

      if (isVertical2Filled && !isCol2Correct) {
        setCurrentMessage(`The Correct Equation is: ${equationSolution.vertical2}`);
        handleFailure();
        setTimeout(() => resetGame(), 5000);
        return;
      }

      if (isHorizontal1Filled && isHorizontal2Filled && isVerticalFilled && isVertical2Filled && allCorrect) {
        handleSuccess();
      }
    });
  };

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
          onPress: () => navigation.navigate('Home'),
        },
      ],
      { cancelable: false }
    );
  };

  return (
    <View style={styles.container}>
      {/* Time container */}
      <View style={styles.timeContainer}>
        <TouchableOpacity 
          onPress={handleAddTime}
          disabled={timeCount === 0}
          activeOpacity={0.7}
        >
          <LottieView
            ref={lottieRef}
            source={require('./assets/img/clock.json')}
            autoPlay={false}
            loop={false}
            style={[
              styles.lottieClock,
              {
                width: 80,
                height: 80,
                top: 40,
                left: 5,
                opacity: timeCount > 0 ? 1 : 0.5,
                borderRadius: 50,
              }
            ]}
          />
          <View style={[
            styles.timeCountBadge,
            { backgroundColor: timeCount > 0 ? '#4CAF50' : 'gray' }
          ]}>
            <Text style={styles.timeCountText}>{timeCount}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Background Lottie */}
      <LottieView
        source={require('./assets/img/cloud.json')}
        autoPlay
        loop
        style={styles.cloud}
      />

      {/* Mascot animation with horizontal movement */}
      <Animated.View
        style={{
          position: 'absolute',
          top: 20,
          left: -105,
          width: 150,
          height: 150,
          transform: [
            {
              translateX: mascotPosition.interpolate({
                inputRange: [0, 1],
                outputRange: [5, 250],
              }),
            },
          ],
          opacity: mascotOpacity,
        }}
      >
        <LottieView
          ref={mascotRef}
          source={require('./assets/img/birdy_skyblue.json')}
          loop={isMascotMoving}
          style={{ width: '100%', height: '100%' }}
        />
      </Animated.View>

      {/* Celebration animation */}
      {showCelebration && (
        <LottieView
          ref={celebrationRef}
          source={require('./assets/img/celebrate.json')}
          autoPlay
          loop={false}
          style={styles.celebration}
        />
      )}

      <View ref={gridRef} style={styles.grid}>
        {grid.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {row.map((cell, colIndex) => (
              <View
                key={`cell-${rowIndex}-${colIndex}`}
                style={[
                  styles.cell,
                  cell.disabled && styles.disabledCell,
                  cell.unused && styles.unusedCell,  
                  cell.highlight === "green" && styles.correctCell,
                  cell.highlight === "red" && styles.incorrectCell,
                ]}
              >
                {cell.values.map((value, index) => (
                  <Text key={`value-${index}`} style={styles.text}>
                    {value}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.draggableContainer}>
        {draggableValues.map((value, index) => (
          <DraggableValue
            key={`draggable-${value}-${index}`}
            value={value}
            onDragEnd={handleDragEnd}
            isActive={draggableValues.includes(value)}
            index={index}
          />
        ))}
      </View>

      {showSuccessMessage && (
        <Text style={styles.message}>All equations are correct!</Text>
      )}

      {!showSuccessMessage && currentMessage ? (
        <Text style={styles.message}>{currentMessage}</Text>
      ) : null}

      <TouchableOpacity 
        style={styles.exitButton} 
        onPress={confirmExit}
      >
        <Text style={styles.exitButtonText}>Exit</Text>
      </TouchableOpacity>
    </View>
  );
});

// Style definitions
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    backgroundColor: "darkseagreen", 
  },
  grid: { 
    flexDirection: "column", 
    justifyContent: "center", 
    alignItems: "center", 
    width: 5 * CELL_WIDTH,
    height: 7 * CELL_HEIGHT,
    borderRadius: 10,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  row: { 
    flexDirection: "row", 
    justifyContent: "center", 
    alignItems: "center" 
  },
  cell: {
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    backgroundColor: "darkseagreen",
    borderColor: "azure",
    borderRadius: 5,
  },
  disabledCell: { 
    backgroundColor: 'rgba(56, 83, 9, 0.8)', 
    borderWidth: 2,
    borderColor: "azure",
  },
  correctCell: {
    backgroundColor: "rgba(0, 255, 0, 0.3)",
    borderColor: "green",
    borderWidth: 3,
  },
  incorrectCell: {
    backgroundColor: "rgba(255, 0, 0, 0.3)",
    borderColor: "red",
    borderWidth: 3,
  },
  unusedCell: { 
    backgroundColor: "transparent",
    borderColor: "transparent",
    borderWidth: 5,
  },
  text: { 
    color: "white",
    fontSize: 45,
    fontFamily: 'ComicNeue-Bold',
  },
  draggableContainer: { 
    flexDirection: "row", 
    justifyContent: "center", 
    marginTop: 20 
  },
  draggableValue: { 
    width: 55,
    height: 55,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "maroon",
    borderRadius: 5,
    margin: 2,
    borderWidth: 2,
    borderColor: "azure",
  },
  draggableText: { 
    color: "#fff",
    fontSize: 45,
    fontFamily: 'ComicNeue-Bold',
  },
  message: {
    color: 'green',
    fontSize: 24,
    fontWeight: 'bold',
    padding: 15,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 10,
    position: 'absolute',
    top: 100,
    textAlign: 'center',
    width: '80%',
  },
  exitButton: {
    position: 'absolute',
    bottom: 60,
    right: 20,
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 10,
    zIndex: 100,
  },
  exitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 25,
  },
  cloud: {
    width: 850,
    height: 850,
    position: 'absolute',
    top: -300,
    left: 1,
  },
  celebration: {
    width: 400,
    height: 400,
    position: 'absolute',
    top: 200,
    left: -80,
  },
  timeContainer: {
    position: 'absolute',
    top: 650,
    left: 20,
    zIndex: 100,
  },
  timeCountBadge: {
    position: 'absolute',
    top: 80,
    right: -50,
    height: 20,
    width: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeCountText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 17,
    top: -3,
  },
  lottieClock: {
    position: 'absolute',
  }
});

export default MathsScrabble;