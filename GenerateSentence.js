import beginnerSentenceImageMap from './beginnerSentenceImageMap';
import intermediateSentenceImageMap from './intermediateSentenceImageMap';

export const GenerateSentence = (level) => {
  let sentenceMap;

  // Determine which sentence map to use based on the level
  if (['levelOne', 'levelTwo', 'levelThree', 'levelFour', 'levelFive', 'levelSix','levelSeven', 'levelEight'].includes(level)) {
    sentenceMap = beginnerSentenceImageMap;
  } else if (['levelNine', 'levelTen'].includes(level)) {
    sentenceMap = intermediateSentenceImageMap;
  } else {
    throw new Error(`Level ${level} is not recognized.`);
  }

  const levelSentences = Object.keys(sentenceMap[level]);

  if (levelSentences.length === 0) {
    throw new Error(`No sentences available for level: ${level}`);
  }

  const randomIndex = Math.floor(Math.random() * levelSentences.length);
  const sentenceKey = levelSentences[randomIndex];
  const variations = Object.entries(sentenceMap[level])
    .filter(([key]) => sentenceMap[level][key] === sentenceMap[level][sentenceKey])
    .map(([key]) => key.split(' '));

  if (!variations || variations.length === 0) {
    throw new Error(`Failed to generate sentence variations for level: ${level}`);
  }

  return variations;
};
