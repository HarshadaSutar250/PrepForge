const sqlExercises = [
  {
    slug: "department-headcount",
    title: "Department headcount",
    category: "Aggregation",
    difficulty: "Easy",
    prompt:
      "Given employees(id, name, department_id), return each department_id and its employee count, including only departments with at least two employees.",
    schema: "employees(id, name, department_id)",
    starter: "SELECT department_id, COUNT(*) AS employee_count\nFROM employees\nGROUP BY department_id\n-- Add a condition for grouped rows",
    solution:
      "SELECT department_id, COUNT(*) AS employee_count\nFROM employees\nGROUP BY department_id\nHAVING COUNT(*) >= 2;",
  },
  {
    slug: "customers-without-orders",
    title: "Customers without orders",
    category: "Joins",
    difficulty: "Easy",
    prompt:
      "Return the id and name of every customer who has never placed an order.",
    schema: "customers(id, name), orders(id, customer_id)",
    starter:
      "SELECT c.id, c.name\nFROM customers c\n-- Join or filter against orders",
    solution:
      "SELECT c.id, c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL;",
  },
  {
    slug: "latest-order-per-customer",
    title: "Latest order per customer",
    category: "Window functions",
    difficulty: "Intermediate",
    prompt:
      "Return each order and its customer, keeping only the most recent order for each customer. Use order_date to determine recency.",
    schema: "orders(id, customer_id, order_date, total)",
    starter:
      "SELECT id, customer_id, order_date, total\nFROM (\n  SELECT orders.*,\n         -- Rank orders within each customer\n  FROM orders\n) ranked\n-- Keep the latest order",
    solution:
      "SELECT id, customer_id, order_date, total\nFROM (\n  SELECT orders.*,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS row_num\n  FROM orders\n) ranked\nWHERE row_num = 1;",
  },
];

const codingChallenges = [
  {
    slug: "first-unique-character",
    title: "First unique character",
    category: "Strings",
    difficulty: "Easy",
    prompt:
      "Write a JavaScript function that returns the index of the first character that appears exactly once, or -1 if every character repeats.",
    starter: "function firstUniqueCharacter(value) {\n  // Your implementation\n}",
    functionName: "firstUniqueCharacter",
    testCases: [
      { args: ["leetcode"], expected: 0 },
      { args: ["loveleetcode"], expected: 2 },
      { args: ["aabb"], expected: -1 },
      { args: ["swiss"], expected: 1 },
    ],
    solution:
      "function firstUniqueCharacter(value) {\n  const counts = new Map();\n  for (const character of value) {\n    counts.set(character, (counts.get(character) || 0) + 1);\n  }\n  for (let index = 0; index < value.length; index += 1) {\n    if (counts.get(value[index]) === 1) return index;\n  }\n  return -1;\n}",
  },
  {
    slug: "merge-sorted-arrays",
    title: "Merge two sorted arrays",
    category: "Arrays",
    difficulty: "Easy",
    prompt:
      "Write a JavaScript function that merges two ascending number arrays into one ascending array without calling Array.prototype.sort.",
    starter: "function mergeSortedArrays(left, right) {\n  // Your implementation\n}",
    functionName: "mergeSortedArrays",
    testCases: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[], [1, 2]], expected: [1, 2] },
      { args: [[1, 2, 2], [2, 3]], expected: [1, 2, 2, 2, 3] },
    ],
    solution:
      "function mergeSortedArrays(left, right) {\n  const merged = [];\n  let leftIndex = 0;\n  let rightIndex = 0;\n  while (leftIndex < left.length && rightIndex < right.length) {\n    if (left[leftIndex] <= right[rightIndex]) merged.push(left[leftIndex++]);\n    else merged.push(right[rightIndex++]);\n  }\n  return merged.concat(left.slice(leftIndex), right.slice(rightIndex));\n}",
  },
  {
    slug: "valid-parentheses",
    title: "Valid parentheses",
    category: "Stacks",
    difficulty: "Intermediate",
    prompt:
      "Write a JavaScript function that returns true when (), [], and {} are correctly matched and nested in the input string.",
    starter: "function hasValidParentheses(value) {\n  // Your implementation\n}",
    functionName: "hasValidParentheses",
    testCases: [
      { args: ["()[]{}"], expected: true },
      { args: ["([{}])"], expected: true },
      { args: ["([)]"], expected: false },
      { args: ["("], expected: false },
    ],
    solution:
      "function hasValidParentheses(value) {\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  const opening = new Set(Object.values(pairs));\n  const stack = [];\n  for (const character of value) {\n    if (opening.has(character)) stack.push(character);\n    else if (character in pairs && stack.pop() !== pairs[character]) return false;\n  }\n  return stack.length === 0;\n}",
  },
];

module.exports = {
  sqlExercises,
  codingChallenges,
};
