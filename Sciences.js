import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, PanResponder, Animated } from "react-native";
import { useNavigation } from '@react-navigation/native';

// Helper function to generate a random number between min and max values
const getRandomNumber = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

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
      // Ensure the division results in an integer
      result = num1 / num2;
      if (!Number.isInteger(result)) {
        // If not, generate a new equation
        return generateEquation(num1);
      }
      break;
  }

  return { num1, num2, operator, result };
};

// Function to check if the equations are correct
const areEquationsCorrect = (grid, verticalEq, verticalEq2, horizontalEq, horizontalEq2) => {
  // Check vertical equation in the first column (column index 0)
  const colTop = parseInt(grid[2][0].values[0], 10);
  const colOperator = grid[3][0].values[0];
  const colShared = parseInt(grid[4][0].values[0], 10);
  const colBottom = parseInt(grid[6][0].values[0], 10);

  let isColCorrect = false;
  if (!isNaN(colTop) && !isNaN(colShared) && !isNaN(colBottom)) {
    if (colOperator === "+") isColCorrect = colTop + colShared === colBottom;
    if (colOperator === "-") isColCorrect = colTop - colShared === colBottom;
    if (colOperator === "×") isColCorrect = colTop * colShared === colBottom;
    if (colOperator === "÷") isColCorrect = colTop / colShared === colBottom;
  }

  // Check vertical equation in the new column (column index 2)
  const colTop2 = parseInt(grid[0][2].values[0], 10);
  const colOperator2 = grid[1][2].values[0];
  const colShared2 = parseInt(grid[2][2].values[0], 10);
  const colBottom2 = parseInt(grid[4][2].values[0], 10);

  let isColCorrect2 = false;
  if (!isNaN(colTop2) && !isNaN(colShared2) && !isNaN(colBottom2)) {
    if (colOperator2 === "+") isColCorrect2 = colTop2 + colShared2 === colBottom2;
    if (colOperator2 === "-") isColCorrect2 = colTop2 - colShared2 === colBottom2;
    if (colOperator2 === "×") isColCorrect2 = colTop2 * colShared2 === colBottom2;
    if (colOperator2 === "÷") isColCorrect2 = colTop2 / colShared2 === colBottom2;
  }

  // Check horizontal equation (row index 2)
  const rowLeft = parseInt(grid[2][0].values[0], 10);
  const rowOperator = grid[2][1].values[0];
  const rowShared = parseInt(grid[2][2].values[0], 10);
  const rowRight = parseInt(grid[2][4].values[0], 10);

  let isRowCorrect = false;
  if (!isNaN(rowLeft) && !isNaN(rowShared) && !isNaN(rowRight)) {
    if (rowOperator === "+") isRowCorrect = rowLeft + rowShared === rowRight;
    if (rowOperator === "-") isRowCorrect = rowLeft - rowShared === rowRight;
    if (rowOperator === "×") isRowCorrect = rowLeft * rowShared === rowRight;
    if (rowOperator === "÷") isRowCorrect = rowLeft / rowShared === rowRight;
  }

  // Check new horizontal equation (row index 0)
  const rowLeft2 = parseInt(grid[0][0].values[0], 10);
  const rowOperator2 = grid[0][1].values[0];
  const rowShared2 = parseInt(grid[0][2].values[0], 10);
  const rowRight2 = parseInt(grid[0][4].values[0], 10);

  let isRowCorrect2 = false;
  if (!isNaN(rowLeft2) && !isNaN(rowShared2) && !isNaN(rowRight2)) {
    if (rowOperator2 === "+") isRowCorrect2 = rowLeft2 + rowShared2 === rowRight2;
    if (rowOperator2 === "-") isRowCorrect2 = rowLeft2 - rowShared2 === rowRight2;
    if (rowOperator2 === "×") isRowCorrect2 = rowLeft2 * rowShared2 === rowRight2;
    if (rowOperator2 === "÷") isRowCorrect2 = rowLeft2 / rowShared2 === rowRight2;
  }

  return { isColCorrect, isColCorrect2, isRowCorrect, isRowCorrect2 };
};

