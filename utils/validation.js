// utils/validation.js

const validPatterns = [
  // Patterns for "the ball is on the table" and its variations
  /^the\s+ball\s+(is\s+)?(on|atop|upon)\s+the\s+table$/i,
  /^a\s+ball\s+(is\s+)?(on|atop|upon)\s+the\s+table$/i,
  /^the\s+table\s+has\s+a\s+ball$/i,
  /^there\s+(is|are)\s+a\s+ball\s+(on|atop|upon)\s+the\s+table$/i,
  /^on\s+the\s+table\s+(is|are)\s+a\s+ball$/i,
  /^the\s+ball\s+(rests|lies|sits)\s+(on|atop|upon)\s+the\s+table$/i,
  /^the\s+table\s+(supports|features|holds)\s+a\s+ball$/i,
  /^a\s+ball\s+(is\s+)?placed\s+(on|atop|upon)\s+the\s+table$/i,
  /^the\s+ball\s+(can\s+be\s+found|sits)\s+(on|atop|upon)\s+the\s+table$/i,
  /^one\s+ball\s+(is\s+)?(on|atop|upon)\s+the\s+table$/i,

  // Patterns for "the cat is under the chair" and its variations
  /^the\s+chair\s+(has|contains|holds|supports)\s+(a|the)\s+cat\s+(under|beneath|below)\s+it$/i,
  /^a\s+chair\s+(has|contains|holds|supports)\s+(a|the)\s+cat\s+(under|beneath|below)\s+it$/i,
  /^(under|beneath|below)\s+the\s+chair,\s*(there\s+)?(is|are)\s+(a|the)\s+cat$/i,
  /^(under|beneath|below)\s+the\s+chair,\s+(a|the)\s+cat\s+resides$/i,
  /^(a|the)\s+cat\s+(is\s+)?(under|beneath|below)\s+(the|a)\s+chair$/i,
  /^there\s+(is|are)\s+(a|the)\s+cat\s+(under|beneath|below)\s+(the|a)\s+chair$/i,

   // Patterns for "the dog is near the door" and its variations
  /^the\s+dog\s+(is\s+)?(near|by|close\s+to)\s+the\s+door$/i,
  /^a\s+dog\s+(is\s+)?(near|by|close\s+to)\s+the\s+door$/i,
  /^(near|by|close\s+to)\s+the\s+door,\s*(there\s+)?(is|are)\s+(a|the)\s+dog$/i,
  /^(near|by|close\s+to)\s+the\s+door,\s+(a|the)\s+dog\s+stands$/i,
  /^(a|the)\s+dog\s+(is\s+)?(near|by|close\s+to)\s+(the|a)\s+door$/i,
  /^there\s+(is|are)\s+(a|the)\s+dog\s+(near|by|close\s+to)\s+(the|a)\s+door$/i,
  /^the\s+dog\s+(is\s+)?(near|by|close\s+to)\s+the\s+door$/i,
  /^a\s+dog\s+(is\s+)?(near|by|close\s+to)\s+the\s+door$/i,
  /^(near|by|close\s+to)\s+the\s+door,\s*(there\s+)?(is|are)\s+(a|the)\s+dog$/i,
  /^(near|by|close\s+to)\s+the\s+door,\s+(a|the)\s+dog\s+stands$/i,
 /^(a|the)\s+dog\s+(is\s+)?(near|by|close\s+to)\s+(the|a)\s+door$/i,
 /^there\s+(is|are)\s+(a|the)\s+dog\s+(near|by|close\s+to)\s+(the|a)\s+door$/i,
  // Add more variations as necessary
];

export const validateDescription = (description) => {
  const normalizedDescription = description.toLowerCase().trim();

  // Check if the input matches any of the valid patterns
  return validPatterns.some((pattern) => pattern.test(normalizedDescription));
};