// Function to generate the crossword grid and draggable values
const generateRandomGrid = () => {
  let grid, draggableValues, verticalEq, verticalEq2, horizontalEq, horizontalEq2;

  // Keep generating until we find a valid set of draggable values
  do {
    // Create a 7x5 grid (7 rows and 5 columns)
    grid = Array(7)
      .fill(null)
      .map(() => Array(5).fill({ values: [], disabled: false, highlight: false }));

    // Generate vertical equation for the first column (column index 0)
    const verticalSharedValue = getRandomNumber(1, 10);
    verticalEq = generateEquation(verticalSharedValue);

    // Set up the vertical equation in the first column (starting from row 2)
    grid[2][0] = { values: [], disabled: false }; // Shared cell for vertical and horizontal equations
    grid[3][0] = { values: [verticalEq.operator], disabled: true };
    grid[4][0] = { values: [], disabled: false }; // Empty for user input
    grid[5][0] = { values: ["="], disabled: true };
    grid[6][0] = { values: [verticalEq.result.toString()], disabled: true };

    // Generate vertical equation for the new column (column index 2)
    const verticalSharedValue2 = getRandomNumber(1, 10);
    verticalEq2 = generateEquation(verticalSharedValue2);

    // Set up the vertical equation in the new column (column index 2)
    grid[0][2] = { values: [], disabled: false }; // Shared cell for vertical and horizontal equations
    grid[1][2] = { values: [verticalEq2.operator], disabled: true }; // Operation
    grid[2][2] = { values: [], disabled: false }; // Empty shared cell
    grid[3][2] = { values: ["="], disabled: true }; // Equal sign
    grid[4][2] = { values: [verticalEq2.result.toString()], disabled: true }; // Result

    // Generate horizontal equation (row index 2)
    const horizontalSharedValue = verticalSharedValue; // Share the same value as the vertical equation
    horizontalEq = generateEquation(horizontalSharedValue);

    // Set up the horizontal equation in the third row (row index 2)
    grid[2][0] = { values: [], disabled: false }; // Shared cell for vertical and horizontal equations
    grid[2][1] = { values: [horizontalEq.operator], disabled: true };
    grid[2][2] = { values: [], disabled: false }; // Empty for user input
    grid[2][3] = { values: ["="], disabled: true };
    grid[2][4] = { values: [horizontalEq.result.toString()], disabled: true };

    // Generate new horizontal equation (row index 0)
    const horizontalSharedValue2 = getRandomNumber(1, 10);
    horizontalEq2 = generateEquation(horizontalSharedValue2);

    // Set up the new horizontal equation in the first row (row index 0)
    grid[0][0] = { values: [], disabled: false }; // Empty for user input
    grid[0][1] = { values: [horizontalEq2.operator], disabled: true };
    grid[0][2] = { values: [], disabled: false }; // Shared cell for vertical and horizontal equations
    grid[0][3] = { values: ["="], disabled: true };
    grid[0][4] = { values: [horizontalEq2.result.toString()], disabled: true };

    // Mark unused cells as disabled
    const unusedCells = [
      [1, 0],
      [1, 1],
      [1, 3],
      [1, 4],
      [3, 1],
      [3, 3],
      [3, 4],
      [4, 1],
      [4, 3],
      [4, 4],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [6, 1],
      [6, 2],
      [6, 3],
      [6, 4],
    ];
    unusedCells.forEach(([row, col]) => {
      grid[row][col] = { values: [], disabled: true, highlight: false };
    });

    // Generate draggable values that satisfy all equations simultaneously
    const uniqueDraggableValues = new Set([
      verticalEq.num1, // For grid[2][0] (shared with horizontal equation)
      verticalEq.num2, // For grid[4][0]
      verticalEq2.num1, // For grid[0][2] (shared with horizontal equation 2)
      verticalEq2.num2, // For grid[2][2] (shared with horizontal equation)
      horizontalEq.num1, // For grid[2][0] (shared with vertical equation)
      horizontalEq.num2, // For grid[2][2] (shared with vertical equation)
      horizontalEq2.num1, // For grid[0][0]
      horizontalEq2.num2, // For grid[0][2] (shared with vertical equation 2)
    ]);

    // Convert the Set back to an array
    draggableValues = Array.from(uniqueDraggableValues);

    // Shuffle the draggable values
    draggableValues = draggableValues.sort(() => Math.random() - 0.5);

    // Temporarily fill the grid with the correct values to check if the equations are correct
    const tempGrid = JSON.parse(JSON.stringify(grid));
    tempGrid[2][0].values = [verticalEq.num1.toString()];
    tempGrid[4][0].values = [verticalEq.num2.toString()];
    tempGrid[0][2].values = [verticalEq2.num1.toString()];
    tempGrid[2][2].values = [verticalEq2.num2.toString()];
    tempGrid[2][0].values = [horizontalEq.num1.toString()];
    tempGrid[2][2].values = [horizontalEq.num2.toString()];
    tempGrid[0][0].values = [horizontalEq2.num1.toString()];
    tempGrid[0][2].values = [horizontalEq2.num2.toString()];

    // Check if the equations are correct
    const { isColCorrect, isColCorrect2, isRowCorrect, isRowCorrect2 } = areEquationsCorrect(
      tempGrid,
      verticalEq,
      verticalEq2,
      horizontalEq,
      horizontalEq2
    );
    if (isColCorrect && isColCorrect2 && isRowCorrect && isRowCorrect2) {
      break; // Exit the loop if the equations are correct
    }
  } while (true); // Keep generating until we find a valid set

  return { grid, draggableValues, verticalEq, verticalEq2, horizontalEq, horizontalEq2 };
};

// Draggable value component to handle dragging values in the grid
const DraggableValue = ({ value, onDragEnd, isActive, index }) => {
  const pan = useRef(new Animated.ValueXY()).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (e, gesture) => {
        onDragEnd({ x: gesture.moveX, y: gesture.moveY, value });
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      },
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

// Main MathCrossword component
export default function MathsScrabble({ onComplete }) {
  const { grid: initialGrid, draggableValues: initialDraggables, verticalEq, verticalEq2, horizontalEq, horizontalEq2 } = generateRandomGrid();
  const [grid, setGrid] = useState(initialGrid);
  const [draggableValues, setDraggableValues] = useState(initialDraggables);
  const [currentMessage, setCurrentMessage] = useState("");
  const gridRef = useRef(null);
  const navigation = useNavigation(); 

  useEffect(() => {
    if (currentMessage) {
      const timer = setTimeout(() => {
        setCurrentMessage("");
        if (currentMessage === "All equations are correct!") {
          if (onComplete) {
            onComplete(); // Call the completion handler if provided
          } else {
            // Default behavior: generate a new puzzle
            const { grid: newGrid, draggableValues: newDraggables } = generateRandomGrid();
            setGrid(newGrid);
            setDraggableValues(newDraggables);
          }
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentMessage, onComplete]);

  const handleDragEnd = ({ x, y, value }) => {
    gridRef.current.measure((fx, fy, width, height, px, py) => {
      const cellSize = 50;
      const gridX = Math.floor((x - px) / cellSize);
      const gridY = Math.floor((y - py) / cellSize);
  
      if (gridX >= 0 && gridX < 5 && gridY >= 0 && gridY < 7 && !grid[gridY][gridX].disabled) {
        const newGrid = grid.map((row) => row.map((cell) => ({ ...cell, highlight: false })));
  
        // Append the new value to the array of values in the target cell
        newGrid[gridY][gridX].values.push(value.toString());
  
        // Check if all required cells for a row or column are filled
        const isVertical1Filled = newGrid[2][0].values.length > 0 && newGrid[4][0].values.length > 0;
        const isVertical2Filled = newGrid[0][2].values.length > 0 && newGrid[2][2].values.length > 0;
        const isHorizontalFilled = newGrid[2][0].values.length > 0 && newGrid[2][2].values.length > 0;
        const isHorizontal2Filled = newGrid[0][0].values.length > 0 && newGrid[0][2].values.length > 0;
  
        // Check if all equations are correct
        const { isColCorrect, isColCorrect2, isRowCorrect, isRowCorrect2 } = areEquationsCorrect(
          newGrid,
          verticalEq,
          verticalEq2,
          horizontalEq,
          horizontalEq2
        );
  
        // Highlight the entire row or column based on correctness
        if (isVertical1Filled) {
          // Highlight the entire first column (column index 0), excluding grid[0][0]
          for (let rowIndex = 1; rowIndex < 7; rowIndex++) { // Start from rowIndex 1 to skip grid[0][0]
            newGrid[rowIndex][0].highlight = isColCorrect ? "green" : "red";
          }
        }
        if (isVertical2Filled) {
          // Highlight the entire new column (column index 2)
          for (let rowIndex = 0; rowIndex < 7; rowIndex++) {
            newGrid[rowIndex][2].highlight = isColCorrect2 ? "green" : "red";
          }
        }
        if (isHorizontalFilled) {
          // Highlight the entire third row (row index 2)
          for (let colIndex = 0; colIndex < 5; colIndex++) {
            newGrid[2][colIndex].highlight = isRowCorrect ? "green" : "red";
          }
        }
        if (isHorizontal2Filled) {
          // Highlight the entire first row (row index 0)
          for (let colIndex = 0; colIndex < 5; colIndex++) {
            newGrid[0][colIndex].highlight = isRowCorrect2 ? "green" : "red";
          }
        }
  
        setGrid(newGrid); // Update the grid
  
        // Show messages for incorrect equations only if a complete row or column is filled
        if (isVertical1Filled && !isColCorrect) {
          setCurrentMessage(`Correct Equation ${verticalEq.num1} ${verticalEq.operator} ${verticalEq.num2} = ${verticalEq.result}`);
        } else if (isVertical2Filled && !isColCorrect2) {
          setCurrentMessage(`Correct Equation ${verticalEq2.num1} ${verticalEq2.operator} ${verticalEq2.num2} = ${verticalEq2.result}`);
        } else if (isHorizontalFilled && !isRowCorrect) {
          setCurrentMessage(`Correct Equation ${horizontalEq.num1} ${horizontalEq.operator} ${horizontalEq.num2} = ${horizontalEq.result}`);
        } else if (isHorizontal2Filled && !isRowCorrect2) {
          setCurrentMessage(`Correct Equation ${horizontalEq2.num1} ${horizontalEq2.operator} ${horizontalEq2.num2} = ${horizontalEq2.result}`);
        } else if (isColCorrect && isColCorrect2 && isRowCorrect && isRowCorrect2) {
  setCurrentMessage("All equations are correct!");
  setTimeout(() => {
    const { grid: newGrid, draggableValues: newDraggables } = generateRandomGrid();
    setGrid(newGrid);
    setDraggableValues(newDraggables);
    setCurrentMessage("");
  }, 1000); // Shorter delay before reset
}
      }
    });
  };
  // Function to check if a cell is unused
  const isUnusedCell = (rowIndex, colIndex) => {
    const unusedCells = [
      [1, 0],
      [1, 1],
      [1, 3],
      [1, 4],
      [3, 1],
      [3, 3],
      [3, 4],
      [4, 1],
      [4, 3],
      [4, 4],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [6, 1],
      [6, 2],
      [6, 3],
      [6, 4],
    ];
    return unusedCells.some(([row, col]) => row === rowIndex && col === colIndex);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>c</Text>
      <View ref={gridRef} style={styles.grid}>
        {grid.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, colIndex) => (
              <View
                key={colIndex}
                style={[
                  styles.cell,
                  cell.disabled && styles.disabledCell, // Disabled cells
                  cell.highlight === "green" && styles.correctCell, // Correct cells
                  cell.highlight === "red" && styles.incorrectCell, // Incorrect cells
                  isUnusedCell(rowIndex, colIndex) && styles.unusedCell, // Unused cells
                ]}
              >
                {cell.values.map((value, index) => (
                  <Text key={index} style={styles.text}>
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
            key={`${value}-${index}`}
            value={value}
            onDragEnd={handleDragEnd}
            isActive={draggableValues.includes(value)}
            index={index}
          />
        ))}
      </View>
      {currentMessage ? <Text style={styles.message}>{currentMessage}</Text> : null}
    </View>
  );
}

// Style definitions for various components
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "white" },
  title: { fontSize: 35, fontWeight: "bold", marginBottom: 20 },
  grid: { 
    flexDirection: "column", 
    justifyContent: "center", 
    alignItems: "center", 
    width: 250, // Adjusted width for 5 columns
    height: 350,
    borderRadius: 10, // Rounded corners for the grid
    padding: 10,
    shadowColor: "#000", // Subtle shadow for depth
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8, // For Android shadow
  },
  row: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  cell: {
    width: 50,
    height: 50,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    backgroundColor: "white", // White background for cells
    borderColor: "grey", // Light gray border
    borderRadius: 5, // Slightly rounded corners for cells
  },
  disabledCell: { backgroundColor: "#aaa" }, // Style for disabled cells
  correctCell: {
    backgroundColor: "green", // Light green for correct cells
    borderColor: "#f0f0f0", // Slightly darker green border
  },
  incorrectCell: {
    backgroundColor: "red", // Light red for incorrect cells
    borderColor: "#f0f0f0",// Slightly darker red border
  },
  unusedCell: { 
    backgroundColor: "white", // Background color for unused cells
    borderColor: "white", // Blue border for unused cells
    borderWidth: 2, // Thicker border for emphasis
  },
  text: { 
    color: "black", // Text color
    fontSize: 35, // Match the font size of grid cell text
    fontWeight: "bold", // Make the font bold
  },
  draggableContainer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  draggableValue: { 
    width: 45, // Match the width of grid cells
    height: 45, // Match the height of grid cells
    justifyContent: "center", // Center content vertically
    alignItems: "center", // Center content horizontally
    backgroundColor: "maroon", // Background color for draggable values
    borderRadius: 5, // Slightly rounded corners
    margin: 3, // Small margin between draggable values
  },
  draggableText: { 
    color: "#fff", // Text color
    fontSize: 35, // Match the font size of grid cell text
    fontWeight: "bold", // Make the font bold
  },
  message: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    padding: 15,
    backgroundColor: 'rgba(255,0,0,0.8)',
    
  },
});

