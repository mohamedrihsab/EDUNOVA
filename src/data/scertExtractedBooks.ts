import type { FlashcardRecord, QuestionRecord } from '../types/edunova.ts';

export interface ExtractedVocabItem {
  term: string;
  meaning: string;
  malayalam?: string;
  hindi?: string;
}

export interface ExtractedSampleQuestion {
  question: string;
  options?: string[];
  answer: string;
  hint: string;
}

export interface ExtractedBookChapter {
  id: string;
  chapterNumber: number | string;
  title: string;
  pageRange: string;
  summary: string;
  learningOutcomes: string[];
  keyVocabulary: ExtractedVocabItem[];
  activities: string[];
  coreConcepts: string[];
  sampleQuestions: ExtractedSampleQuestion[];
}

export interface ExtractedBookUnit {
  id: string;
  unitNumber: number | string;
  unitTitle: string;
  pageRange: string;
  theme: string;
  overview: string;
  chapters: ExtractedBookChapter[];
}

export interface ExtractedTextbookBook {
  resourceId: string;
  bookTitle: string;
  subject: 'Mathematics' | 'English' | 'ICT' | 'Malayalam' | 'Arabic';
  subjectId: string;
  medium: string;
  grade: 1;
  edition: string;
  totalPages: number;
  sourceUrl: string;
  linkedChapterId: string;
  linkedLessonId: string;
  units: ExtractedBookUnit[];
}

export interface ExtractedQPQuestion {
  number: string;
  prompt: string;
  options?: string[];
  skillsTested?: string;
  suggestedAnswer?: string;
}

export interface ExtractedQPSection {
  title: string;
  activityType: string;
  instructions: string;
  questions: ExtractedQPQuestion[];
}

export interface ExtractedQuestionPaper {
  resourceId: string;
  examTitle: string;
  subject: string;
  subjectId: string;
  medium: string;
  grade: 1;
  duration: string;
  totalMarks: number | string | null;
  sourceUrl: string;
  linkedChapterId: string;
  sections: ExtractedQPSection[];
}

export interface FlatExtractedChapterEntry {
  bookResourceId: string;
  bookTitle: string;
  subject: ExtractedTextbookBook['subject'];
  subjectId: string;
  medium: string;
  grade: 1;
  unitNumber: number | string;
  unitTitle: string;
  linkedChapterId: string;
  linkedLessonId: string;
  sourceUrl: string;
  chapter: ExtractedBookChapter;
}
export const SCERT_CLASS1_TEXTBOOKS: ExtractedTextbookBook[] = [
  {
    "resourceId": "scert-c1-maths-vol2-a",
    "bookTitle": "Mathematics Part I Standard I",
    "subject": "Mathematics",
    "subjectId": "math",
    "medium": "English",
    "grade": 1,
    "edition": "Second Edition - 2025",
    "totalPages": 88,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/eng/1/3/Maths_Eng_VolII_1761394278572_226097260.pdf",
    "linkedChapterId": "c1-math-numbers",
    "linkedLessonId": "lesson-c1-math-numbers-001",
    "units": [
      {
        "id": "scert-c1-maths-vol2-a-u1",
        "unitNumber": 1,
        "unitTitle": "Fun with Shapes",
        "pageRange": "8-21",
        "theme": "Introduction to basic 2D geometric shapes (circle, triangle, oblong/rectangle), identifying them in everyday objects, dot drawings, and recognizing shape patterns.",
        "overview": "This unit introduces young learners to fundamental shapes like circles, triangles, and rectangles through songs, dot-to-dot drawings, coloring exercises, and real-world object matching.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-a-u1-c1",
            "chapterNumber": 1,
            "title": "Fun with Shapes",
            "pageRange": "8-21",
            "summary": "Explores round shapes like dosas and bangles, triangular shapes like samosas, and oblong/rectangular shapes. Students learn through drawing, connecting matching shapes, completing shape sequences, and singing shape songs.",
            "learningOutcomes": [
              "Identify and name basic shapes such as circles, triangles, and oblongs.",
              "Recognize shapes in everyday objects and foods around them.",
              "Trace and draw shapes by joining dots.",
              "Complete shape-based visual patterns and sequences."
            ],
            "keyVocabulary": [
              {
                "term": "Circle",
                "meaning": "A round shape with no corners"
              },
              {
                "term": "Triangle",
                "meaning": "A shape with three straight sides and three corners"
              },
              {
                "term": "Oblong",
                "meaning": "A rectangular shape longer than it is wide"
              }
            ],
            "activities": [
              "Join the dots to draw a circle and a tree/samosa shape.",
              "Colour pictures according to specific shape rules.",
              "Connect central shapes to matching real-world objects.",
              "Sing the Song of Shapes and fill in missing blanks."
            ],
            "coreConcepts": [
              "Circle",
              "Triangle",
              "Oblong",
              "Shape recognition",
              "Pattern completion"
            ],
            "sampleQuestions": [
              {
                "question": "Which of these objects is typically round like a circle?",
                "options": [
                  "Book",
                  "Dosa",
                  "Samosa",
                  "Pencil box"
                ],
                "answer": "Dosa",
                "hint": "Think of the flat, circular breakfast item made by Dad in the story."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-a-u2",
        "unitNumber": 2,
        "unitTitle": "Thithiri and Friends",
        "pageRange": "22-38",
        "theme": "Numbers from 1 to 5, spatial vocabulary (on, under, in front of, behind, inside, outside), counting animals and flowers, and writing numbers.",
        "overview": "Children help Amal and Ima find a lost little bird named Thithiri, learning numbers 1 to 5, spatial positions, and counting various objects in the garden and farmyard.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-a-u2-c1",
            "chapterNumber": 2,
            "title": "Thithiri and Friends",
            "pageRange": "22-38",
            "summary": "Follows the story of Thithiri the little bird. Features spatial relationship exercises (on/under/behind/inside) and counting quantities up to 5 with farm animals, flowers, and song rhymes.",
            "learningOutcomes": [
              "Count and write numbers from 1 to 5.",
              "Understand and use spatial prepositions correctly (on, under, behind, inside, outside).",
              "Solve simple addition scenarios up to 5.",
              "Recite number rhymes and write numbers using correct stroke order."
            ],
            "keyVocabulary": [
              {
                "term": "On",
                "meaning": "Supported by or attached to the upper surface"
              },
              {
                "term": "Under",
                "meaning": "Directly below something"
              },
              {
                "term": "Inside",
                "meaning": "Situated within the limits of something"
              }
            ],
            "activities": [
              "Search for Thithiri using spatial clues around the house.",
              "Count mother animals and their babies (1 cow, 2 cats, 3 eggs, 4 chicks, 5 puppies).",
              "Count garden flowers matching the song verses.",
              "Trace and practice writing the number 1 and 2."
            ],
            "coreConcepts": [
              "Counting 1 to 5",
              "Spatial prepositions",
              "Addition up to 5",
              "Number tracing"
            ],
            "sampleQuestions": [
              {
                "question": "How many puppies does the mother dog have in the story?",
                "options": [
                  "3",
                  "4",
                  "5",
                  "2"
                ],
                "answer": "5",
                "hint": "Count the little puppies following the mother dog."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-a-u3",
        "unitNumber": 3,
        "unitTitle": "Walk... Walk... and Walk...",
        "pageRange": "39-55",
        "theme": "Introduction to Zero, numbers from 6 to 9, order comparison, phone unlock logic, and sequence ordering.",
        "overview": "Minnu and Kittu go for a walk in the woods, encounter Ramunni Uncle who lost his hats, learn about zero, discover numbers 6 through 9, and unlock a mobile phone.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-a-u3-c1",
            "chapterNumber": 3,
            "title": "Walk... Walk... and Walk...",
            "pageRange": "39-55",
            "summary": "Covers the concept of zero (nothing left in the bag), counting up to 9 mangoes, hats, and pond creatures, and ordering numbers from smallest to largest.",
            "learningOutcomes": [
              "Understand zero as representing nothing or none.",
              "Count objects and write numbers 6, 7, 8, and 9.",
              "Arrange numbers in ascending and descending order.",
              "Solve simple subtraction and addition scenarios within 9."
            ],
            "keyVocabulary": [
              {
                "term": "Zero",
                "meaning": "No quantity; nought; 0",
                "malayalam": "പൂജ്യം"
              },
              {
                "term": "Largest",
                "meaning": "Greatest in size or number"
              },
              {
                "term": "Smallest",
                "meaning": "Least in size or number"
              }
            ],
            "activities": [
              "Count hats inside and outside the bag.",
              "Sing the mango subtraction song down to zero.",
              "Connect animal groups to the correct hat stacks.",
              "Unlock the mobile phone by pressing numbers 1 to 9 in order."
            ],
            "coreConcepts": [
              "Zero (0)",
              "Numbers 6 to 9",
              "Ascending/Descending order",
              "Basic subtraction"
            ],
            "sampleQuestions": [
              {
                "question": "If there are no hats left in the bag, what number represents this?",
                "options": [
                  "1",
                  "5",
                  "0",
                  "9"
                ],
                "answer": "0",
                "hint": "Zero means there is nothing left."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-a-u4",
        "unitNumber": 4,
        "unitTitle": "Aami's Birthday",
        "pageRange": "56-67",
        "theme": "Numbers from 10 to 20, grouping in tens and ones, birthday party arrangements, card pasting, and addition/subtraction within 20.",
        "overview": "Friends celebrate Aami's birthday on August 10. Students learn numbers from 10 to 20 using bundles of ten, greeting card puzzles, candle counting, and game scores.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-a-u4-c1",
            "chapterNumber": 4,
            "title": "Aami's Birthday",
            "pageRange": "56-67",
            "summary": "Introduces numbers 10 through 20 through classroom decoration, greeting card sequences, candle counting, and ice cream cup distribution.",
            "learningOutcomes": [
              "Count and write numbers from 10 to 20.",
              "Understand place value concepts like '10 and 1 make 11', '10 and 2 make 12', etc.",
              "Sequence numbers up to 20 correctly.",
              "Solve addition and subtraction stories involving parties and games."
            ],
            "keyVocabulary": [
              {
                "term": "Ten",
                "meaning": "The number 10, written as 1 ten and 0 ones"
              },
              {
                "term": "Fifteen",
                "meaning": "The number 15 (10 and 5)"
              },
              {
                "term": "Twenty",
                "meaning": "The number 20 (10 and 10)"
              }
            ],
            "activities": [
              "Decorate the classroom with balloons and count children (9 + 1 = 10).",
              "Paste birthday greeting card butterflies in numerical order up to 13.",
              "Count ice cream cups in boxes (10 and 10 make 20).",
              "Join dots from 1 to 20 to reveal Aami's birthday present."
            ],
            "coreConcepts": [
              "Numbers 10 to 20",
              "Tens and Ones grouping",
              "Number ordering",
              "Addition/Subtraction up to 20"
            ],
            "sampleQuestions": [
              {
                "question": "10 and 4 make which number?",
                "options": [
                  "12",
                  "14",
                  "15",
                  "20"
                ],
                "answer": "14",
                "hint": "Fourteen is made of 10 and 4."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-a-u5",
        "unitNumber": 5,
        "unitTitle": "It is Spring!",
        "pageRange": "68-86",
        "theme": "Onam celebrations, flower sorting for pookkalams, addition and subtraction stories, and problem-solving with numbers up to 20.",
        "overview": "Neerav, Niya, and Grandma celebrate Onam by picking flowers, making pookkalams, laying out feast leaves, counting glasses, beads, and trophies.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-a-u5-c1",
            "chapterNumber": 5,
            "title": "It is Spring!",
            "pageRange": "68-86",
            "summary": "Focuses on addition and subtraction word problems set around Onam preparations, flower sorting, glass counting, bead threading contests, and trophy tallies.",
            "learningOutcomes": [
              "Add numbers using practical objects (flowers, glasses, beads).",
              "Perform subtraction by removing items (ducks moving, birds flying away).",
              "Compare quantities and determine 'how many more'.",
              "Complete number addition wheels and puzzles up to 20."
            ],
            "keyVocabulary": [
              {
                "term": "Pookkalam",
                "meaning": "A floral carpet arrangement made during Onam",
                "malayalam": "പൂക്കളം"
              },
              {
                "term": "Feast",
                "meaning": "A large formal meal for many people (Onasadya)"
              },
              {
                "term": "Total",
                "meaning": "The complete amount resulting from addition"
              }
            ],
            "activities": [
              "Sort and count different flower types (Roses, Chrysanthemums, Jasmine, Cone flowers).",
              "Calculate glasses needed for the Onam feast using addition equations.",
              "Solve musical chairs elimination subtraction steps.",
              "Fill in the 18-cell wheel puzzle with addition pairs."
            ],
            "coreConcepts": [
              "Addition equations (+)",
              "Subtraction equations (-)",
              "Word problems",
              "Data sorting and counting"
            ],
            "sampleQuestions": [
              {
                "question": "If Neerav brings 3 roses and Niya brings 1 rose, how many roses are there in total?",
                "options": [
                  "3",
                  "4",
                  "5",
                  "2"
                ],
                "answer": "4",
                "hint": "3 and 1 make 4."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-maths-vol2-b",
    "bookTitle": "Mathematics Part 2",
    "subject": "Mathematics",
    "subjectId": "math",
    "medium": "English",
    "grade": 1,
    "edition": "First Edition - 2024",
    "totalPages": 96,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/eng/1/3/Maths%20English%202_1761394906433_135877499.pdf",
    "linkedChapterId": "c1-math-add-sub",
    "linkedLessonId": "lesson-c1-math-addsub-001",
    "units": [
      {
        "id": "scert-c1-maths-vol2-b-u1",
        "unitNumber": 6,
        "unitTitle": "Friends in Shelf",
        "pageRange": "104-123",
        "theme": "Numbers up to 100, Counting in Tens, Place Value, and Number Patterns",
        "overview": "Introduces children to numbers from 10 to 100 through relatable contexts like organizing library bookshelves, grouping mangoes in baskets, threading beads, shopping for toffees, counting bindis, playing Snakes and Ladders, and a bike race game.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-b-u1-c1",
            "chapterNumber": 6,
            "title": "Friends in Shelf",
            "pageRange": "104-123",
            "summary": "Learners explore bundling and counting in groups of 10 to build tens from 10 up to 100 (Ten, Twenty, ..., Hundred) and understand halving simple multiples of 10 (half of 20 is 10, half of 10 is 5). They decompose and compare class book counts (30, 40, 50, 80, 90), form two-digit numbers by combining tens and ones using beads, toffees, everyday objects, and colour-coded tokens, practice ordering numbers, writing numbers 1 to 100, finding before/after/between numbers, expanding numbers into tens and ones, and solving skip-counting patterns.",
            "learningOutcomes": [
              "Group objects in sets of 10 and count by tens from 10 to 100.",
              "Read, write, and spell tens names from Ten to Hundred and numbers from 1 to 100 in sequence.",
              "Form and expand two-digit numbers into tens and ones (e.g., 38 = 30 + 8 = 10 + 10 + 10 + 8).",
              "Compare and order two-digit numbers from smallest to largest and largest to smallest.",
              "Identify missing numbers before, after, and between given numbers.",
              "Recognize and extend forward and backward skip-counting patterns by 5s and 10s.",
              "Find halves of small even tens (half of 20 is 10, half of 10 is 5)."
            ],
            "keyVocabulary": [
              {
                "term": "Bundle",
                "meaning": "A group of items tied or stacked together, here used for sets of 10 books."
              },
              {
                "term": "Half",
                "meaning": "One of two equal parts of a total quantity (e.g., half of 20 is 10; half of 10 is 5)."
              },
              {
                "term": "Ten / Tens",
                "meaning": "A group of ten ones; joining tens makes twenty, thirty, forty, up to hundred."
              },
              {
                "term": "Hundred",
                "meaning": "The number 100, formed by combining ten groups of 10 (90 + 10 = 100)."
              },
              {
                "term": "Difference",
                "meaning": "How many more one number is than another (e.g., 80 is 50 more than 30)."
              },
              {
                "term": "Order",
                "meaning": "Arranging numbers sequentially from smallest to largest or largest to smallest."
              }
            ],
            "activities": [
              "Birthday Gift (p. 106): Split 2 bundles of 10 books into 4 equal bundles by taking half of each bundle.",
              "Books on the shelf (p. 107): Add 10 books per row across 5 rows to count 20, 30, 40, and 50.",
              "Books to the classes (p. 108-110): Represent Class I (30), II (40), III (50), IV (80), and V (90) books in multiple combinations of tens and find class pairs with sums of 80/90 and differences of 50.",
              "Sets of 10 (p. 111): Verify picture collections (twigs, mango baskets, oranges, bees, flowers, tomatoes) and mark ✓ or ×.",
              "Mangoshowers & When 10s join (p. 112-114): Add 10 mangoes at a time starting from 50 to reach 100 and complete the tens chart from 10 to 100.",
              "Threading beads & Numbers on the beads (p. 115-116): Combine 20 yellow beads with 1 to 5 red beads to make 21–25 and fill missing bead numbers from 15 to 25.",
              "Omana Aunty's shop & Counting sets (p. 116-118): Count toffees (29, plus 1 to make 30), smileys, footballs, safety pins, buttons, and a 10×10 grid of 100 bindis.",
              "Colourful beads (p. 119): Total 10-bead and 1-bead tokens for five children, order them largest to smallest, and sum beads by colour.",
              "Snakes and Ladders (p. 120): Fill numbers from 1 to 100 on a 10×10 game board and draw more snakes and ladders.",
              "Penguins, Dragonflies & Caterpillars (p. 121-122): Fill before/after/between numbers on penguins, expanded forms on dragonfly wings, consecutive sequences on caterpillars, number grids, and skip-counting boxes.",
              "Bike Race (p. 123): Track Razi (starting at 25, +5 steps earning 10 coins each, out at 57) and Diya (starting at 26, +2 steps earning 5 coins each, out at 47)."
            ],
            "coreConcepts": [
              "Building tens up to 100 (10, 20, 30, 40, 50, 60, 70, 80, 90, 100)",
              "Halving quantities (half of 20 is 10; half of 10 is 5)",
              "Multiple additive decompositions of tens",
              "Place value composition and expansion of two-digit numbers",
              "Ordering and comparing numbers up to 100",
              "Forward/backward counting and skip counting by 2s, 5s, and 10s"
            ],
            "sampleQuestions": [
              {
                "question": "If there are 2 bundles of 10 books (20 books) and you want to make 4 equal bundles, how many books will be in one bundle?",
                "options": [
                  "4",
                  "5",
                  "10",
                  "2"
                ],
                "answer": "5",
                "hint": "Take half of each bundle of 10."
              },
              {
                "question": "Books for which two classes add up to the number of books for Class IV (80)? (Class I: 30, Class II: 40, Class III: 50)",
                "options": [
                  "Class I and Class II",
                  "Class I and Class III",
                  "Class II and Class III",
                  "Class I and Class I"
                ],
                "answer": "Class I and Class III",
                "hint": "Check which two numbers sum to 80: 30 + 50 = 80."
              },
              {
                "question": "Malu has 29 toffees. How many more toffees does she need to make 30?",
                "answer": "1",
                "hint": "Count forward from 29 to 30."
              },
              {
                "question": "How many colourful bindis are there in all on a chart with 10 rows of 10 bindis?",
                "answer": "100",
                "hint": "Count ten groups of 10."
              },
              {
                "question": "Fill in the missing numbers in the pattern: 60, 50, 40, ___, ___, ___",
                "answer": "30, 20, 10",
                "hint": "Subtract 10 each time."
              },
              {
                "question": "In the Bike Race, Razi starts at 25 and earns 10 gold coins every time 5 is added. If he gets out at 57, how many gold coins did he collect?",
                "answer": "60",
                "hint": "List the multiples of 5 from 30 up to 55: 30, 35, 40, 45, 50, 55 (6 times × 10 coins)."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-b-u2",
        "unitNumber": 7,
        "unitTitle": "More and Less",
        "pageRange": "124-135",
        "theme": "Non-Standard Comparison of Length, Height, Weight, and Capacity",
        "overview": "Helps young learners compare everyday objects by length (longer/shorter), height (highest), weight (heavier/lighter), and liquid capacity (holds more/less) through visual scenes such as picking jackfruits, flying kites, seesaws, boats, and drinking lime juice.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-b-u2-c1",
            "chapterNumber": 7,
            "title": "More and Less",
            "pageRange": "124-135",
            "summary": "Through family stories about plucking and carrying jackfruits, a kite-flying scene, and comparing household items, students build intuitive measurement vocabulary. They identify longer objects, trace tangled kite strings to discover which flies highest, distinguish heavier items using real-world reasoning and seesaw balance, recognize larger loads on boats, recite the rhyme 'More and more', and compare the capacities of everyday containers.",
            "learningOutcomes": [
              "Compare two objects visually to identify which is longer or shorter.",
              "Compare heights and trace curved paths (kite strings) to identify the highest object.",
              "Distinguish between heavier and lighter objects and loads using visual cues like a seesaw or floating boat.",
              "Compare the capacity of containers to determine which holds more or less liquid.",
              "Relate real-life objects (glass, milk can, mug, bottle, bucket, spoon) to what they typically hold."
            ],
            "keyVocabulary": [
              {
                "term": "Longer",
                "meaning": "Having greater length or distance from end to end than another object."
              },
              {
                "term": "Highest",
                "meaning": "Reaching the greatest height above the ground compared to others."
              },
              {
                "term": "Heavier",
                "meaning": "Having greater weight; harder to lift or pushing a seesaw downward."
              },
              {
                "term": "Load",
                "meaning": "The amount of goods or weight carried by a boat or vehicle."
              },
              {
                "term": "Capacity / Hold more",
                "meaning": "The amount of liquid a container can contain."
              }
            ],
            "activities": [
              "Plucking jackfruit (p. 126): Put a ✓ mark next to the longer stick used to reach the big jackfruit.",
              "Tick the box with the longer one (p. 127): Compare pairs of pencils, umbrellas, bead chains, fishing rods, rulers, and spoons.",
              "Kite flyers (p. 128): Trace the strings of Aradhya, Vaiga, Ithal & Amar, Ameen, and Ajinav to find whose kite flies highest and colour its string red.",
              "Circle the heavier thing (p. 130): Compare melon vs tomato, pumpkin vs balloon, mug vs milk can, chair vs table, and coconut vs mango.",
              "Tick the heavier & Let us Colour (p. 131-132): Identify the heavier animal on a seesaw (monkey vs elephant), the boat with the heavier load, and the man lifting more weight.",
              "Rhyme 'More and more' (p. 132): Recite a poem linking longer sticks for higher fruits, longer threads for higher kites, strong limbs for heavy lifting, and bigger pots for drinking more.",
              "Feeling thirsty (p. 133): Compare two glasses of lime juice to tell which holds more.",
              "See and tell & Drawing (p. 134-135): Name what a glass, milk can, mug, bottle, bucket, and spoon usually hold, then draw and colour the container that holds the most water."
            ],
            "coreConcepts": [
              "Length comparison (longer vs shorter)",
              "Height comparison (higher / highest)",
              "Weight comparison (heavier vs lighter, seesaw tilt, boat water displacement)",
              "Capacity comparison (more vs less liquid volume)"
            ],
            "sampleQuestions": [
              {
                "question": "In the kite-flying scene, whose kite is flying highest?",
                "options": [
                  "Aradhya",
                  "Vaiga",
                  "Ithal, Amar",
                  "Ameen"
                ],
                "answer": "Ithal, Amar",
                "hint": "Follow the string straight upward to the topmost green-and-yellow kite."
              },
              {
                "question": "Between a pumpkin and an inflated balloon, which one is heavier?",
                "options": [
                  "Pumpkin",
                  "Balloon"
                ],
                "answer": "Pumpkin",
                "hint": "Think about which one is harder to lift."
              },
              {
                "question": "On the seesaw, the elephant side is down and the monkey side is up. Which animal is heavier?",
                "options": [
                  "Monkey",
                  "Elephant"
                ],
                "answer": "Elephant",
                "hint": "The heavier side of a seesaw always goes down."
              },
              {
                "question": "Among a glass, milk can, mug, water bottle, bucket, and spoon, which can hold the most water?",
                "options": [
                  "Glass",
                  "Mug",
                  "Bucket",
                  "Spoon"
                ],
                "answer": "Bucket",
                "hint": "Think which container is the largest and widest."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-b-u3",
        "unitNumber": 8,
        "unitTitle": "Jingling Coins",
        "pageRange": "136-149",
        "theme": "Indian Currency, Coins and Notes, Equivalent Values, and Simple Shopping Math",
        "overview": "Introduces Indian coins and currency notes through a lively village festival setting—visiting a coin exhibition, buying ice cream, riding the giant wheel, purchasing stationery, exchanging notes for coins, and counting savings in a class piggy bank.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-b-u3-c1",
            "chapterNumber": 8,
            "title": "Jingling Coins",
            "pageRange": "136-149",
            "summary": "Students observe historical and current Indian coins (5, 10, 20, 25, 50 paise and ₹1, ₹2, ₹5, ₹10, ₹20) and compare note sizes (₹50 vs ₹100). Through festival stories featuring Anu, Jithu, and friends, learners combine notes and coins to pay exact amounts, find missing balances, verify fair coin exchanges, match coin groups to equivalent notes, determine different ways to make ₹15 and ₹20, and calculate the total value of coins in a piggy bank.",
            "learningOutcomes": [
              "Recognize common Indian coins (₹1, ₹2, ₹5, ₹10, ₹20) and currency notes (₹2, ₹5, ₹10, ₹20, ₹50, ₹100) and notice older paise coins.",
              "Combine notes and coins to pay for items and calculate total prices.",
              "Calculate the remaining amount needed when money on hand is less than the price.",
              "Verify whether a set of coins equals the value of a given currency note.",
              "Represent the same rupee value in multiple combinations of coins and notes.",
              "Count and total collections of mixed coins and group them into sets of ₹10."
            ],
            "keyVocabulary": [
              {
                "term": "Rupee",
                "meaning": "The main unit of Indian currency (symbol: ₹).",
                "malayalam": "ഉറുപ്പിയ (Urppiya)"
              },
              {
                "term": "Paisa / Paise",
                "meaning": "A smaller unit of Indian currency used historically on coins like 5, 10, 20, 25, and 50 paise.",
                "malayalam": "പൈസ (Paisa)"
              },
              {
                "term": "Balance",
                "meaning": "The extra amount still needed to pay or the remaining change."
              },
              {
                "term": "Price list",
                "meaning": "A chart showing the cost of different items in a shop."
              },
              {
                "term": "Piggy bank",
                "meaning": "A container used for saving coins and small amounts of money."
              }
            ],
            "activities": [
              "Coin Exhibition (p. 138): Identify familiar coins (5 paise to ₹20) and compare the sizes of ₹50 and ₹100 notes by placing one over the other.",
              "Ice cream booth (p. 139): Find how much Anu gave with three ₹5 notes and which two notes Jithu used to pay ₹15.",
              "Giant wheel ride & Ticket Counter (p. 140-142): Add Anu's notes (₹10 + ₹5 + ₹2) to see she needs ₹3 more for a ₹20 ticket, identify coins Jithu could pay, and interpret a ticket-counter dialogue for two tickets (₹40 vs ₹20).",
              "Let us calculate the price & To the shop (p. 143, 145): Use price lists for stationery (crayon, watercolour, eraser; pencil, pen, notebook) to compute totals and suggest notes/coins.",
              "Notes to coins (p. 144): Check the coins received by Anu, Ayisha, Jithu, Murugan, and Thomas against their notes to find who received the exact value.",
              "Coins to notes (p. 146): Match four coin groups to the equal ₹5, ₹10, ₹20, and ₹50 notes.",
              "Adding coins & How many coins? (p. 147-148): Find coins needed to go from ₹10 to ₹15, explore ways to make ₹20, and solve coin-count riddles for a bangle (₹10), horn (₹6), and chain (₹7).",
              "My piggy bank (p. 149): Calculate total rupees from 8 one-rupee, 10 two-rupee, 4 five-rupee, and 5 ten-rupee coins, and group them into sets of ₹10."
            ],
            "coreConcepts": [
              "Identifying Indian coins and currency notes",
              "Comparing sizes of notes",
              "Adding currency values for simple purchases",
              "Finding missing amounts (difference from target price)",
              "Equivalent coin-to-note and note-to-coin conversions",
              "Grouping currency into tens and ones"
            ],
            "sampleQuestions": [
              {
                "question": "An ice cream costs ₹15. If Jithu paid using exactly 2 notes, which notes did he give?",
                "options": [
                  "₹10 and ₹5",
                  "₹10 and ₹2",
                  "₹5 and ₹5",
                  "₹20 and ₹5"
                ],
                "answer": "₹10 and ₹5",
                "hint": "Add two note values to get 15."
              },
              {
                "question": "Anu has a ₹10 note, a ₹5 note, and a ₹2 note. How much more does she need to buy a ₹20 giant wheel ticket?",
                "answer": "3 rupees",
                "hint": "First add 10 + 5 + 2 = 17, then count up to 20."
              },
              {
                "question": "From the shop price list (Crayon ₹5, Watercolour ₹10, Eraser ₹2), what is the total price of all three items?",
                "answer": "17 rupees",
                "hint": "Add 5 + 10 + 2."
              },
              {
                "question": "Who among Anu (₹10 note), Ayisha (₹20 note), Jithu (₹5 note), Murugan (₹10 note), and Thomas (₹20 note) received the exact same amount in coins?",
                "answer": "Anu, Ayisha, and Jithu",
                "hint": "Sum the coins connected to each person (Murugan received ₹12 and Thomas received ₹18)."
              },
              {
                "question": "In the class piggy bank there are 8 one-rupee coins, 10 two-rupee coins, 4 five-rupee coins, and 5 ten-rupee coins. How much money is there in all?",
                "answer": "98 rupees (9 sets of ₹10 and ₹8 left over)",
                "hint": "Compute 8 + 20 + 20 + 50."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-b-u4",
        "unitNumber": 9,
        "unitTitle": "It is Time...",
        "pageRange": "150-163",
        "theme": "Parts of the Day, Days of the Week, Calendar Reading, Months of the Year, and Seasons",
        "overview": "Builds foundational time awareness by following Mia's daily diary from morning to night, singing a poem about the seven days of the week, reading the January 2025 calendar, sequencing the 12 months with national observances, and matching items to the four seasons.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-b-u4-c1",
            "chapterNumber": 9,
            "title": "It is Time...",
            "pageRange": "150-163",
            "summary": "Learners explore sequencing events across morning, noon, afternoon, evening, and night through Mia's illustrated diary for Wednesday, January 1, and create their own Sunday diary. They read P.T. Manikandan Panthaloor's translated poem 'Week Days', examine the January 2025 calendar to count holidays and identify the New Year's day/date, trace a week-long Clean School programme, fill in the 12 months of the year alongside Indian festivals and school events, match important observances to their months, and connect umbrellas, sweaters, hand fans, and flowers to the four seasons.",
            "learningOutcomes": [
              "Sequence daily activities using time vocabulary: morning, noon, afternoon, evening, and night.",
              "Name and order all seven days of the week (Sunday through Saturday).",
              "Read a monthly calendar to locate dates, days of the week, and count holidays.",
              "Name and order the 12 months of the year from January to December.",
              "Associate major national days, school milestones, and festivals with their respective months.",
              "Identify the four seasons (Summer, Spring, Rainy, Winter) and match appropriate objects to each."
            ],
            "keyVocabulary": [
              {
                "term": "Morning / Noon / Afternoon / Evening / Night",
                "meaning": "Different parts of a day in order from waking up to sleeping."
              },
              {
                "term": "Diary",
                "meaning": "A daily record of events and experiences."
              },
              {
                "term": "Calendar",
                "meaning": "A chart showing the days, weeks, and months of a year."
              },
              {
                "term": "Holiday",
                "meaning": "A day of rest or celebration when school/work is closed (such as Sundays, Second Saturday, and Republic Day)."
              },
              {
                "term": "Seasons",
                "meaning": "The four main weather periods of the year: Summer, Spring, Rainy, and Winter."
              }
            ],
            "activities": [
              "Mia's diary & Diary with pictures (p. 152-156): Trace Mia's day (waking up, brushing, bathing, breakfast, school van, classes, lunch, drawing, cricket, dinner, sleeping at 9 o'clock) and discuss pictured scenes.",
              "My diary (p. 157): Write and illustrate a personal diary for last Sunday using time words like morning, noon, evening, and night.",
              "Poem 'Week Days' (p. 158): Read/recite the poem by P.T. Manikandan Panthaloor describing the seven days visiting the Kodakara Pooram.",
              "Calendar reading (p. 159): Study the January 2025 calendar to list days of the week, count holidays, and find the starting day and date of the New Year.",
              "Clean School & My experience (p. 160): Read a week-long school programme (Sunday to Saturday) and record one nice experience per day of the week.",
              "Month of a year (p. 161): Fill in missing month names from 1 (January) to 12 (December), identify summer vacation months, colour one's birthday month blue, and name the last month.",
              "Which month? (p. 162): Match New Year, Republic Day, Children's Day, Gandhi Jayanthi, Independence Day, and Teachers' Day to their months.",
              "Seasons (p. 163): Join umbrella, sweater, hand fan, and flowers to Rainy, Winter, Summer, and Spring."
            ],
            "coreConcepts": [
              "Chronological sequencing of daily events",
              "Seven days of the week in cycle",
              "Reading monthly calendars (dates, weekdays, holidays)",
              "Twelve months of the year and annual events",
              "Four seasons and associated clothing/accessories"
            ],
            "sampleQuestions": [
              {
                "question": "According to the January 2025 calendar, how many holidays are there in January (including Sundays, Second Saturday, Mannam Jayanthi, and Republic Day)?",
                "options": [
                  "4",
                  "5",
                  "6",
                  "7"
                ],
                "answer": "6",
                "hint": "Count the red-marked dates: Jan 2 (Mannam Jayanthi), Jan 5, Jan 11 (Second Saturday), Jan 12, Jan 19, and Jan 26 (Republic Day / Sunday)."
              },
              {
                "question": "On which day and date does the New Year start in 2025?",
                "answer": "Wednesday, January 1",
                "hint": "Look at the cell containing the number 1 on the January 2025 calendar."
              },
              {
                "question": "In which two months do students have summer vacation, and which is the last month of the year?",
                "answer": "April and May; December is the last month.",
                "hint": "Look at months 4, 5, and 12 on the Month of a year chart."
              },
              {
                "question": "Match each observance to its month: Republic Day, Independence Day, Gandhi Jayanthi, Children's Day.",
                "answer": "Republic Day: January; Independence Day: August; Gandhi Jayanthi: October; Children's Day: November",
                "hint": "Recall the national days listed alongside the months chart."
              },
              {
                "question": "Which season matches an umbrella, and which matches a woollen sweater?",
                "answer": "Umbrella: Rainy; Sweater: Winter",
                "hint": "Think about what you use when it rains and what you wear when it is cold."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-b-u5",
        "unitNumber": 10,
        "unitTitle": "Dolls!... Dolls!",
        "pageRange": "164-184",
        "theme": "Mental Addition and Subtraction Strategies, Number Facts, Ordering Prices, Clock Math, and Word Problems",
        "overview": "Develops flexible mental math skills for addition and subtraction (breaking numbers into tens and ones, making 10, counting up), number comparisons, symmetry drawing, reading minutes on a clock face, and solving multi-step puzzles and word problems through the story of Sebi and Joji making and selling dolls.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-b-u5-c1",
            "chapterNumber": 10,
            "title": "Dolls!... Dolls!",
            "pageRange": "164-184",
            "summary": "Sebi and Joji make dolls for a festival and sell them at the beach. Learners practice adding two-digit and one-digit numbers by splitting into tens and ones (e.g., 12 + 6 = 10 + 2 + 6 = 18), subtracting step-by-step via 10 (e.g., 11 − 7 = 11 − 1 − 6 = 4) and via inverse addition, and evaluating true/false statements. They copy symmetric patterns on a shirt, order doll prices ascending and descending, explore additive combinations making 18 and 20 (box stacks and card games), label clock minutes by 5s, solve a number elimination riddle, and tackle mental math challenges with Anz the talking doll, flower counts, and mango problems.",
            "learningOutcomes": [
              "Add two numbers (up to 20) mentally by splitting one number into 10 and ones or making 10 first.",
              "Subtract step-by-step through 10 and verify subtraction using addition.",
              "Add three one-digit numbers using number bonds that make 10 (e.g., 4 + 8 + 6 = (4 + 6) + 8 = 18).",
              "Compare and order two-digit prices from lowest to highest and highest to lowest.",
              "Decompose target numbers like 18 and 20 into sums of 2, 3, or 4 addends.",
              "Complete the symmetrical half of a geometric pattern on a shirt.",
              "Label minute intervals in multiples of 5 (5 to 60) around a clock face.",
              "Solve multi-step story problems and logical number riddles."
            ],
            "keyVocabulary": [
              {
                "term": "Altogether",
                "meaning": "Combined total found by adding quantities together."
              },
              {
                "term": "Remaining / Left",
                "meaning": "The amount still there after some are sold or taken away."
              },
              {
                "term": "Highest / Lowest",
                "meaning": "The greatest value and the smallest value in a group of numbers or prices."
              },
              {
                "term": "Sum",
                "meaning": "The result obtained by adding two or more numbers."
              },
              {
                "term": "Two-digit number",
                "meaning": "A number written using two numerals (from 10 to 99)."
              }
            ],
            "activities": [
              "Dolls left & Making dolls (p. 165-167): Deduce total dolls brought when half were sold and 10 are left (20); add daily doll counts by Sebi and Joji using tens-and-ones splitting.",
              "The remaining & After the sale (p. 168-169): Subtract sold dolls step-by-step via 10 and compare totals left for Sebi (19 − 14) and Joji (17 − 15).",
              "Number of dolls (p. 170): Mark 5 comparison statements about Sebi (12, 7) and Joji (6, 11) with ✓ or ×.",
              "Let us make a shirt (p. 171): Complete the mirror-image geometric pattern on the right half of a shirt, colour it, and make a paper shirt.",
              "Let us write the prices & Order prices (p. 172, 175): Order doll price tags ascending (₹20 to ₹90) and descending (₹92 to ₹25) and determine what Sonu can buy with ₹60.",
              "Let us stack the boxes (p. 173): Count boxes stacked 10 + 8 = 18 and 12 + 6 = 18, then fill a web diagram with other ways to make 18.",
              "Thread & needles, Lime Juice & Orange price (p. 174, 180, 181): Compare costs of thread/needles, small vs big lime juice glasses, and compute change for 2 oranges at ₹9 each paid with two ₹10 coins.",
              "Clock math (p. 175): Write missing minute multiples of 5 around the clock face (5 to 60).",
              "Who wins the prize? (p. 177): Follow clues (between 6 and 19, two-digit, between 15 and 19, not largest, not smallest) to discover the winning number.",
              "Card game (p. 178-179): Pick 2, 3, or 4 number cards totaling 20, 17, 15, or 12, and find the missing card in 13 + 4 + 1 + [ ] = 20.",
              "Anz - The talking doll, Kitten rhyme, Number Magic & Mango maths (p. 181-184): Answer rapid mental math prompts, sing the 'Ten little kittens' rhyme, track flower additions/removals, and show two ways to calculate 15 − 3 − 2."
            ],
            "coreConcepts": [
              "Decomposition strategy for addition (12 + 6 = 10 + 2 + 6)",
              "Bridging through 10 for subtraction (11 − 7 = 11 − 1 − 6)",
              "Inverse relationship between addition and subtraction",
              "Associative grouping to make 10 when adding three numbers",
              "Ordering prices and budgeting",
              "Reflectional symmetry in patterns",
              "Clock face minute markings in multiples of 5",
              "Deductive reasoning with number clues"
            ],
            "sampleQuestions": [
              {
                "question": "Sebi and Joji sold half of their dolls and have 10 dolls left. How many dolls did they bring for sale?",
                "answer": "20 dolls",
                "hint": "If 10 is half, add another half (10 + 10)."
              },
              {
                "question": "Sebi made 12 dolls on the first day and 7 on the second day. If 14 were sold, how many dolls are left with Sebi?",
                "answer": "5 dolls",
                "hint": "First find Sebi's total (12 + 7 = 19), then subtract 14."
              },
              {
                "question": "One roll of thread costs ₹10 and one needle costs ₹5. Which costs more: 2 needles and 1 roll of thread, or 1 needle and 2 rolls of thread?",
                "answer": "1 needle and 2 rolls of thread (₹25 vs ₹20)",
                "hint": "Calculate 5 + 5 + 10 and compare with 5 + 10 + 10."
              },
              {
                "question": "Solve the prize riddle: The number is between 6 and 19, is a two-digit number, lies between 15 and 19, is not the largest left, and is not the smallest left. What is the number?",
                "options": [
                  "15",
                  "16",
                  "17",
                  "18"
                ],
                "answer": "17",
                "hint": "The numbers between 15 and 19 are 16, 17, and 18."
              },
              {
                "question": "Vinitha took cards 13, 4, and 1. What fourth card should she take to reach 20?",
                "answer": "2",
                "hint": "Add 13 + 4 + 1 = 18 and see how many more make 20."
              },
              {
                "question": "What number is 19 more than the sum of 50 and 30?",
                "answer": "99",
                "hint": "First add 50 + 30 = 80, then add 19."
              },
              {
                "question": "Ten little kittens were playing with a ball. Two of them left and then four more left. How many kittens are playing now?",
                "answer": "4",
                "hint": "Compute 10 − 2 − 4."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-maths-vol2-b-u6",
        "unitNumber": 11,
        "unitTitle": "Count and Arrange",
        "pageRange": "185-190",
        "theme": "Introductory Data Handling, Classification, Counting, Tables, and Comparison",
        "overview": "Introduces early data handling concepts by having children sort, count, tabulate, and compare familiar school-environment objects including stationery items, parked vehicles, classroom toys, geometric stage shapes, and flowers around a classroom window.",
        "chapters": [
          {
            "id": "scert-c1-maths-vol2-b-u6-c1",
            "chapterNumber": 11,
            "title": "Count and Arrange",
            "pageRange": "185-190",
            "summary": "Students transition from counting scattered items to organizing data neatly in rows and tables. They count and compare stationery (pencils, erasers, rulers, sharpener), parked vehicles outside school (car, autorickshaw, tricycle, bicycle, scooter, bus), toys on a pre-primary shelf (cars, balls, bats, teddy bears, flowers) with true/false checks, geometric shapes decorating a stage (triangle, pentagon, circle, rectangle), and colourful flowers framing a classroom window.",
            "learningOutcomes": [
              "Classify mixed objects into distinct categories and count each accurately.",
              "Record counted quantities in structured boxes and tables.",
              "Identify the most frequent and least frequent categories in a data set.",
              "Calculate simple differences ('how many more' / 'how many less') between two categories.",
              "Verify true/false statements based on collected data.",
              "Recognize and sort basic 2D shapes (triangle, circle, rectangle, pentagon) and attributes like petal count or colour."
            ],
            "keyVocabulary": [
              {
                "term": "Arrange",
                "meaning": "To organize objects neatly into groups or rows for easy counting."
              },
              {
                "term": "Least",
                "meaning": "The smallest in number compared to all other groups."
              },
              {
                "term": "Most / More in number",
                "meaning": "The largest in number compared to all other groups."
              },
              {
                "term": "Same number",
                "meaning": "Two groups having an equal count."
              },
              {
                "term": "Table",
                "meaning": "A grid of rows and columns used to show organized counts."
              }
            ],
            "activities": [
              "Count and write (p. 186): Count arranged pencils (5), erasers (3), rulers (4), and sharpener (1), then answer most/least and difference questions.",
              "School parking lot (p. 187): Count cars, autorickshaws, tricycle, bicycles, scooters, and buses in a busy picture; find the most, least, and total vehicles.",
              "Pre-primary toys (p. 188): Count cars, balls, bats, teddy bears, and flower pots on a shelf and mark 4 statements with ✓ or ×.",
              "Stage (p. 189): Colour identical geometric shapes (triangle, pentagon, circle, rectangle) with the same colour and record counts in a table.",
              "See the flowers (p. 190): Count red, blue, yellow, and violet flowers around Amrith's classroom window, count flowers with 5 petals, compare colours, and find the total number of flowers."
            ],
            "coreConcepts": [
              "Categorizing and classifying objects by type, shape, or colour",
              "Recording data in boxes and simple frequency tables",
              "Comparing counts (more, less, equal, most, least)",
              "Finding totals and differences from data displays"
            ],
            "sampleQuestions": [
              {
                "question": "Anvith arranged 5 pencils, 3 erasers, 4 rulers, and 1 sharpener. Which object is least in number, and how many more pencils are there than sharpeners?",
                "answer": "Sharpener is least; there are 4 more pencils than sharpeners.",
                "hint": "Compare the counts: 1 is smallest, and 5 − 1 = 4."
              },
              {
                "question": "Using Anvith's stationery table (5 pencils, 3 erasers, 4 rulers, 1 sharpener), how many fewer erasers are there than rulers?",
                "answer": "1",
                "hint": "Subtract erasers (3) from rulers (4)."
              },
              {
                "question": "On the school stage picture (p. 189), how many triangles, pentagons, circles, and rectangles are there?",
                "answer": "5 triangles, 4 pentagons, 6 circles, and 3 rectangles (18 shapes in all).",
                "hint": "Go row by row across the orange stage and tally each shape carefully."
              },
              {
                "question": "In the pre-primary toy shelf (5 cars, 3 balls, 3 bats, 4 teddy bears, 5 flower pots), is the statement 'There are more bats than balls' correct or wrong?",
                "options": [
                  "Correct (✓)",
                  "Wrong (×)"
                ],
                "answer": "Wrong (×)",
                "hint": "Count carefully: there are 3 bats and 3 balls (the same number)."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-ict",
    "bookTitle": "PLAYBOX",
    "subject": "ICT",
    "subjectId": "science",
    "medium": "English",
    "grade": 1,
    "edition": "2024",
    "totalPages": 40,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/eng/1/16/ICT_1762771063298_228427076.pdf",
    "linkedChapterId": "c1-scert-ict",
    "linkedLessonId": "lesson-c1-ict-kalipetti-001",
    "units": [
      {
        "id": "scert-c1-ict-u1",
        "unitNumber": 1,
        "unitTitle": "Getting Started with Computers & Drawing",
        "pageRange": "07-14",
        "theme": "Basic computer mouse operations, digital drawing, and colour recognition",
        "overview": "Introduces young learners to operating a computer using GCompris activities focused on clicking, pixel-grid drawing with colours and an eraser, double-clicking, and identifying colour names through audio and visual matching.",
        "chapters": [
          {
            "id": "scert-c1-ict-u1-c1",
            "chapterNumber": 1,
            "title": "Let’s Draw Looking the Sky",
            "pageRange": "07-08",
            "summary": "Inspired by a night sky with a crescent moon and stars, students help connect points on a digital canvas using the mouse. Clicking each blue circle sequentially forms a star shape inside the GCompris 'Click and Draw' game.",
            "learningOutcomes": [
              "Move the mouse pointer accurately to target points on a screen.",
              "Perform single left-clicks in sequence to complete a picture.",
              "Observe how connecting dots reveals familiar shapes like a star."
            ],
            "keyVocabulary": [
              {
                "term": "Click",
                "meaning": "Pressing and releasing the mouse button once to select or draw a point."
              },
              {
                "term": "GCompris",
                "meaning": "Educational software containing interactive learning games for children."
              },
              {
                "term": "Blue circle",
                "meaning": "The target dot students click next to continue drawing a line."
              }
            ],
            "activities": [
              "Open the game via GCompris -> Mouse & Keyboard (cat icon) -> Click and Draw.",
              "Click on each blue circle in the night sky scene one by one and observe the star shape appear."
            ],
            "coreConcepts": [
              "Point-and-click mouse control",
              "Sequential dot-to-dot drawing",
              "Shape recognition (star and crescent moon)"
            ],
            "sampleQuestions": [
              {
                "question": "In the 'Click and Draw' game on page 8, which shape appears when you click the blue circles?",
                "options": [
                  "A house",
                  "A star",
                  "A circle",
                  "A tree"
                ],
                "answer": "A star",
                "hint": "Look at the straight intersecting lines being drawn in the night sky next to the moon."
              },
              {
                "question": "What should you click in the game to continue drawing the lines?",
                "options": [
                  "Each white star",
                  "Each blue circle",
                  "The moon",
                  "The wooden frame"
                ],
                "answer": "Each blue circle",
                "hint": "Read the instruction shown right under the game screen on page 8."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u1-c2",
            "chapterNumber": 2,
            "title": "A House in the Square",
            "pageRange": "09-10",
            "summary": "Students use a grid of squares and a colour palette to create a blocky picture of a house. They also learn how to correct mistakes using the eraser tool before designing pictures of their own.",
            "learningOutcomes": [
              "Select colours from a digital palette and fill grid squares by clicking.",
              "Plan simple shapes such as a house using square units on a grid.",
              "Use the eraser tool to fix colouring mistakes."
            ],
            "keyVocabulary": [
              {
                "term": "Square grid",
                "meaning": "Rows and columns of small boxes used for drawing pixel-style pictures."
              },
              {
                "term": "Eraser",
                "meaning": "A tool used to remove colour from a square when a mistake is made."
              },
              {
                "term": "Colour palette",
                "meaning": "The strip of selectable colours on the side of the drawing screen."
              }
            ],
            "activities": [
              "Open the game via GCompris -> Creativity/Discovery (green dinosaur with ball icon) -> A simple drawing activity.",
              "Colour the squares to build the shape of a house using the palette on the left.",
              "Use the eraser icon at the top-left corner to remove wrongly coloured squares, then draw another picture freely."
            ],
            "coreConcepts": [
              "Grid-based (pixel) drawing",
              "Tool selection (colour swatch vs. eraser)",
              "Creative self-expression on screen"
            ],
            "sampleQuestions": [
              {
                "question": "Which tool should you click if you colour the wrong square?",
                "options": [
                  "The help question mark",
                  "The eraser icon at the top left",
                  "The home icon",
                  "The restart arrows"
                ],
                "answer": "The eraser icon at the top left",
                "hint": "Page 10 shows a red circle pointing to it with the label 'If wrong, use me.'"
              },
              {
                "question": "What picture is drawn by colouring the squares red on page 10?",
                "options": [
                  "A boat",
                  "A tree",
                  "A house",
                  "A bird"
                ],
                "answer": "A house",
                "hint": "Check the title of Chapter 2."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u1-c3",
            "chapterNumber": 3,
            "title": "Click, Click",
            "pageRange": "11-12",
            "summary": "Building on the theme of hide-and-seek, students discover a hidden bird image covered by rectangular blocks. By double-clicking (or double-tapping) each block quickly, the blocks disappear to reveal what is hiding underneath.",
            "learningOutcomes": [
              "Perform a double-click (two quick clicks) on a target area using a mouse or touchpad.",
              "Distinguish between a single click and a double click.",
              "Reveal hidden visual details step by step through repeated interaction."
            ],
            "keyVocabulary": [
              {
                "term": "Double click",
                "meaning": "Clicking the left mouse button twice quickly in the same spot."
              },
              {
                "term": "Double tap",
                "meaning": "Tapping a touch screen or touchpad twice quickly."
              },
              {
                "term": "Block",
                "meaning": "A rectangular tile hiding part of the picture underneath."
              }
            ],
            "activities": [
              "Open the game via GCompris -> Mouse & Keyboard (cat icon) -> Double tap or Double click?",
              "Click twice on each of the light-yellow blocks to uncover the hidden flying bird."
            ],
            "coreConcepts": [
              "Double-click / double-tap mouse skill",
              "Cause and effect interaction",
              "Visual prediction from partial clues"
            ],
            "sampleQuestions": [
              {
                "question": "How many times must you click each block to make it disappear?",
                "options": [
                  "Once",
                  "Twice",
                  "Three times",
                  "Four times"
                ],
                "answer": "Twice",
                "hint": "Look at the cat's speech bubble on page 12 and the '2' on the game icon."
              },
              {
                "question": "What kind of animal is hiding behind the blocks on pages 11 and 12?",
                "options": [
                  "A flying bird",
                  "A sleeping cat",
                  "A swimming fish",
                  "A running rabbit"
                ],
                "answer": "A flying bird",
                "hint": "Look closely at the brown wings visible behind the yellow tiles."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u1-c4",
            "chapterNumber": 4,
            "title": "So Many Colours!",
            "pageRange": "13-14",
            "summary": "Starting from a rainbow and a pot of green paint, children explore colours using GCompris's vocabulary game. They listen to the spoken colour name, observe the paint pot, and select the matching colour name from a list.",
            "learningOutcomes": [
              "Recognise and name common colours visually.",
              "Match spoken colour names with written words and painted images.",
              "Navigate forward between quiz items using the next arrow button."
            ],
            "keyVocabulary": [
              {
                "term": "Rainbow",
                "meaning": "A colourful arch seen in the sky with bands of different colours."
              },
              {
                "term": "Orange",
                "meaning": "A bright colour between red and yellow shown in the paint pot on page 14."
              },
              {
                "term": "Green",
                "meaning": "The colour of grass and leaves, shown in the paint pot on page 13."
              },
              {
                "term": "Vocabulary",
                "meaning": "A collection of words that students learn to read, hear, and understand."
              }
            ],
            "activities": [
              "Identify the colour inside the paint pot shown on page 13 (green).",
              "Open the game via GCompris -> Vocabulary (cow with ABC icon) -> Vocabulary -> Enrich your vocabulary -> Colour.",
              "Listen to the spoken colour name, observe the paint pot, select the correct word option, and click the forward arrow to continue."
            ],
            "coreConcepts": [
              "Colour perception and naming",
              "Audio-visual-text association",
              "Quiz navigation using buttons"
            ],
            "sampleQuestions": [
              {
                "question": "What is the colour of the paint in the pot on page 13?",
                "options": [
                  "Red",
                  "Blue",
                  "Green",
                  "Orange"
                ],
                "answer": "Green",
                "hint": "It is the same colour as the grass beneath the girl standing by the rainbow."
              },
              {
                "question": "In the game screenshot on page 14, which colour word is highlighted for the paint pot?",
                "options": [
                  "Green",
                  "Orange",
                  "Blue",
                  "Red"
                ],
                "answer": "Orange",
                "hint": "Look at the word surrounded by yellow stars."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-ict-u2",
        "unitNumber": 2,
        "unitTitle": "Counting, Directions, Logic & Words",
        "pageRange": "15-25",
        "theme": "Numeration, spatial orientation, categorisation, observation, logical colouring, and word typing",
        "overview": "Develops foundational numeracy, left-right direction sense, drag-and-drop sorting, visual difference spotting, graph colouring logic, and beginner keyboard typing using GCompris activities.",
        "chapters": [
          {
            "id": "scert-c1-ict-u2-c1",
            "chapterNumber": 5,
            "title": "Let’s Count and Colour",
            "pageRange": "15-16",
            "summary": "Children count animals in a TV race and coloured circles on the page before playing 'Count and colour the circles'. In the game, they read a target number, click the matching count of circles, and verify their answer with OK.",
            "learningOutcomes": [
              "Count small groups of objects accurately.",
              "Represent a given numeral by selecting the exact matching number of circles.",
              "Submit and check answers using the OK button."
            ],
            "keyVocabulary": [
              {
                "term": "Numeration",
                "meaning": "The section of activities focused on counting and understanding numbers."
              },
              {
                "term": "OK button",
                "meaning": "The button clicked to check whether the selected answer is correct."
              }
            ],
            "activities": [
              "Count how many animals are running in the race on the TV screen on page 15 (4).",
              "Count how many circles are coloured red at the bottom of page 15 (3).",
              "Open GCompris -> Mathematics (sheep with 123 icon) -> Numeration -> Count and colour the circles, click circles matching the shown number (e.g., 4), and click OK."
            ],
            "coreConcepts": [
              "One-to-one counting",
              "Matching numerals to quantities",
              "Answer verification"
            ],
            "sampleQuestions": [
              {
                "question": "How many animals are in the running race shown on the TV screen on page 15?",
                "options": [
                  "2",
                  "3",
                  "4",
                  "5"
                ],
                "answer": "4",
                "hint": "Count from left to right: the brown animal in orange, the chipmunk in blue, the rabbit, and the dog in green."
              },
              {
                "question": "How many circles are coloured red at the bottom of page 15?",
                "options": [
                  "1",
                  "2",
                  "3",
                  "4"
                ],
                "answer": "3",
                "hint": "There are 4 circles in total and 1 circle is still white."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u2-c2",
            "chapterNumber": 6,
            "title": "Left... Right...",
            "pageRange": "17",
            "summary": "Two children riding an elephant point in opposite directions to introduce left and right. Students play 'Find your left and right hands' by examining a hand displayed on screen and choosing the matching button.",
            "learningOutcomes": [
              "Distinguish between left and right directions.",
              "Identify whether a pictured hand is a left hand or a right hand.",
              "Select the correct label button corresponding to visual orientation."
            ],
            "keyVocabulary": [
              {
                "term": "Left",
                "meaning": "The side or direction opposite to right."
              },
              {
                "term": "Right",
                "meaning": "The side or direction opposite to left."
              }
            ],
            "activities": [
              "Observe the two children on the elephant pointing left and right.",
              "Open GCompris -> Logic/Puzzles (panda with puzzle pieces icon) -> Find your left and right hands.",
              "Look at the hand on the blackboard and click either the 'Left hand' or 'Right hand' button."
            ],
            "coreConcepts": [
              "Spatial awareness (left vs. right)",
              "Visual hand orientation",
              "Decision-making via button click"
            ],
            "sampleQuestions": [
              {
                "question": "In 'Find your left and right hands', what two choices are shown below the blackboard?",
                "options": [
                  "Up and Down",
                  "Left hand and Right hand",
                  "Top and Bottom",
                  "Front and Back"
                ],
                "answer": "Left hand and Right hand",
                "hint": "Look at the two white buttons under the hand image on page 17."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u2-c3",
            "chapterNumber": 7,
            "title": "Let’s Categorise",
            "pageRange": "18-19",
            "summary": "Using the real-life example of separating mixed fruits and vegetables into two baskets, students learn the concept of categorising. In GCompris, they practise dragging and dropping number tiles away from letters and pictures.",
            "learningOutcomes": [
              "Group objects according to shared properties (e.g., fruits vs. vegetables, numbers vs. non-numbers).",
              "Distinguish numerals from letters and pictures.",
              "Use the mouse drag-and-drop technique (click, hold, and move)."
            ],
            "keyVocabulary": [
              {
                "term": "Categorise",
                "meaning": "To sort or group similar things together."
              },
              {
                "term": "Drag and drop",
                "meaning": "Clicking, holding down the mouse button, moving the item, and releasing it in a new place."
              }
            ],
            "activities": [
              "Discuss sorting mixed fruits into the blue-rimmed basket and vegetables into the red-rimmed basket on page 18.",
              "Open GCompris -> Vocabulary (cow with ABC icon) -> Vocabulary -> Categorisation -> Numbers.",
              "Click, hold, and move only the numbers (such as 0, 2, 4, 8, 10, 12) to the target area on the right, then press OK."
            ],
            "coreConcepts": [
              "Classification and sorting",
              "Differentiating numbers from letters and images",
              "Mouse drag-and-drop control"
            ],
            "sampleQuestions": [
              {
                "question": "Which mouse action moves a number tile to the right side of the screen?",
                "options": [
                  "Double-click quickly",
                  "Click, hold, and move the mouse",
                  "Press the space bar",
                  "Right-click once"
                ],
                "answer": "Click, hold, and move the mouse",
                "hint": "Check the cat's thought bubble on page 19."
              },
              {
                "question": "Which of these items shown on page 19 is a number that belongs in the Numbers group?",
                "options": [
                  "M",
                  "S",
                  "12",
                  "Fish"
                ],
                "answer": "12",
                "hint": "Look for the digit rather than a letter or animal."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u2-c4",
            "chapterNumber": 8,
            "title": "Let’s Find Out",
            "pageRange": "20-21",
            "summary": "Students sharpen careful observation first by spotting which kitten in a framed photo matches the kitten outside the frame, then by comparing two nearly identical outdoor scenes to click on all differences in 'Photo hunter'.",
            "learningOutcomes": [
              "Compare two similar images carefully to identify visual differences.",
              "Notice missing or changed details such as animals or objects.",
              "Click directly on detected differences to record answers."
            ],
            "keyVocabulary": [
              {
                "term": "Difference",
                "meaning": "A detail that is present in one picture but changed or missing in another."
              },
              {
                "term": "Observe",
                "meaning": "To look closely and pay attention to small details."
              }
            ],
            "activities": [
              "Compare the standing kitten with the two kittens inside the photo frame on page 20 (matching the small dark spot on the upper right side of the head).",
              "Open GCompris -> Discovery/Fun (green dinosaur icon) -> Photo hunter.",
              "Click on the 3 differences between the two side-by-side tree scenes (including the missing zebra and the missing owl)."
            ],
            "coreConcepts": [
              "Visual discrimination",
              "Attention to detail",
              "Targeted clicking"
            ],
            "sampleQuestions": [
              {
                "question": "Which animal appears on the grass in the left tree picture on page 20, but is missing from the right picture?",
                "options": [
                  "A monkey",
                  "A zebra",
                  "A white rabbit",
                  "A cat"
                ],
                "answer": "A zebra",
                "hint": "Look at the striped animal standing near the monkey in the left panel."
              },
              {
                "question": "How many owls sit on the top-right branch in the left picture compared to the right picture?",
                "options": [
                  "3 in the left, 2 in the right",
                  "2 in the left, 3 in the right",
                  "1 in the left, 2 in the right",
                  "3 in both pictures"
                ],
                "answer": "3 in the left, 2 in the right",
                "hint": "Count the owls perched on the upper right branch of each panel carefully."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u2-c5",
            "chapterNumber": 9,
            "title": "Let’s Play with Colours",
            "pageRange": "22-23",
            "summary": "Building on a colourful board game, children explore the logic puzzle 'Graph Colouring'. They colour connected circles from a limited palette while following one key rule: no two circles joined by a line may share the same colour.",
            "learningOutcomes": [
              "Follow a logical constraint rule when solving puzzles.",
              "Recognise connections between nodes (circles) linked by lines.",
              "Choose distinct colours for adjacent connected circles."
            ],
            "keyVocabulary": [
              {
                "term": "Graph",
                "meaning": "A pattern made of circles (nodes) joined together by lines."
              },
              {
                "term": "Logic",
                "meaning": "Using careful thinking and rules to solve a puzzle."
              },
              {
                "term": "Connected",
                "meaning": "Joined directly together by a line."
              }
            ],
            "activities": [
              "Examine the board game and uncoloured bowtie-shaped graph on page 22.",
              "Open GCompris -> Logic (penguin with gears icon) -> Logic -> Graph Colouring.",
              "Pick a colour from the left palette and click the circles so that connected neighbours never have the same colour."
            ],
            "coreConcepts": [
              "Logical reasoning and constraint satisfaction",
              "Adjacency in graphs",
              "Colour planning"
            ],
            "sampleQuestions": [
              {
                "question": "What is the main rule of the 'Graph Colouring' game?",
                "options": [
                  "Use only one colour for everything",
                  "Do not give the same colour to connected circles next to each other",
                  "Leave the center circle empty",
                  "Only colour the outside lines"
                ],
                "answer": "Do not give the same colour to connected circles next to each other",
                "hint": "Read the highlighted rule at the bottom of page 23."
              },
              {
                "question": "In the example on page 23, the center circle is green. Can the top-right circle joined to it also be coloured green?",
                "options": [
                  "Yes",
                  "No"
                ],
                "answer": "No",
                "hint": "They are directly connected by a line, so they need different colours."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u2-c6",
            "chapterNumber": 10,
            "title": "Rain of Words",
            "pageRange": "24-25",
            "summary": "Drawing an analogy to catching tossed stones before they hit the ground, students practise beginner typing in 'Falling Words'. Simple English words drift down the screen, and learners must type each word on the keyboard before it reaches the bottom.",
            "learningOutcomes": [
              "Locate and press letter keys on the computer keyboard.",
              "Read simple three-letter English words quickly.",
              "Type complete words accurately before a visual timer runs out."
            ],
            "keyVocabulary": [
              {
                "term": "Keyboard",
                "meaning": "The input device with letter, number, and symbol keys used for typing."
              },
              {
                "term": "Type",
                "meaning": "To press keys on the keyboard to enter letters and words on screen."
              }
            ],
            "activities": [
              "Ensure GCompris is set to the English language.",
              "Open GCompris -> Vocabulary/Words (cow with ABC icon) -> Words -> Falling Words.",
              "Type words like 'bat' and 'cup' on the keyboard before they reach the ground."
            ],
            "coreConcepts": [
              "Keyboard familiarity",
              "Word recognition and spelling",
              "Hand-eye coordination and speed"
            ],
            "sampleQuestions": [
              {
                "question": "Which two falling words are shown on the game screen on page 25?",
                "options": [
                  "cat and dog",
                  "bat and cup",
                  "sun and moon",
                  "hat and pen"
                ],
                "answer": "bat and cup",
                "hint": "Look at the dark blue words floating in the sky on the left and right sides."
              },
              {
                "question": "What language setting should be chosen before playing 'Falling Words'?",
                "options": [
                  "French",
                  "English",
                  "Numbers only",
                  "No language needed"
                ],
                "answer": "English",
                "hint": "Read the instruction box next to the cat on page 25."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-ict-u3",
        "unitNumber": 3,
        "unitTitle": "Dice Counting, Arithmetic & Puzzles",
        "pageRange": "26-37",
        "theme": "Quick dot counting, addition, subtraction, ten's complement, and shadow-matching puzzles",
        "overview": "Uses playful visual contexts—Snakes and Ladders dice, mango baskets, hatching eggs, Onam countdown, and animal/train shadows—to strengthen mental arithmetic and spatial matching.",
        "chapters": [
          {
            "id": "scert-c1-ict-u3-c1",
            "chapterNumber": 11,
            "title": "How Many Dots?",
            "pageRange": "26-27",
            "summary": "Inspired by rolling dice in Snakes and Ladders, students play 'Numbers with dice'. Red dice fall toward sheep on screen, and students quickly count the dots on each die and press the matching number key on the keyboard.",
            "learningOutcomes": [
              "Recognise dot patterns on dice quickly (subitising).",
              "Associate dot counts with typed number keys on the keyboard.",
              "Respond accurately within a gentle time challenge."
            ],
            "keyVocabulary": [
              {
                "term": "Dice",
                "meaning": "Small cubes with dots on each face representing numbers from 1 to 6."
              },
              {
                "term": "Dots",
                "meaning": "Small round spots on a die that show its number value."
              }
            ],
            "activities": [
              "Count the dots on the falling red dice pictured on page 26.",
              "Open GCompris -> Mouse & Keyboard (cat icon) -> Numbers with dice.",
              "Count the dots on each falling die and type the matching number on the keyboard before it reaches the sheep."
            ],
            "coreConcepts": [
              "Dot pattern counting (subitising)",
              "Number key typing",
              "Quick visual processing"
            ],
            "sampleQuestions": [
              {
                "question": "In the game 'Numbers with dice', what do you do after counting the dots on a falling die?",
                "options": [
                  "Click the sheep",
                  "Type the matching number on the keyboard",
                  "Close the computer",
                  "Draw a square"
                ],
                "answer": "Type the matching number on the keyboard",
                "hint": "Read the cat's speech bubble on page 27."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u3-c2",
            "chapterNumber": 12,
            "title": "How Many in Total?",
            "pageRange": "28-30",
            "summary": "Combining two baskets containing 4 mangoes each introduces simple addition. Students then use 'The magician hat +' activity to count yellow stars in two rows and enter the combined total on the bottom bar of a chalkboard.",
            "learningOutcomes": [
              "Understand addition as combining two groups to find a total.",
              "Add small single-digit numbers accurately using visual models.",
              "Enter the sum by clicking star slots and confirming with OK."
            ],
            "keyVocabulary": [
              {
                "term": "Total",
                "meaning": "The whole number obtained after adding groups together."
              },
              {
                "term": "Addition (+)",
                "meaning": "Putting two or more quantities together to find how many in all."
              }
            ],
            "activities": [
              "Find the total number of mangoes when two baskets hold 4 mangoes each (4 + 4 = 8).",
              "Count the yellow stars in the two rows on page 29 (4 + 4 = 8).",
              "Open GCompris -> Mathematics (sheep with 123 icon) -> Arithmetic -> The magician hat +, click on the bottom answer row to match the total stars, and press OK."
            ],
            "coreConcepts": [
              "Concept of addition (+)",
              "Visual star-bar counting",
              "Finding the sum"
            ],
            "sampleQuestions": [
              {
                "question": "There are 4 mangoes in the girl's basket and 4 mangoes in the cat's basket. How many mangoes are there in total?",
                "options": [
                  "6",
                  "7",
                  "8",
                  "9"
                ],
                "answer": "8",
                "hint": "Count all the mangoes displayed in two rows on page 28."
              },
              {
                "question": "On page 29, the top row has 4 yellow stars and the bottom row has 4 yellow stars. How many yellow stars are there altogether?",
                "options": [
                  "4",
                  "6",
                  "8",
                  "10"
                ],
                "answer": "8",
                "hint": "Add 4 + 4."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u3-c3",
            "chapterNumber": 13,
            "title": "How Many are Left?",
            "pageRange": "31-33",
            "summary": "A story of mother birds finding 2 eggs remaining in a nest that originally had 4 introduces subtraction. In 'The magician hat -', students watch stars go under and leave the magician's hat, then count how many stars remain.",
            "learningOutcomes": [
              "Understand subtraction as taking away or finding what is left.",
              "Solve simple visual subtraction problems using eggs and stars.",
              "Count remaining items under the hat in the GCompris subtraction game."
            ],
            "keyVocabulary": [
              {
                "term": "Left",
                "meaning": "The amount that remains after some items are taken away."
              },
              {
                "term": "Subtraction (-)",
                "meaning": "Taking one quantity away from another to find the difference."
              }
            ],
            "activities": [
              "Count the eggs left in the nest on page 31 and figure out how many of the 4 eggs are gone (4 - 2 = 2).",
              "Open GCompris -> Mathematics (sheep with 123 icon) -> Arithmetic -> The magician hat -.",
              "Click on the hat to watch stars go in and out, count the stars left underneath, and enter the answer."
            ],
            "coreConcepts": [
              "Concept of subtraction (-)",
              "Comparing initial and remaining counts",
              "Interactive visual counting"
            ],
            "sampleQuestions": [
              {
                "question": "There were 4 eggs in the nest, and 2 eggs are left now. How many eggs are gone?",
                "options": [
                  "1",
                  "2",
                  "3",
                  "4"
                ],
                "answer": "2",
                "hint": "Subtract 2 from 4 (4 - 2)."
              },
              {
                "question": "In the star subtraction screen on page 33, 4 yellow stars minus 2 yellow stars leaves how many yellow stars?",
                "options": [
                  "1",
                  "2",
                  "3",
                  "4"
                ],
                "answer": "2",
                "hint": "Count the remaining yellow stars in the bottom answer bar."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u3-c4",
            "chapterNumber": 14,
            "title": "How Many More Needed to Become 10?",
            "pageRange": "34-35",
            "summary": "Inspired by counting down days from Athom to Thiruvonam during Kerala's Onam festival, learners practise finding missing numbers that add up to 10. In 'Find ten's complement', they click the correct number tile and place it inside the matching question-mark box.",
            "learningOutcomes": [
              "Identify pairs of numbers that sum to 10 (ten's complements).",
              "Solve missing-addend equations such as 1 + ? = 10.",
              "Select a number tile and place it into the correct blank box."
            ],
            "keyVocabulary": [
              {
                "term": "Ten's complement",
                "meaning": "The number needed to add to a given number to make a total of 10."
              },
              {
                "term": "Athom",
                "meaning": "The opening day of the 10-day Onam festival leading up to Thiruvonam."
              }
            ],
            "activities": [
              "Talk about counting days to reach 10 using the Onam Pookkalam scene on page 34.",
              "Open GCompris -> Mathematics (sheep with 123 icon) -> Arithmetic -> Find ten’s complement.",
              "Click a number tile (8, 9, or 7) and then click the matching question mark box to make each equation equal 10."
            ],
            "coreConcepts": [
              "Number bonds to 10",
              "Missing-addend thinking",
              "Click-and-place answer entry"
            ],
            "sampleQuestions": [
              {
                "question": "From page 35: 1 + ? = 10. Which number goes in the box?",
                "options": [
                  "7",
                  "8",
                  "9"
                ],
                "answer": "9",
                "hint": "Count up from 1 until you reach 10."
              },
              {
                "question": "From page 35: 3 + ? = 10. Which number goes in the box?",
                "options": [
                  "7",
                  "8",
                  "9"
                ],
                "answer": "7",
                "hint": "3 and 7 together make 10."
              },
              {
                "question": "From page 35: 2 + ? = 10. Which number goes in the box?",
                "options": [
                  "7",
                  "8",
                  "9"
                ],
                "answer": "8",
                "hint": "Add 8 to 2 to reach 10."
              }
            ]
          },
          {
            "id": "scert-c1-ict-u3-c5",
            "chapterNumber": 15,
            "title": "Whose Shadow?",
            "pageRange": "36-37",
            "summary": "Students match coloured animals (lion, rooster, goat, dog) and train cars to their corresponding silhouettes. In the GCompris 'Baby puzzle' game, they drag and drop each missing train piece directly onto its matching grey shadow.",
            "learningOutcomes": [
              "Recognise objects and animals purely from their outline or shadow.",
              "Match coloured pictures accurately to corresponding silhouettes.",
              "Use drag-and-drop placement to complete a puzzle picture."
            ],
            "keyVocabulary": [
              {
                "term": "Shadow",
                "meaning": "A dark outline showing the shape of an object or living thing."
              },
              {
                "term": "Puzzle",
                "meaning": "A game where separate pieces are fitted together into the right spots."
              }
            ],
            "activities": [
              "Match the lion, rooster, goat, and dog on page 36 to their correct black shadows on the right.",
              "Match the coloured train engine and block wagon on page 36 to their grey shadows underneath.",
              "Open GCompris -> Logic/Puzzles (panda with puzzle pieces icon) -> Baby puzzle, and place each train wagon onto its matching shadow."
            ],
            "coreConcepts": [
              "Shape and silhouette recognition",
              "Spatial matching",
              "Puzzle completion via drag-and-drop"
            ],
            "sampleQuestions": [
              {
                "question": "On page 36, which animal matches the topmost black shadow on the right?",
                "options": [
                  "Lion",
                  "Rooster",
                  "Goat",
                  "Dog"
                ],
                "answer": "Rooster",
                "hint": "Look for the bird outline with a comb on its head and curved tail feathers."
              },
              {
                "question": "On page 36, which coloured train piece matches the bottom-left grey shadow?",
                "options": [
                  "The flatbed wagon with coloured blocks",
                  "The red train engine"
                ],
                "answer": "The red train engine",
                "hint": "Notice the tall chimney on the left and the rounded cab roof on the right."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-eng-vol2",
    "bookTitle": "Kerala Reader ENGLISH STANDARD-1 PART-1: Honeybees",
    "subject": "English",
    "subjectId": "english",
    "medium": "English",
    "grade": 1,
    "edition": "First Edition: 2024",
    "totalPages": 96,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/Class_I/English_VolII/1-72.pdf",
    "linkedChapterId": "c1-eng-family",
    "linkedLessonId": "lesson-c1-eng-family-001",
    "units": [
      {
        "id": "scert-c1-eng-vol2-u1",
        "unitNumber": 1,
        "unitTitle": "Honk, Honk..., Toot, Toot...",
        "pageRange": "7-36",
        "theme": "Vehicles, Road Safety, Sounds, Colours, Politeness, and Teamwork",
        "overview": "This unit introduces young learners to vehicles, colours, sizes (big and small), road safety, and polite expressions such as saying sorry and thank you through a picture story about a bus and a car, a nature rhyme, and a supplementary comic story about taking responsibility for mistakes. Companion workbook references point to Beehive activities 1 to 12.",
        "chapters": [
          {
            "id": "scert-c1-eng-vol2-u1-c1",
            "chapterNumber": 1,
            "title": "Honk, Honk..., Toot, Toot...",
            "pageRange": "7-31",
            "summary": "A big blue bus with a horn and a small red car with two white lights travel on a hilly road, making honking and tooting sounds. Both vehicles begin speeding and ignore a bear police officer who shouts at them to stop. As a result, they collide—the bus loses its horn and the car loses a headlight. They angrily blame each other until the police officer explains that both are at fault. Both apologize politely. With help from a monkey who reattaches the bus's horn and a cow who fixes the car's light, the vehicles become happy again, thank the officer, and promise not to speed. The chapter concludes with a short appreciation rhyme about green trees and blue birds, followed by vocabulary and character-identification exercises.",
            "learningOutcomes": [
              "Identify and name basic vehicles (bus, car) and describe their colours and sizes (blue/big, red/small).",
              "Recognize vehicle sounds ('Honk, honk', 'Toot, toot') and parts such as horn, lights, and wheels.",
              "Understand the importance of following traffic signals and obeying police officers on the road.",
              "Use polite expressions like 'Sorry', 'Thank you', and 'Bye' in appropriate situations.",
              "Read and recognize simple familiar English words and identify characters from a picture story."
            ],
            "keyVocabulary": [
              {
                "term": "bus",
                "meaning": "A large vehicle that carries many passengers on the road",
                "malayalam": "ബസ്",
                "hindi": "बस"
              },
              {
                "term": "car",
                "meaning": "A small road vehicle with four wheels",
                "malayalam": "കാർ",
                "hindi": "कार"
              },
              {
                "term": "road",
                "meaning": "A wide path made for vehicles to travel on",
                "malayalam": "റോഡ്",
                "hindi": "सड़क"
              },
              {
                "term": "horn",
                "meaning": "A device on a vehicle that makes a warning sound",
                "malayalam": "ഹോൺ",
                "hindi": "हॉर्न"
              },
              {
                "term": "light",
                "meaning": "A lamp on the front of a vehicle to help see in the dark",
                "malayalam": "വിളക്ക്",
                "hindi": "रोशनी"
              },
              {
                "term": "fast",
                "meaning": "Moving with great speed",
                "malayalam": "വേഗത്തിൽ",
                "hindi": "तेज़"
              },
              {
                "term": "stop",
                "meaning": "To cease moving",
                "malayalam": "നിർത്തുക",
                "hindi": "रुकना"
              },
              {
                "term": "crash",
                "meaning": "To hit something loudly and forcefully",
                "malayalam": "ഇടിക്കുക",
                "hindi": "टकराना"
              },
              {
                "term": "mistake",
                "meaning": "An action or choice that is wrong",
                "malayalam": "തെറ്റ്",
                "hindi": "गलती"
              },
              {
                "term": "sorry",
                "meaning": "A polite word used to apologize for a mistake",
                "malayalam": "ക്ഷമിക്കണം",
                "hindi": "माफ़ कीजिए"
              },
              {
                "term": "police officer",
                "meaning": "A person who keeps people safe and manages traffic rules",
                "malayalam": "പോലീസ് ഉദ്യോഗസ്ഥൻ",
                "hindi": "पुलिस अधिकारी"
              },
              {
                "term": "cow",
                "meaning": "A farm animal that helps fix the car's light in the story",
                "malayalam": "പശു",
                "hindi": "गाय"
              },
              {
                "term": "monkey",
                "meaning": "An animal that helps fix the bus's horn in the story",
                "malayalam": "കുരങ്ങൻ",
                "hindi": "बंदर"
              },
              {
                "term": "ready",
                "meaning": "Prepared and fixed to work again",
                "malayalam": "തയ്യാർ",
                "hindi": "तैयार"
              },
              {
                "term": "blue",
                "meaning": "The colour of the bus and the birds in the rhyme",
                "malayalam": "നീല",
                "hindi": "नीला"
              },
              {
                "term": "red",
                "meaning": "The colour of the car",
                "malayalam": "ചുവപ്പ്",
                "hindi": "लाल"
              }
            ],
            "activities": [
              "Beehive workbook integration: Complete activities 1 to 4 (p. 7), 5 (p. 9), 6 (p. 10), 7 (p. 11), 8 (p. 13), 9 (p. 17), 10 (p. 21), 11 (p. 25), and 12 (p. 30).",
              "Oral discussion prompts throughout the story: identify colours of vehicles, predict where they are going, name other parts of a bus and car, discuss whether speeding is safe, predict what happens during the crash, and identify who helped whom.",
              "Rhyme recitation (p. 30): Sing/recite the short poem expressing happiness at seeing green trees and blue birds.",
              "Words I can read (p. 31): Draw a circle around readable words from a 30-word grid (bus, road, cow, horn, fast, ready, move, van, stop, light, sorry, jeep, crash, lorry, sing, police, bell, run, tyre, three, red, black, blue, white, one, wheel, colour, mistake, pink, slow).",
              "Characters in the story (p. 31): Put a tick mark against the characters that appear in the story (bus, police officer, cow, hen, car, jeep, mouse, duck, bear, crow, dog, rabbit, monkey, goat, cat, parrot)."
            ],
            "coreConcepts": [
              "Opposites and descriptors: big vs. small, fast vs. slow, happy vs. angry.",
              "Basic colours: blue, red, white, green, black, pink.",
              "Road safety awareness: speeding causes accidents; always listen to traffic officers.",
              "Social values: admitting mistakes, apologizing ('Sorry'), helping others, and expressing gratitude ('Thank you').",
              "Onomatopoeic sounds: 'Honk, honk' (bus horn), 'Toot, toot' (car), 'CRASH' (collision)."
            ],
            "sampleQuestions": [
              {
                "question": "What is the colour of the big bus?",
                "options": [
                  "Red",
                  "Blue",
                  "Yellow",
                  "Green"
                ],
                "answer": "Blue",
                "hint": "Look at the large vehicle shown on page 8."
              },
              {
                "question": "What is the colour of the small car?",
                "options": [
                  "Blue",
                  "Black",
                  "Red",
                  "White"
                ],
                "answer": "Red",
                "hint": "Check the vehicle shown on page 9."
              },
              {
                "question": "What fell off the bus during the crash?",
                "options": [
                  "A wheel",
                  "Its horn",
                  "A door",
                  "A window"
                ],
                "answer": "Its horn",
                "hint": "See what the bus cries out on page 20."
              },
              {
                "question": "Who helped fix the car's light?",
                "options": [
                  "The monkey",
                  "The duck",
                  "The cow",
                  "The mouse"
                ],
                "answer": "The cow",
                "hint": "Look at the animal standing near the red car on page 27."
              },
              {
                "question": "Who helped fix the bus's horn?",
                "options": [
                  "The cow",
                  "The monkey",
                  "The hen",
                  "The rooster"
                ],
                "answer": "The monkey",
                "hint": "Look at page 26 where an animal places the yellow horn back."
              },
              {
                "question": "Is running too fast on the road good?",
                "options": [
                  "Yes, always",
                  "No, it causes accidents"
                ],
                "answer": "No, it causes accidents",
                "hint": "Remember what happened when the bus and car did not stop."
              }
            ]
          },
          {
            "id": "scert-c1-eng-vol2-u1-c2",
            "chapterNumber": 2,
            "title": "Don't Repeat It",
            "pageRange": "32-36",
            "summary": "This 'Honeydrop: Read and Rejoice' comic runs alongside the Unit 1 crash. A sneaky mouse spies on a hen resting on her egg through a telescope and tries to steal the egg. The hen chases the mouse until the bus and car crash nearby, throwing the mouse off course and sending the egg rolling. Fortunately, the rooster catches the egg safely and checks with the hen if it is okay. Injured, the mouse is carried away on a stretcher by other mice. The hen scolds the rooster for his mistake; he apologizes, and she warns him not to repeat it.",
            "learningOutcomes": [
              "Follow a visual comic sequence to understand a parallel story.",
              "Recognize simple dialogue bubbles ('Oh, no!', 'Hey, stop!', 'Ouch!', 'Is it okay?', 'I am sorry.', 'Don't repeat it.').",
              "Recall object placement within story scenes by drawing the missing egg."
            ],
            "keyVocabulary": [
              {
                "term": "egg",
                "meaning": "An oval object laid by a hen",
                "malayalam": "മുട്ട",
                "hindi": "अंडा"
              },
              {
                "term": "hen",
                "meaning": "A female bird that lays eggs",
                "malayalam": "പിടക്കോഴി",
                "hindi": "मुर्गी"
              },
              {
                "term": "rooster",
                "meaning": "A male chicken",
                "malayalam": "പൂവൻകോഴി",
                "hindi": "मुर्गा"
              },
              {
                "term": "mouse",
                "meaning": "A small rodent that tries to steal the egg",
                "malayalam": "എലി",
                "hindi": "चूहा"
              },
              {
                "term": "repeat",
                "meaning": "To do something again",
                "malayalam": "ആവർത്തിക്കുക",
                "hindi": "दोहराना"
              }
            ],
            "activities": [
              "Visual comic reading (pp. 32-35): Trace how the mouse, hen, rooster, and egg connect to the main road crash.",
              "Where is the egg? (p. 36): Observe four picture panels from the story and draw the egg in the suitable place in each panel."
            ],
            "coreConcepts": [
              "Cause and effect in visual storytelling.",
              "Taking responsibility and promising not to repeat mistakes.",
              "Spatial reasoning (identifying where an object belongs in a picture)."
            ],
            "sampleQuestions": [
              {
                "question": "Who tried to take the hen's egg?",
                "options": [
                  "The monkey",
                  "The mouse",
                  "The cow",
                  "The duck"
                ],
                "answer": "The mouse",
                "hint": "Look at the small grey animal with a telescope on page 33."
              },
              {
                "question": "What did the hen tell the rooster after he said 'I am sorry'?",
                "options": [
                  "Run fast",
                  "Don't repeat it",
                  "Honk, honk",
                  "Thank you"
                ],
                "answer": "Don't repeat it",
                "hint": "It is also the title of the comic story."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-eng-vol2-u2",
        "unitNumber": 2,
        "unitTitle": "Back to Green",
        "pageRange": "37-60",
        "theme": "Nature, Family, Colours, Identity, Friendship, and Problem Solving",
        "overview": "This unit centers on birds, jungle animals, counting (first, second, third / one, two, three), colours (green and red), physical features, and teamwork. It includes the main story of Polly the parrot and her chick Ril, followed by a fun jungle comic about animals repairing and painting a car. Companion workbook references point to Beehive activities 1 to 16.",
        "chapters": [
          {
            "id": "scert-c1-eng-vol2-u2-c1",
            "chapterNumber": 1,
            "title": "Back to Green",
            "pageRange": "37-52",
            "summary": "Polly, a mother parrot living in a palm tree hollow, waits for her three eggs to hatch while her friends—an elephant, a rabbit, and a duck—check on her. One by one, the three little parrots hatch: Jil with a big beak, Dil with long legs, and Ril with a red ring around his neck. They learn to fly and play happily in the sky. When Ril flies off alone, he accidentally falls into a blue tin filled with red paint near a house. Covered in red paint, he walks home, but Jil and Dil do not recognize him because they know Ril is green. Feeling sad, Ril walks away. Soon it begins to rain, washing off all the red paint. Ril turns green again, and Polly, his siblings, and jungle friends joyfully welcome him back.",
            "learningOutcomes": [
              "Understand ordinal numbers (first, second, third) and counting (one, two, three).",
              "Describe simple physical features (big beak, long legs, red ring).",
              "Recognize the colour words 'green' and 'red' and understand colour change in the story context.",
              "Express emotions such as waiting, sadness, and joy.",
              "Read and write simple words using a given word bank."
            ],
            "keyVocabulary": [
              {
                "term": "parrot",
                "meaning": "A green bird with a curved beak",
                "malayalam": "തത്ത",
                "hindi": "तोता"
              },
              {
                "term": "chicks",
                "meaning": "Baby birds just hatched from eggs",
                "malayalam": "പക്ഷിക്കുഞ്ഞുങ്ങൾ",
                "hindi": "चूज़े"
              },
              {
                "term": "beak",
                "meaning": "The hard, pointed mouth part of a bird",
                "malayalam": "ചുണ്ട്",
                "hindi": "चोंच"
              },
              {
                "term": "long",
                "meaning": "Having great length, like Dil's legs",
                "malayalam": "നീളമുള്ള",
                "hindi": "लंबा"
              },
              {
                "term": "ring",
                "meaning": "A circular band around Ril's neck",
                "malayalam": "വളയം",
                "hindi": "छल्ला"
              },
              {
                "term": "fly",
                "meaning": "To move through the air using wings",
                "malayalam": "പറക്കുക",
                "hindi": "उड़ना"
              },
              {
                "term": "sky",
                "meaning": "The open space above the earth",
                "malayalam": "ആകാശം",
                "hindi": "आसमान"
              },
              {
                "term": "paint",
                "meaning": "A coloured liquid used for colouring surfaces",
                "malayalam": "പെയിന്റ്",
                "hindi": "रंग"
              },
              {
                "term": "green",
                "meaning": "The natural colour of Polly and her chicks",
                "malayalam": "പച്ച",
                "hindi": "हरा"
              },
              {
                "term": "friends",
                "meaning": "Animals who care for and play with one another",
                "malayalam": "സുഹൃത്തുക്കൾ",
                "hindi": "दोस्त"
              },
              {
                "term": "next",
                "meaning": "Coming immediately after",
                "malayalam": "അടുത്തത്",
                "hindi": "अगला"
              },
              {
                "term": "open",
                "meaning": "To uncover or lift (like opening eyes)",
                "malayalam": "തുറക്കുക",
                "hindi": "खोलना"
              },
              {
                "term": "again",
                "meaning": "One more time, as before",
                "malayalam": "വീണ്ടും",
                "hindi": "फिर से"
              },
              {
                "term": "rain",
                "meaning": "Water falling in drops from clouds",
                "malayalam": "മഴ",
                "hindi": "बारिश"
              }
            ],
            "activities": [
              "Beehive workbook integration: Complete activities 1 to 4 (p. 37), 5 (p. 38), 6-7 (p. 39), 8-9 (p. 41), 10 (p. 42), 11 (p. 43), 12 (p. 45), 13 (p. 47), 14 (p. 49), and 15-16 (p. 51).",
              "Short rhyme recitation: Recite the hatching rhyme about the three little parrots (p. 41) and the flying rhyme about Jil, Dil, and Ril (p. 43).",
              "Oral prediction questions: Discuss where Polly's friends are, whether they will wait, whether Ril can get out of the tin, what Jil and Dil will say, and what will happen when it rains.",
              "Can you write the missing words? (p. 52): Compare the 10-word list (parrot, friends, long, open, next, fly, sky, paint, green, again) with the 7 filled bee signs (again, parrot, fly, next, friends, open, green) and write the 3 missing words (long, sky, paint) on the blank signs."
            ],
            "coreConcepts": [
              "Sequence and ordinal numbers: first, second, third.",
              "Descriptive observation: distinguishing characters by traits (big beak, long legs, red ring).",
              "Natural phenomenon: rain washes away wet paint.",
              "Empathy and belonging: feelings of being left out and joy when reunited."
            ],
            "sampleQuestions": [
              {
                "question": "How many eggs did Polly have?",
                "options": [
                  "Two",
                  "Three",
                  "Four",
                  "Five"
                ],
                "answer": "Three",
                "hint": "Count the eggs on page 38 and page 40."
              },
              {
                "question": "Which little parrot has a red ring around the neck?",
                "options": [
                  "Jil",
                  "Dil",
                  "Ril"
                ],
                "answer": "Ril",
                "hint": "Check the introduction on page 42."
              },
              {
                "question": "What did Ril fall into?",
                "options": [
                  "A pond of water",
                  "A tin of red paint",
                  "A basket of flowers",
                  "A hole in the tree"
                ],
                "answer": "A tin of red paint",
                "hint": "Look at page 46."
              },
              {
                "question": "What helped Ril become green again?",
                "options": [
                  "The wind",
                  "The rain",
                  "The sun",
                  "Red paint"
                ],
                "answer": "The rain",
                "hint": "Look at page 50."
              },
              {
                "question": "Which three words are missing from the bee signs on page 52?",
                "options": [
                  "parrot, fly, green",
                  "long, sky, paint",
                  "again, next, open"
                ],
                "answer": "long, sky, paint",
                "hint": "Cross out the words already written on the bee signs from the box."
              }
            ]
          },
          {
            "id": "scert-c1-eng-vol2-u2-c2",
            "chapterNumber": 2,
            "title": "A Jungle Ride",
            "pageRange": "53-60",
            "summary": "In this 'Honeydrop: Read and Rejoice' story, a bear walking in the jungle discovers a broken car hidden in the bushes. It has no wheels, lights, or horn. A fox cannot tell what it is, so an elephant identifies it as a car. The elephant takes the problem to Monkey's Workshop, and the monkey carries oil and a toolbox on the elephant's back to repair it. Once the car is fixed, the elephant offers to paint it, and two green parrots fly in carrying buckets of red paint. After the elephant paints the car nicely, the bear, monkey, fox, giraffe, and birds hop in for a joyful jungle ride while the elephant runs behind wanting to join.",
            "learningOutcomes": [
              "Read and understand short dialogue exchanges in a comic format.",
              "Match spoken dialogue lines to the correct animal characters.",
              "Appreciate teamwork and helping skills among different friends."
            ],
            "keyVocabulary": [
              {
                "term": "jungle",
                "meaning": "A dense forest where wild animals live",
                "malayalam": "കാട്",
                "hindi": "जंगल"
              },
              {
                "term": "bear",
                "meaning": "A large furry animal that finds the car",
                "malayalam": "കരടി",
                "hindi": "भालू"
              },
              {
                "term": "fox",
                "meaning": "A small wild animal with a bushy tail",
                "malayalam": "കുറുക്കൻ",
                "hindi": "लोमड़ी"
              },
              {
                "term": "elephant",
                "meaning": "A very large grey animal with a trunk",
                "malayalam": "ആന",
                "hindi": "हाथी"
              },
              {
                "term": "repair",
                "meaning": "To fix something that is broken",
                "malayalam": "നന്നാക്കുക",
                "hindi": "मरम्मत करना"
              },
              {
                "term": "workshop",
                "meaning": "A place where machines and vehicles are fixed",
                "malayalam": "വർക്ക്ഷോപ്പ്",
                "hindi": "कार्यशाला"
              }
            ],
            "activities": [
              "Comic reading (pp. 53-60): Read the dialogues aloud in groups as different jungle animals.",
              "Who said what? (p. 60): Connect five dialogue clouds ('Here is the paint.', 'Can you repair the car?', 'You paint well.', 'The car is ready.', 'Where is the paint?') to the matching character pictures (fox, monkey, bear, parrots, elephant). An example line connects the parrots to 'Here is the paint.'."
            ],
            "coreConcepts": [
              "Collaboration: different friends bring different skills (mechanic, painter, helpers).",
              "Problem solving: identifying missing parts (wheels, lights, horn) and fixing them."
            ],
            "sampleQuestions": [
              {
                "question": "Who repaired the broken car?",
                "options": [
                  "The bear",
                  "The fox",
                  "The monkey",
                  "The giraffe"
                ],
                "answer": "The monkey",
                "hint": "Look at the workshop sign on page 56."
              },
              {
                "question": "Who brought the red paint?",
                "options": [
                  "Two green parrots",
                  "Two mice",
                  "The elephant",
                  "The fox"
                ],
                "answer": "Two green parrots",
                "hint": "Look at the bottom picture on page 58."
              },
              {
                "question": "Who said 'You paint well.'?",
                "options": [
                  "The elephant",
                  "The bear",
                  "The monkey",
                  "The parrots"
                ],
                "answer": "The bear",
                "hint": "Look at the top picture on page 59."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-eng-vol2-u3",
        "unitNumber": 3,
        "unitTitle": "Meow",
        "pageRange": "61-92",
        "theme": "Animals, Animal Sounds, Curiosity, Home & Garden Locations, and Self-Expression",
        "overview": "This unit develops listening and spatial vocabulary (on, under, near, around) through a humorous mystery story about a puppy searching for the source of a 'Meow!' sound, encountering various animals and their sounds. The unit concludes with a cheerful self-introduction story by Mothy, the baby elephant. Companion workbook references point to Beehive activities 1 to 25.",
        "chapters": [
          {
            "id": "scert-c1-eng-vol2-u3-c1",
            "chapterNumber": 1,
            "title": "Meow",
            "pageRange": "61-84",
            "summary": "A puppy sleeping on a mat hears 'Meow!' and sets out to discover who made the sound. Unbeknownst to him, a striped cat is playfully hiding in different spots nearby—behind a curtain, on the bed, on a table, on the kennel roof, and behind reeds by a pond. The puppy checks under the bed and table, climbs to look out the window, and questions a rooster ('Cock-A-Doodle-Doo!'), an angry dog inside a kennel ('Bow, wow!'), a honeybee on a flower ('Zz-zz-zz...', which stings his nose), and a frog by the pond ('Croak-croak'). Wet and sad after jumping into the pond to escape the bee, he returns to his mat inside the house. Hearing 'Meow!' again, he finally spots a fat cat on the table. After barking at her, the cat arches her back, hisses, scratches his ear, and dashes away. The puppy lies back down on his mat and falls asleep, finally knowing who said 'Meow'.",
            "learningOutcomes": [
              "Match common animals and insects to their characteristic sounds (cat-meow, dog-bow wow, rooster-cock-a-doodle-doo, honeybee-buzz, frog-croak).",
              "Use basic prepositions of place (on, under, near, in, around) accurately.",
              "Follow a narrative sequence of places searched by the puppy.",
              "Read and copy 14 unit vocabulary words."
            ],
            "keyVocabulary": [
              {
                "term": "sleep",
                "meaning": "To rest with eyes closed",
                "malayalam": "ഉറങ്ങുക",
                "hindi": "सोना"
              },
              {
                "term": "near",
                "meaning": "Close by in distance",
                "malayalam": "അടുത്ത്",
                "hindi": "पास"
              },
              {
                "term": "around",
                "meaning": "On all sides of a place",
                "malayalam": "ചുറ്റും",
                "hindi": "चारों ओर"
              },
              {
                "term": "nobody",
                "meaning": "No person or animal at all",
                "malayalam": "ആരും ഇല്ല",
                "hindi": "कोई नहीं"
              },
              {
                "term": "wet",
                "meaning": "Covered with water",
                "malayalam": "നനഞ്ഞ",
                "hindi": "गीला"
              },
              {
                "term": "under",
                "meaning": "Directly below something",
                "malayalam": "താഴെ",
                "hindi": "नीचे"
              },
              {
                "term": "window",
                "meaning": "An opening in a wall to look outside",
                "malayalam": "ജനൽ",
                "hindi": "खिड़की"
              },
              {
                "term": "yard",
                "meaning": "The open ground just outside a house",
                "malayalam": "മുറ്റം",
                "hindi": "आँगन"
              },
              {
                "term": "kennel",
                "meaning": "A small shelter or house for a dog",
                "malayalam": "നായ്ക്കൂട്",
                "hindi": "कुत्ताघर"
              },
              {
                "term": "flower",
                "meaning": "The colourful blossom of a plant",
                "malayalam": "പൂവ്",
                "hindi": "फूल"
              },
              {
                "term": "stung",
                "meaning": "Pricked painfully by an insect like a bee",
                "malayalam": "കുത്തി",
                "hindi": "डंक मारा"
              },
              {
                "term": "garden",
                "meaning": "An outdoor space with plants and flowers",
                "malayalam": "പൂന്തോട്ടം",
                "hindi": "बगीचा"
              },
              {
                "term": "scratch",
                "meaning": "To mark or hurt with sharp claws",
                "malayalam": "മാന്തുക",
                "hindi": "खरोंचना"
              },
              {
                "term": "rooster",
                "meaning": "A male chicken that crows in the yard",
                "malayalam": "പൂവൻകോഴി",
                "hindi": "मुर्गा"
              }
            ],
            "activities": [
              "Beehive workbook integration: Complete activities 1 to 12 (p. 61), 13 (p. 63), 14 (p. 65), 15 (p. 67), 16-17 (p. 69), 18-19 (p. 71), 19 (p. 72), 20 (p. 74), 21 (p. 76), 22 (p. 77), 23 (p. 79), 24 (p. 82), and 25 (p. 83).",
              "Spot the hidden cat: On multiple story pages (pp. 62, 65, 66, 70, 71, 72, 75), locate where the striped cat is hiding from the puppy.",
              "Oral comprehension prompts: Predict what the puppy will see, why the dog got angry, why the honeybee chased the puppy, and what happens when the puppy finds the cat.",
              "How many words can you read? (p. 84): Read the 14 words held by bees (sleep, near, around, nobody, wet, under, window, yard, kennel, flower, stung, garden, scratch, rooster) and write them into the large box below."
            ],
            "coreConcepts": [
              "Animal sounds: Meow (cat), Bow-wow (dog), Cock-a-doodle-doo (rooster), Zz-zz-zz (honeybee), Croak-croak (frog), Shh/Frr (angry cat).",
              "Prepositions of location: on the mat, near the sofa, under the bed, under the table, onto the window, in the kennel, on a flower, into a pond.",
              "Emotional expressions: afraid, angry, sad, sleepy."
            ],
            "sampleQuestions": [
              {
                "question": "Where was the puppy sleeping at the start of the story?",
                "options": [
                  "Inside the kennel",
                  "On a mat near the sofa",
                  "In the garden",
                  "Under the table"
                ],
                "answer": "On a mat near the sofa",
                "hint": "Read the opening lines on page 62."
              },
              {
                "question": "What sound does the rooster make?",
                "options": [
                  "Croak-croak",
                  "Bow, wow!",
                  "Cock-A-Doodle-Doo!",
                  "Meow!"
                ],
                "answer": "Cock-A-Doodle-Doo!",
                "hint": "Check page 68."
              },
              {
                "question": "Why did the puppy jump into the pond?",
                "options": [
                  "To play with the frog",
                  "To escape the honeybee",
                  "To wash the cat",
                  "To drink water"
                ],
                "answer": "To escape the honeybee",
                "hint": "See what chased and stung the puppy on page 74."
              },
              {
                "question": "Where did the puppy finally see the fat cat?",
                "options": [
                  "Under the bed",
                  "In the kennel",
                  "On the table",
                  "In the pond"
                ],
                "answer": "On the table",
                "hint": "Look at page 79."
              },
              {
                "question": "What sound does a frog make?",
                "options": [
                  "Buzz",
                  "Croak-croak",
                  "Meow",
                  "Bow, wow"
                ],
                "answer": "Croak-croak",
                "hint": "Read page 76."
              }
            ]
          },
          {
            "id": "scert-c1-eng-vol2-u3-c2",
            "chapterNumber": 2,
            "title": "Mothy, the Baby Elephant",
            "pageRange": "85-92",
            "summary": "This 'Honeydrop: Read and Rejoice' story features a cheerful baby elephant named Mothy introducing himself and his favourite things. He talks about his parrot friend, playing with a colourful ball, receiving a big uncoloured ball for learners to colour, holding his rainbow umbrella in the rain, playing the guitar, singing songs with headphones and a microphone, bathing in paint colours, spraying bright colours on a brick wall, enjoying sweet flowers from his mother, and wishing everyone goodnight before falling asleep.",
            "learningOutcomes": [
              "Read simple first-person 'I am...', 'I have...', 'I like...', and 'I can...' sentences.",
              "Identify everyday objects and hobbies (ball, umbrella, guitar, songs, flowers, painting).",
              "Develop fine motor skills and creativity through a colouring activity."
            ],
            "keyVocabulary": [
              {
                "term": "umbrella",
                "meaning": "A folding canopy used to protect from rain",
                "malayalam": "കുട",
                "hindi": "छाता"
              },
              {
                "term": "guitar",
                "meaning": "A stringed musical instrument",
                "malayalam": "ഗിറ്റാർ",
                "hindi": "गिटार"
              },
              {
                "term": "ball",
                "meaning": "A round toy used for playing games",
                "malayalam": "പന്ത്",
                "hindi": "गेंद"
              },
              {
                "term": "flowers",
                "meaning": "Sweet-smelling colourful blossoms",
                "malayalam": "പൂക്കൾ",
                "hindi": "फूल"
              },
              {
                "term": "colours",
                "meaning": "Different shades like red, yellow, blue, and green",
                "malayalam": "നിറങ്ങൾ",
                "hindi": "रंग"
              },
              {
                "term": "sleepy",
                "meaning": "Feeling ready to go to sleep",
                "malayalam": "ഉറക്കം വരുന്നത്",
                "hindi": "नींद आने वाला"
              }
            ],
            "activities": [
              "Read-aloud self-introduction practice: Model introducing oneself using Mothy's sentence patterns ('I am...', 'I have...', 'I like...', 'I can...').",
              "Colour the ball (p. 88): Colour the large striped ball that Mothy sits on."
            ],
            "coreConcepts": [
              "Simple present sentence structures: 'I am', 'I have', 'I love', 'I like', 'I can'.",
              "Hobbies and leisure activities: music, painting, playing, enjoying nature.",
              "Polite bedtime greeting: 'Goodnight dears!'."
            ],
            "sampleQuestions": [
              {
                "question": "Who is Mothy's friend shown sitting on his head?",
                "options": [
                  "A cat",
                  "A parrot",
                  "A mouse",
                  "A rooster"
                ],
                "answer": "A parrot",
                "hint": "Look at page 86."
              },
              {
                "question": "What musical instrument does Mothy play?",
                "options": [
                  "A drum",
                  "A guitar",
                  "A flute",
                  "A piano"
                ],
                "answer": "A guitar",
                "hint": "Check the bottom picture on page 89."
              },
              {
                "question": "Who gave Mothy the sweet flowers?",
                "options": [
                  "His friend",
                  "His mother",
                  "The monkey",
                  "The bear"
                ],
                "answer": "His mother",
                "hint": "Read the top text on page 92."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-eng-vol2-u4",
        "unitNumber": 4,
        "unitTitle": "English Alphabet (Reference & Activity)",
        "pageRange": "93-94",
        "theme": "Alphabet Recognition and Case Matching",
        "overview": "An end-of-book reference chart showing all 26 English capital and small letters, followed by an engaging train-themed worksheet to fill in missing uppercase and lowercase letters. (Note: Not listed as a numbered unit in the Table of Contents; placed between Unit 3 and the back-matter constitutional/rights pages.)",
        "chapters": [
          {
            "id": "scert-c1-eng-vol2-u4-c1",
            "chapterNumber": 1,
            "title": "English Alphabet & Write the missing letters",
            "pageRange": "93-94",
            "summary": "Page 93 presents the complete English Alphabet chart neatly divided into 'Capital letters' (A-Z) and 'Small letters' (a-z). Page 94 features an illustrated alphabet train departing from 'SCHOOL JUNCTION' with 26 carriages representing A a through Z z, where learners must write the missing capital or small letters on the blank panels.",
            "learningOutcomes": [
              "Recognize and recite all 26 letters of the English alphabet in sequence.",
              "Distinguish between capital (uppercase) and small (lowercase) letter forms.",
              "Correctly write missing matching capital or small letters."
            ],
            "keyVocabulary": [
              {
                "term": "capital letters",
                "meaning": "Uppercase forms of the alphabet (A-Z)",
                "malayalam": "വലിയക്ഷരങ്ങൾ",
                "hindi": "बड़े अक्षर"
              },
              {
                "term": "small letters",
                "meaning": "Lowercase forms of the alphabet (a-z)",
                "malayalam": "ചെറിയക്ഷരങ്ങൾ",
                "hindi": "छोटे अक्षर"
              }
            ],
            "activities": [
              "Alphabet chart reading (p. 93): Point to and read aloud Capital letters (A-Z) and Small letters (a-z).",
              "Write the missing letters (p. 94): Complete the alphabet train carriages from Aa to Zz by filling in the missing partner letters (missing: c, D, F, g, i, J, K, l, m, N, o, p, q, s, T, u, v, w, X, Y, z; already given completely: Aa, Bb, Ee, Hh, Rr)."
            ],
            "coreConcepts": [
              "Alphabetical order from A to Z.",
              "Uppercase-to-lowercase letter correspondence."
            ],
            "sampleQuestions": [
              {
                "question": "Which small letter is missing next to 'C' on the alphabet train?",
                "options": [
                  "b",
                  "c",
                  "d",
                  "e"
                ],
                "answer": "c",
                "hint": "Check the third carriage after B b on page 94."
              },
              {
                "question": "Which capital letter is missing before 'd' on the alphabet train?",
                "options": [
                  "B",
                  "C",
                  "D",
                  "E"
                ],
                "answer": "D",
                "hint": "Match the small letter 'd' to its capital form using page 93."
              },
              {
                "question": "Which carriage pair is already completely filled in on page 94?",
                "options": [
                  "C c",
                  "E e",
                  "G g",
                  "Z z"
                ],
                "answer": "E e",
                "hint": "Look at the red carriage right after 'd' on page 94."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-eng-honeybees",
    "bookTitle": "Kerala Reader English Standard-1 Part-2 (Honeybees)",
    "subject": "English",
    "subjectId": "english",
    "medium": "English",
    "grade": 1,
    "edition": "First Edition: 2024",
    "totalPages": 64,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/PARTII/STD1/04_ENGLISH%20(Honeybees)-1-PART-2.pdf",
    "linkedChapterId": "c1-scert-honeybees",
    "linkedLessonId": "lesson-c1-eng-honeybees-001",
    "units": [
      {
        "id": "scert-c1-eng-honeybees-u1",
        "unitNumber": 4,
        "unitTitle": "The Team RAIN",
        "pageRange": "103-128",
        "theme": "Friendship, nature, imagination, outdoor play, and animal abilities",
        "overview": "This unit celebrates friendship, teamwork, and the joy of exploring nature through four friends—Ritu, Ami, Ima, and Nilu—collectively called Team RAIN. It also includes the Honeydrop supplementary story 'Who Can Fly?', introducing children to how different animals move.",
        "chapters": [
          {
            "id": "scert-c1-eng-honeybees-u1-c1",
            "chapterNumber": 1,
            "title": "The Team RAIN",
            "pageRange": "103-120",
            "summary": "Four close friends—Ritu, Ami, Ima, and Nilu—form Team RAIN, named from the first letters of their names. Together they walk, play and dance in the rain, chase butterflies, ride a shared bicycle over roads and grass, fly kites marked R-A-I-N, and climb a mango tree. From the tree they spot a rainbow over a hilltop and imagine climbing up to reach it as a colourful ring in the sky. When they swing on the imaginary ring, it snaps and the fallen rainbow pieces magically transform into bright flowers covering the valley.",
            "learningOutcomes": [
              "Introduce oneself and friends using simple sentences like 'I am...' and 'Here is...'.",
              "Identify and use action words related to play and movement (walk, play, dance, chase, ride, climb, jump, swing, sing).",
              "Recognize colours and common nature vocabulary (rain, butterfly, sun, mango, hill, rainbow, valley, flowers).",
              "Understand basic comparative concepts such as higher and highest using the kite scene.",
              "Recite simple action rhymes with rhythm and enjoyment.",
              "Name familiar pictures and connect spoken words to written labels."
            ],
            "keyVocabulary": [
              {
                "term": "friends",
                "meaning": "People who like each other and enjoy spending time together",
                "malayalam": "സുഹൃത്തുക്കൾ",
                "hindi": "दोस्त"
              },
              {
                "term": "rain",
                "meaning": "Drops of water falling from clouds in the sky",
                "malayalam": "മഴ",
                "hindi": "बारिश"
              },
              {
                "term": "butterfly",
                "meaning": "A colourful flying insect with large wings",
                "malayalam": "ചിത്രശലഭം",
                "hindi": "तितली"
              },
              {
                "term": "bicycle",
                "meaning": "A two-wheeled vehicle moved by pedaling",
                "malayalam": "സൈക്കിൾ",
                "hindi": "साइकिल"
              },
              {
                "term": "kite",
                "meaning": "A light toy with a frame flown in the wind on a string",
                "malayalam": "പട്ടം",
                "hindi": "पतंग"
              },
              {
                "term": "mango",
                "meaning": "A sweet tropical fruit that grows on trees",
                "malayalam": "മാങ്ങ",
                "hindi": "आम"
              },
              {
                "term": "rainbow",
                "meaning": "A colourful curved band seen in the sky when sun shines through rain",
                "malayalam": "മഴവില്ല്",
                "hindi": "इंद्रधनुष"
              },
              {
                "term": "circle",
                "meaning": "A completely round shape like a ring",
                "malayalam": "വൃത്തം",
                "hindi": "वृत्त"
              },
              {
                "term": "flowers",
                "meaning": "Bright, colourful parts of plants that bloom",
                "malayalam": "പൂക്കൾ",
                "hindi": "फूल"
              },
              {
                "term": "valley",
                "meaning": "Low land lying between hills or mountains",
                "malayalam": "താഴ്‌വര",
                "hindi": "घाटी"
              }
            ],
            "activities": [
              "Name the pictures (p. 120): Identify and write the names of six pictures—kite, sun, bicycle, rainbow, flowers, and tree.",
              "Interactive textbook prompts: Discuss friendship, playing in the rain, chasing butterflies in the garden, riding a bicycle, and singing while swinging.",
              "Height comparison task (p. 109): Observe the four kites labeled R, A, I, and N to find whose kite is flying highest.",
              "Choral recitation and action singing: Act out the hilltop rainbow rhyme (p. 113) and the swinging ring rhyme (p. 116).",
              "Companion workbook tasks: Complete Beehive Activities 1 to 21 referenced across pages 103-119."
            ],
            "coreConcepts": [
              "Acronym formation: R (Ritu), A (Ami), I (Ima), N (Nilu) = RAIN",
              "Simple self-introduction and team identity",
              "Action verbs for outdoor play",
              "Shapes and colours (circle/ring, rainbow colours)",
              "Rhyming word pairs (ring-swing-sing-thing)",
              "Imaginative storytelling connecting sky phenomena to nature"
            ],
            "sampleQuestions": [
              {
                "question": "Who are the four friends in Team RAIN?",
                "options": [
                  "Ritu, Ami, Ima, and Nilu",
                  "Rani, Anu, Isha, and Neethu",
                  "Raju, Arun, Iqbal, and Nivin",
                  "Ritu, Zia, Tinu, and Ami"
                ],
                "answer": "Ritu, Ami, Ima, and Nilu",
                "hint": "Look at the first letter of each friend's name."
              },
              {
                "question": "Whose kite is flying highest on page 109?",
                "options": [
                  "Ami's kite (A)",
                  "Ritu's kite (R)",
                  "Ima's kite (I)",
                  "Nilu's kite (N)"
                ],
                "answer": "Ami's kite (A)",
                "hint": "Look at the brown kite nearest to the top of the sky."
              },
              {
                "question": "What did the fallen rainbow pieces turn into?",
                "options": [
                  "Flowers",
                  "Mangoes",
                  "Kites",
                  "Butterflies"
                ],
                "answer": "Flowers",
                "hint": "They filled the valley and made it colourful."
              }
            ]
          },
          {
            "id": "scert-c1-eng-honeybees-u1-c2",
            "chapterNumber": 2,
            "title": "Who Can Fly?",
            "pageRange": "121-128",
            "summary": "In this 'Honeydrop - Read and Rejoice' story, Baby Sparrow sees children flying colourful kites and asks Mamma Sparrow to make one. Together they make a red kite with blue wings and a yellow tail. While Baby Sparrow is flying it, a gust of wind snaps the string and traps the kite on a tree branch. Baby Sparrow asks a cow, a rat snake, a rabbit, and fishes for help, learning that each animal moves differently (walk, crawl, hop, swim) and cannot fly. Finally, Mamma Sparrow flies up, retrieves the kite, and inspires Baby Sparrow to look forward to flying one day.",
            "learningOutcomes": [
              "Read and enjoy a simple illustrated story about animals and their movements.",
              "Match animals with their characteristic movements: cow (walk), rat snake (crawl), rabbit (hop), fish (swim), bird (fly).",
              "Use 'I can...' and 'I can't...' to express abilities accurately.",
              "Identify colours used to describe objects (red, blue, yellow, green).",
              "Complete simple dialogue bubbles based on story comprehension."
            ],
            "keyVocabulary": [
              {
                "term": "fly",
                "meaning": "To move through the air using wings",
                "malayalam": "പറക്കുക",
                "hindi": "उड़ना"
              },
              {
                "term": "walk",
                "meaning": "To move along on foot at a regular pace",
                "malayalam": "നടക്കുക",
                "hindi": "चलना"
              },
              {
                "term": "crawl",
                "meaning": "To move slowly along the ground close to the surface",
                "malayalam": "ഇഴയുക",
                "hindi": "रेंगना"
              },
              {
                "term": "hop",
                "meaning": "To move forward by small jumps",
                "malayalam": "ചാടി നീങ്ങുക",
                "hindi": "कूदना"
              },
              {
                "term": "swim",
                "meaning": "To move through water",
                "malayalam": "നീന്തുക",
                "hindi": "तैरना"
              },
              {
                "term": "branch",
                "meaning": "A wooden arm growing out from a tree trunk",
                "malayalam": "മരക്കൊമ്പ്",
                "hindi": "डाली"
              },
              {
                "term": "wind",
                "meaning": "Moving air outdoors",
                "malayalam": "കാറ്റ്",
                "hindi": "हवा"
              },
              {
                "term": "snap",
                "meaning": "To break suddenly with a sharp sound",
                "malayalam": "പൊട്ടുക",
                "hindi": "टूट जाना"
              }
            ],
            "activities": [
              "Complete the dialogues (p. 128): Fill in the speech bubbles for the rat snake ('I can only crawl.'), fish ('I can't fly. I can swim.'), and rabbit ('I can't fly. I can only hop.').",
              "Role-play: Enact Baby Sparrow asking different animal friends for help retrieving the kite.",
              "Oral discussion: Talk about other animals and how they move (can/cannot fly)."
            ],
            "coreConcepts": [
              "Animal locomotion (walk, crawl, hop, swim, fly)",
              "Expressing ability and inability with 'can' and 'can't'",
              "Descriptive colour phrases (red kite, blue wings, yellow tail)",
              "Family care and hopeful encouragement"
            ],
            "sampleQuestions": [
              {
                "question": "Which animal in the story said, 'I can only crawl'?",
                "options": [
                  "Rat snake",
                  "Cow",
                  "Rabbit",
                  "Fish"
                ],
                "answer": "Rat snake",
                "hint": "This long animal has no legs and moves along the ground."
              },
              {
                "question": "Who got Baby Sparrow's kite back from the tree?",
                "options": [
                  "Mamma Sparrow",
                  "The cow",
                  "The rabbit",
                  "The fishes"
                ],
                "answer": "Mamma Sparrow",
                "hint": "She is the one in the story who can fly."
              },
              {
                "question": "Complete the rabbit's dialogue: 'I can't fly. I can only _____.'",
                "options": [
                  "hop",
                  "swim",
                  "crawl",
                  "fly"
                ],
                "answer": "hop",
                "hint": "Think about how rabbits move across the grass."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-eng-honeybees-u2",
        "unitNumber": 5,
        "unitTitle": "Robo the Robot",
        "pageRange": "129-158",
        "theme": "Helpfulness, technology in daily life, empathy, inclusion, cleanliness, and colour choices",
        "overview": "This unit centers on Zia and her kind, shape-shifting robot friend Robo, highlighting problem-solving, environmental cleanliness, and empathy for a boy who uses a walker. It includes the poem 'MY ROBOT' and concludes with the Honeydrop supplementary story 'New Blue Shoes', reinforcing colour recognition and shopping dialogues.",
        "chapters": [
          {
            "id": "scert-c1-eng-honeybees-u2-c1",
            "chapterNumber": 1,
            "title": "Robo the Robot",
            "pageRange": "129-145, 147",
            "summary": "Zia has a clever and helpful robot named Robo. When Zia's mother loses the key to the shelf, Robo scans and shows on its screen that the key is in the dustbin. During a walk in the city, rain starts and Robo turns into a giant colourful umbrella to shield Zia. Later a crow takes Zia's purple cap onto a mango tree, and Robo stretches its hands long to pull the branch down. When strong wind blows the cap away to the city park, Robo grows big and flies Zia there. At the park, Robo throws litter into a 'USE ME' bin while Zia meets a boy sitting on a bench with his walker who returns her cap. Seeing he cannot walk around easily, Robo transforms into a wheelchair so they can all play together. Touched by his happiness, Zia puts her cap on his head and generously lets Robo stay with him as his helper.",
            "learningOutcomes": [
              "Comprehend a multi-event narrative involving problem-solving and kindness.",
              "Appreciate empathy, inclusion, and helping people with mobility needs.",
              "Practice good civic habits such as putting litter in a dustbin ('USE ME').",
              "Use polite requests and responses ('please', 'thank you', 'sorry', 'just a minute').",
              "Match descriptive action sentences to corresponding story illustrations.",
              "Recognize sound words (onomatopoeia) such as click-clack, beep-beep, boom, zoop, whirr, and zoom."
            ],
            "keyVocabulary": [
              {
                "term": "robot",
                "meaning": "A smart machine built to perform helpful tasks",
                "malayalam": "റോബോട്ട്",
                "hindi": "रोबोट"
              },
              {
                "term": "key",
                "meaning": "A small metal tool used to lock or unlock a door or shelf",
                "malayalam": "താക്കോൽ",
                "hindi": "चाबी"
              },
              {
                "term": "dustbin",
                "meaning": "A container for throwing away waste and litter",
                "malayalam": "ചവറ്റുകുട്ട",
                "hindi": "कूड़ेदान"
              },
              {
                "term": "umbrella",
                "meaning": "A folding cover carried to protect against rain or sun",
                "malayalam": "കുട",
                "hindi": "छाता"
              },
              {
                "term": "crow",
                "meaning": "A common black bird",
                "malayalam": "കാക്ക",
                "hindi": "कौआ"
              },
              {
                "term": "cap",
                "meaning": "A soft hat worn on the head",
                "malayalam": "തൊപ്പി",
                "hindi": "टोपी"
              },
              {
                "term": "walker",
                "meaning": "A light frame that helps a person walk safely",
                "malayalam": "വോക്കർ",
                "hindi": "वॉकर"
              },
              {
                "term": "wheelchair",
                "meaning": "A chair with wheels used by someone who has difficulty walking",
                "malayalam": "ചക്രക്കസേര",
                "hindi": "व्हीलचेयर"
              },
              {
                "term": "park",
                "meaning": "An open public place with trees and space for play",
                "malayalam": "പാർക്ക്",
                "hindi": "पार्क"
              },
              {
                "term": "screen",
                "meaning": "The flat display surface on a machine or device",
                "malayalam": "സ്ക്രീൻ",
                "hindi": "स्क्रीन"
              }
            ],
            "activities": [
              "Select suitable sentences and fill in the blanks (p. 147): Match five story pictures of Robo with the sentences 'Let us fly to the park.', 'I am an umbrella now.', 'Look, here is the key.', 'I am a wheelchair, sit on me.', and 'My hands are growing long.'",
              "Interactive thinking prompts: Predict where the lost key is, how Robo will protect Zia from rain, how they will reach the park, and what Zia will do for the boy.",
              "Values discussion: Talk about keeping parks clean using dustbins and sharing with friends who need support.",
              "Sound-word exploration: Act out Robo's sounds—click-clack, beep-beep, boooom, zooooop, whirr, and zooooom.",
              "Companion workbook tasks: Complete Beehive Activities 1 to 19 referenced across pages 129-145."
            ],
            "coreConcepts": [
              "Helping others and problem-solving in everyday situations",
              "Inclusion, empathy, and generosity toward friends with disabilities",
              "Environmental cleanliness ('USE ME' waste bin)",
              "Onomatopoeia / sound words in storytelling",
              "Polite conversational expressions (please, sorry, thank you)",
              "Sentence-to-picture reading comprehension"
            ],
            "sampleQuestions": [
              {
                "question": "Where did Robo find Zia's mother's missing key?",
                "options": [
                  "In the dustbin",
                  "On the mango tree",
                  "In the city park",
                  "Under the bench"
                ],
                "answer": "In the dustbin",
                "hint": "Robo showed the location on its flashing green screen."
              },
              {
                "question": "What did Robo turn into when it started raining?",
                "options": [
                  "A big umbrella",
                  "A bicycle",
                  "A wheelchair",
                  "A cap"
                ],
                "answer": "A big umbrella",
                "hint": "It kept Zia dry during the rain."
              },
              {
                "question": "Why did Zia ask Robo to go with the boy at the end of the story?",
                "options": [
                  "So Robo could always help him",
                  "Because Zia was angry with Robo",
                  "Because the boy lost his cap",
                  "To find a lost key in the park"
                ],
                "answer": "So Robo could always help him",
                "hint": "The boy used a walker and was very happy sitting in the Robo wheelchair."
              }
            ]
          },
          {
            "id": "scert-c1-eng-honeybees-u2-c2",
            "chapterNumber": 2,
            "title": "MY ROBOT",
            "pageRange": "146",
            "summary": "A short, joyful two-stanza poem celebrating a big, smart robot that walks around spreading cheer with a happy song and a friendly greeting call.",
            "learningOutcomes": [
              "Recite a short poem with proper intonation and rhythm.",
              "Identify descriptive adjectives describing a robot (big, smart, happy).",
              "Recognize repeated poetic lines and friendly greeting themes."
            ],
            "keyVocabulary": [
              {
                "term": "smart",
                "meaning": "Clever and quick to understand or help",
                "malayalam": "ബുദ്ധിയുള്ള",
                "hindi": "चतुर"
              },
              {
                "term": "happy",
                "meaning": "Feeling glad and cheerful",
                "malayalam": "സന്തോഷമുള്ള",
                "hindi": "खुश"
              },
              {
                "term": "song",
                "meaning": "Words sung with music",
                "malayalam": "പാട്ട്",
                "hindi": "गीत"
              },
              {
                "term": "greeting",
                "meaning": "A friendly word or gesture used to say hello",
                "malayalam": "അഭിവാദ്യം",
                "hindi": "अभिवादन"
              }
            ],
            "activities": [
              "Recite the poem aloud with actions showing walking, singing, and waving greetings.",
              "Companion workbook tasks: Complete Beehive Activities 20-21 referenced on page 146.",
              "Creative response: Draw your own smart robot and describe one helpful thing it can do."
            ],
            "coreConcepts": [
              "Repetition and rhythm in children's poetry",
              "Describing words (big, smart, happy)",
              "Friendly greetings and positive communication"
            ],
            "sampleQuestions": [
              {
                "question": "Which words describe the robot in the poem 'MY ROBOT'?",
                "options": [
                  "Big and smart",
                  "Small and sleepy",
                  "Red and slow",
                  "Tiny and quiet"
                ],
                "answer": "Big and smart",
                "hint": "Read the second line of each stanza."
              }
            ]
          },
          {
            "id": "scert-c1-eng-honeybees-u2-c3",
            "chapterNumber": 3,
            "title": "New Blue Shoes",
            "pageRange": "148-158",
            "summary": "In this 'Honeydrop - Read and Rejoice' story, Tinu receives a pair of blue shoes that are too small. Her kind Grandpa takes Tinu and her pet cat out shopping for new blue shoes. At the first shop they find only yellow shoes; the second has only pink and black shoes; and the third has only red shoes. Each time, Tinu politely insists she wants blue shoes. Finally, at the last shop, they discover shelves full of blue shoes in many styles, and Tinu joyfully tries to pick her favourite pair.",
            "learningOutcomes": [
              "Identify and name basic colours in context (blue, yellow, pink, black, red).",
              "Follow a sequential shopping narrative across multiple shops.",
              "Use simple expressions of preference and size ('too small', 'I want...').",
              "Develop fine motor creativity through a colouring activity."
            ],
            "keyVocabulary": [
              {
                "term": "shoes",
                "meaning": "Footwear worn to protect and cover the feet",
                "malayalam": "ഷൂസ്",
                "hindi": "जूते"
              },
              {
                "term": "small",
                "meaning": "Little in size; not big enough",
                "malayalam": "ചെറിയ",
                "hindi": "छोटा"
              },
              {
                "term": "shop",
                "meaning": "A place where things are sold",
                "malayalam": "കട",
                "hindi": "दुकान"
              },
              {
                "term": "blue",
                "meaning": "The colour of a clear daytime sky",
                "malayalam": "നീല",
                "hindi": "नीला"
              },
              {
                "term": "yellow",
                "meaning": "The bright colour of the sun or a ripe banana",
                "malayalam": "മഞ്ഞ",
                "hindi": "पीला"
              },
              {
                "term": "pink",
                "meaning": "A pale reddish colour",
                "malayalam": "പിങ്ക്",
                "hindi": "गुलाबी"
              },
              {
                "term": "black",
                "meaning": "The darkest colour",
                "malayalam": "കറുപ്പ്",
                "hindi": "काला"
              },
              {
                "term": "red",
                "meaning": "The bright colour of ripe apples or tomatoes",
                "malayalam": "ചുവപ്പ്",
                "hindi": "लाल"
              }
            ],
            "activities": [
              "Colour the shoes (p. 158): Colour an illustrated pair of high-top star-patterned lace-up shoes.",
              "Sequencing & colour recall: Trace the order of shoe colours seen in each shop (yellow -> pink and black -> red -> blue).",
              "Dialogue practice: Role-play Tinu and Grandpa visiting the shoe shops using 'I want blue shoes.' and 'Let us go to the next shop.'"
            ],
            "coreConcepts": [
              "Colour vocabulary (blue, yellow, pink, black, red)",
              "Opposites and fit (too small vs. right size)",
              "Story sequencing (first, next, last)",
              "Grandparent-child affection and patience"
            ],
            "sampleQuestions": [
              {
                "question": "Why did Tinu want new blue shoes?",
                "options": [
                  "Her old pair was too small",
                  "She lost one shoe in the rain",
                  "Her cat hid them",
                  "She wanted yellow shoes instead"
                ],
                "answer": "Her old pair was too small",
                "hint": "Look at what the cat says on page 149."
              },
              {
                "question": "What colour shoes did Tinu and Grandpa see at the very first shop?",
                "options": [
                  "Yellow",
                  "Red",
                  "Blue",
                  "Pink and black"
                ],
                "answer": "Yellow",
                "hint": "Look at page 151."
              },
              {
                "question": "Where did Tinu finally find blue shoes?",
                "options": [
                  "At the last shop",
                  "At the first shop",
                  "At the second shop",
                  "At the third shop"
                ],
                "answer": "At the last shop",
                "hint": "The last shop was full of shoes in her favourite colour."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-arabic-vol2",
    "bookTitle": "قراءة كيرالا العربية - الصفّ الأوّل (Kerala Arabic Reader Standard 1)",
    "subject": "Arabic",
    "subjectId": "malayalam",
    "medium": "Arabic",
    "grade": 1,
    "edition": "First edition 2024",
    "totalPages": 144,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/Class_I/KeralaReaderArabic_VolII/KERALAARABICREADER.pdf",
    "linkedChapterId": "c1-scert-arabic",
    "linkedLessonId": "lesson-c1-arabic-letters-001",
    "units": [
      {
        "id": "scert-c1-arabic-vol2-u1",
        "unitNumber": 1,
        "unitTitle": "الْوَحْدَةُ الْأُولَى",
        "pageRange": "8-30",
        "theme": "Family, Love, Kindness, and Basic Greetings",
        "overview": "Introduces young learners to family members, polite greetings, fruits, and friendship through the story of a lost baby goat helped by a kind lion. Focuses on reading and writing the first four letters taught in the textbook: أ (ء), ب, ر, and ت, along with short vowels (fatha, kasra, damma) and simple demonstrative sentences.",
        "chapters": [
          {
            "id": "scert-c1-arabic-vol2-u1-c1",
            "chapterNumber": 1,
            "title": "أُمِّي... أُمِّي...",
            "pageRange": "9-14",
            "summary": "A crying baby goat searches for its mother in the forest. A friendly lion approaches, asks why it is crying, learns that its mother is at home, and offers to accompany the little goat back home.",
            "learningOutcomes": [
              "Recognize and pronounce the Arabic letters hamza (ء) and alif with hamza (أ) with short vowels (أَ، إِ، أُ).",
              "Use simple self-introduction and question phrases such as 'أَنَا أَسَد', 'مَنْ؟', and 'أَيْنَ أُمُّك؟'.",
              "Develop right-to-left pre-writing hand control through curved and looped tracing exercises.",
              "Associate the target word 'أَسَد' with its picture and initial letter."
            ],
            "keyVocabulary": [
              {
                "term": "أُمِّي",
                "meaning": "My mother",
                "malayalam": "എന്റെ അമ്മ"
              },
              {
                "term": "أَبِي",
                "meaning": "My father",
                "malayalam": "എന്റെ അച്ഛൻ"
              },
              {
                "term": "أَسَد",
                "meaning": "Lion",
                "malayalam": "സിംഹം"
              },
              {
                "term": "الْبَيْت",
                "meaning": "The house / home",
                "malayalam": "വീട്"
              },
              {
                "term": "مَنْ؟",
                "meaning": "Who?",
                "malayalam": "ആര്?"
              },
              {
                "term": "لِمَ تَبْكِي؟",
                "meaning": "Why are you crying?",
                "malayalam": "എന്തിനാണ് കരയുന്നത്?"
              },
              {
                "term": "أَيْنَ",
                "meaning": "Where?",
                "malayalam": "എവിടെ?"
              }
            ],
            "activities": [
              "Trace dotted wave and loop lines from right to left (نَرْسُمُ مِنَ الْيَمِين) connecting the baby goat to the lion and the house (p.13).",
              "Color the illustration of a lion and the hollow letter outline of أَسَد (p.13).",
              "Color the letters ء and أ following directional stroke-order arrows (p.14).",
              "Read the vowelized forms أَ، إِ، أُ and complete the word '....سَد' using the correct form (p.14)."
            ],
            "coreConcepts": [
              "Letter recognition and stroke order for ء and أ",
              "Short vowel diacritics on alif: أَ (fatha), إِ (kasra), أُ (damma)",
              "Right-to-left visual tracking and reading direction",
              "Basic interrogative words: مَنْ (Who), لِمَ (Why), أَيْنَ (Where)"
            ],
            "sampleQuestions": [
              {
                "question": "Which letter completes the word '....سَد' (lion)?",
                "options": [
                  "أَ",
                  "إِ",
                  "أُ"
                ],
                "answer": "أَ",
                "hint": "Pronounce the word aloud: a-sa-d."
              },
              {
                "question": "What does the goat reply when the lion asks 'أَيْنَ أُمُّك؟'?",
                "options": [
                  "فِي الْبَيْت",
                  "أَنَا أَسَد",
                  "لِمَ تَبْكِي؟"
                ],
                "answer": "فِي الْبَيْت",
                "hint": "It names the place where the mother is waiting."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u1-c2",
            "chapterNumber": 2,
            "title": "مَا أَجْمَلَهَا!",
            "pageRange": "15",
            "summary": "A short, affectionate rhyme sung as the baby goat walks alongside the lion, picturing its mother, father, and siblings waiting outside their home. The poem celebrates a mother's beauty, sweetness, and unforgettable love.",
            "learningOutcomes": [
              "Recite a short rhythmic Arabic poem with appropriate expression and intonation.",
              "Express appreciation and love for one's mother using exclamatory phrases ('مَا أَجْمَلَهَا!', 'مَا أَحْلَاهَا!').",
              "Identify the vocabulary terms expressing affection and remembrance."
            ],
            "keyVocabulary": [
              {
                "term": "مَا أَجْمَلَهَا!",
                "meaning": "How beautiful she is!",
                "malayalam": "അവൾ എത്ര സുന്ദരിയാണ്!"
              },
              {
                "term": "لَا أَنْسَاهَا",
                "meaning": "I do not forget her",
                "malayalam": "ഞാൻ അവളെ മറക്കില്ല"
              },
              {
                "term": "مَا أَحْلَاهَا!",
                "meaning": "How sweet/lovely she is!",
                "malayalam": "അവൾ എത്ര മധുരമുള്ളവളാണ്!"
              }
            ],
            "activities": [
              "Listen to and rhythmically recite the poem about mother while observing the family thought-bubble illustration (p.15).",
              "Identify the family members imagined by the little goat in the picture."
            ],
            "coreConcepts": [
              "Exclamatory Arabic expressions with مَا أَفْعَلَهَا",
              "Oral fluency and rhyme awareness",
              "Family affection and emotional vocabulary"
            ],
            "sampleQuestions": [
              {
                "question": "Which phrase in the rhyme means 'How sweet she is!'?",
                "options": [
                  "مَا أَجْمَلَهَا",
                  "مَا أَحْلَاهَا",
                  "لَا أَنْسَاهَا"
                ],
                "answer": "مَا أَحْلَاهَا",
                "hint": "Look at the word derived from حُلْو (sweet)."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u1-c3",
            "chapterNumber": 3,
            "title": "تَعَال",
            "pageRange": "16-30",
            "summary": "On the journey home, the lion leads the thirsty goat to a pond and introduces a bulbul bird that fetches pomegranates and apples. When they reach the goat's family, everyone exchanges warm greetings, introduces siblings, shares fruits like pineapple, papaya, and dates, and says a polite farewell. Concludes with a family-pride song.",
            "learningOutcomes": [
              "Identify, trace, and pronounce the letters ب (with بَ، بِ، بُ), ر, and ت in common words.",
              "Recognize family member names (أَب، أُمّ، أَخ، أُخْت) and match them to pictures and initial sounds.",
              "Use everyday greetings and farewells ('صَبَاحُ الْخَيْر / صَبَاحُ النُّور', 'أَهْلًا', 'مَعَ السَّلَامَة', 'إِلَى اللِّقَاء').",
              "Distinguish masculine and feminine near demonstratives ('هٰذَا' and 'هٰذِهِ') for people and fruits."
            ],
            "keyVocabulary": [
              {
                "term": "تَعَال",
                "meaning": "Come",
                "malayalam": "വരൂ"
              },
              {
                "term": "الْمَاء",
                "meaning": "The water",
                "malayalam": "വെള്ളം"
              },
              {
                "term": "بِرْكَة",
                "meaning": "Pond",
                "malayalam": "കുളം"
              },
              {
                "term": "بُلْبُل",
                "meaning": "Bulbul (songbird)",
                "malayalam": "ബുൾബുൾ പക്ഷി"
              },
              {
                "term": "بَيْت",
                "meaning": "House",
                "malayalam": "വീട്"
              },
              {
                "term": "رُمَّان",
                "meaning": "Pomegranate",
                "malayalam": "മാതളനാരങ്ങ"
              },
              {
                "term": "تُفَّاح",
                "meaning": "Apple",
                "malayalam": "ആപ്പിൾ"
              },
              {
                "term": "أَخ",
                "meaning": "Brother",
                "malayalam": "സഹോദരൻ"
              },
              {
                "term": "أُخْت",
                "meaning": "Sister",
                "malayalam": "സഹോദരി"
              },
              {
                "term": "أَنَانَاس",
                "meaning": "Pineapple",
                "malayalam": "കൈതച്ചക്ക"
              },
              {
                "term": "بَبَايَا",
                "meaning": "Papaya",
                "malayalam": "പപ്പായ"
              },
              {
                "term": "تَمْر",
                "meaning": "Date (fruit)",
                "malayalam": "ഈന്തപ്പഴം"
              },
              {
                "term": "صَبَاحُ الْخَيْر",
                "meaning": "Good morning",
                "malayalam": "സുപ്രഭാതം"
              },
              {
                "term": "صَبَاحُ النُّور",
                "meaning": "Good morning (reply)",
                "malayalam": "സുപ്രഭാതം (മറുപടി)"
              },
              {
                "term": "مَعَ السَّلَامَة",
                "meaning": "Goodbye (go in peace)",
                "malayalam": "യാത്രാമംഗളം"
              },
              {
                "term": "إِلَى اللِّقَاء",
                "meaning": "Until we meet again",
                "malayalam": "വീണ്ടും കാണാം"
              }
            ],
            "activities": [
              "Color a house outline and trace/color the letter ب with arrows (p.18).",
              "Color vowelized forms بَ، بِ، بُ, sing the house rhyme 'بَيْتِي بَيْتِي', and complete '....لْبُل' (p.19).",
              "Sing the guessing rhyme 'مَنْ أَنَا؟' about apple (تُفَّاح) and pomegranate (رُمَّان) (p.21).",
              "Color jigsaw puzzle pieces containing the letter ر yellow, and trace/color ر (p.22).",
              "Identify and color the letter ت among أ and ب outlines, then color apple and pomegranate pictures and letters (p.23).",
              "Match initial sounds أَ and أُ to the words أَب، أُمّ، أَخ، أُخْت and corresponding family member illustrations (p.29).",
              "Recite the closing family song 'بَيْتُنَا عِزُّنَا' (p.30)."
            ],
            "coreConcepts": [
              "Letter recognition and vowel forms for ب (بَ، بِ، بُ), ر, and ت",
              "Fruit and home vocabulary",
              "Masculine/feminine demonstratives: هٰذَا أَخِي vs هٰذِهِ أُخْتِي",
              "Polite Arabic greetings, gratitude (الْحَمْدُ لِلّٰه), and farewells"
            ],
            "sampleQuestions": [
              {
                "question": "Which letter completes the word '....لْبُل' (bulbul bird)?",
                "options": [
                  "بَ",
                  "بِ",
                  "بُ"
                ],
                "answer": "بُ",
                "hint": "The first syllable has a damma sound: bu-l-bul."
              },
              {
                "question": "Which reply is used when someone says 'صَبَاحُ الْخَيْر'?",
                "options": [
                  "صَبَاحُ النُّور",
                  "مَعَ السَّلَامَة",
                  "هَاتِ رُمَّانَ"
                ],
                "answer": "صَبَاحُ النُّور",
                "hint": "It means 'morning of light'."
              },
              {
                "question": "Which demonstrative word correctly completes '____ أُخْتِي'?",
                "options": [
                  "هٰذَا",
                  "هٰذِهِ"
                ],
                "answer": "هٰذِهِ",
                "hint": "Use the feminine demonstrative for sister (أُخْت)."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-arabic-vol2-u2",
        "unitNumber": 2,
        "unitTitle": "الْوَحْدَةُ الثَّانِيَة",
        "pageRange": "31-53",
        "theme": "Domestic Animals, Birds, Friendship, and Numbers 1–3",
        "overview": "Follows a boy and his pet cat as they meet a dog, chick, pigeon, rooster, hen, cow, parrot, ram, duck, and frog. Introduces the Arabic letters ك, ح, س, ص, ق, د, and ض, numbers 1 to 3 (وَاحِد, اِثْنَانِ, ثَلَاثَة), and blending three-letter Arabic words.",
        "chapters": [
          {
            "id": "scert-c1-arabic-vol2-u2-c1",
            "chapterNumber": 1,
            "title": "بَوْ بَوْ",
            "pageRange": "32-36",
            "summary": "A boy carrying his cat hears barking ('bow bow') and introduces the dog. The cat is welcomed warmly by farm animals and birds, and the dog generously offers the cat delicious milk.",
            "learningOutcomes": [
              "Recognize, trace, and circle the letters ك (in both isolated/final ك and initial/medial كـ forms) and ح.",
              "Sort words containing the letter ك from those that do not.",
              "Read the target words 'كَلْب' and 'حَلِيب' and use polite offering expressions ('تَفَضَّلْ')."
            ],
            "keyVocabulary": [
              {
                "term": "كَلْب",
                "meaning": "Dog",
                "malayalam": "നായ"
              },
              {
                "term": "قِطّ",
                "meaning": "Cat",
                "malayalam": "പൂച്ച"
              },
              {
                "term": "تَفَضَّلْ",
                "meaning": "Please / Here you go",
                "malayalam": "ദയവായി സ്വീകരിക്കൂ"
              },
              {
                "term": "حَلِيب",
                "meaning": "Milk",
                "malayalam": "പാൽ"
              },
              {
                "term": "لَذِيذ",
                "meaning": "Delicious",
                "malayalam": "രുചികരമായ"
              },
              {
                "term": "أَهْلًا سَهْلًا",
                "meaning": "Welcome",
                "malayalam": "സ്വാഗതം"
              }
            ],
            "activities": [
              "Trace and color the two forms of letter ك (ك and كـ) (p.35).",
              "Circle the letter ك/كـ inside كِتَاب، شَكْل، دِيك (p.35).",
              "Connect words containing ك (كِتَاب، كَلْب، شُكْرًا، مَلِك) into the basket (p.35).",
              "Trace and color the letter ح, circle ح/حـ in لَوْح، حَبْل، بَحْر، مِلْح, and color all regions labeled ح in a mosaic pattern (p.36)."
            ],
            "coreConcepts": [
              "Positional shapes of ك (ك / كـ) and ح (ح / حـ)",
              "Sound-to-symbol matching for animals and food items",
              "Hospitality phrases and welcoming rhymes"
            ],
            "sampleQuestions": [
              {
                "question": "Which of these words belongs in the 'ك' basket?",
                "options": [
                  "أَرْنَب",
                  "تَمْر",
                  "مَلِك",
                  "بَاب"
                ],
                "answer": "مَلِك",
                "hint": "Look for the letter ك at the end of the word."
              },
              {
                "question": "Which letter begins the word 'حَلِيب' (milk)?",
                "options": [
                  "ك",
                  "ح",
                  "ب"
                ],
                "answer": "ح",
                "hint": "It has no dots and makes a soft breathy 'h' sound."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u2-c2",
            "chapterNumber": 2,
            "title": "سَمَكِي",
            "pageRange": "37-41",
            "summary": "The cat admires a pretty fish inside a bowl and wants to catch it, while a little chick insists the fish belongs to it. The boy distracts and feeds the chick with rice grains.",
            "learningOutcomes": [
              "Distinguish visually and phonetically between the light س and emphatic ص.",
              "Read the target words 'سَمَك', 'صُوص', and 'رُزّ'.",
              "Perform a simple dialogue-based chant between the cat and the chick."
            ],
            "keyVocabulary": [
              {
                "term": "سَمَك",
                "meaning": "Fish",
                "malayalam": "മീൻ"
              },
              {
                "term": "جَمِيل",
                "meaning": "Beautiful",
                "malayalam": "മനോഹരമായ"
              },
              {
                "term": "أُرِيدُ",
                "meaning": "I want",
                "malayalam": "എനിക്ക് വേണം"
              },
              {
                "term": "صُوص",
                "meaning": "Chick",
                "malayalam": "കോഴിക്കുഞ്ഞ്"
              },
              {
                "term": "رُزّ",
                "meaning": "Rice",
                "malayalam": "അരി / ചോറ്"
              }
            ],
            "activities": [
              "Sing the playful debate rhyme between الْقِطُّ and الصُّوصُ over the fish (p.38).",
              "Find and color the matching letter س among distractor letters (p.40).",
              "Trace the dashed shape and directional outline of the letter ص (p.40).",
              "Color flower petals labeled ص red and س blue, then color the matching letter box (س or ص) for سُنْدُس، صَدْر، بُسْتَان، بَصَل، كِيس، صُوص (p.41)."
            ],
            "coreConcepts": [
              "Visual and auditory contrast between س and ص",
              "Possessive suffix -ي (سَمَكِي = my fish)",
              "Choral speaking and role-play"
            ],
            "sampleQuestions": [
              {
                "question": "Choose the correct letter for the word 'بَصَل' (onion):",
                "options": [
                  "س",
                  "ص"
                ],
                "answer": "ص",
                "hint": "Notice the heavy middle letter in ba-sa-l."
              },
              {
                "question": "What does the boy give the chick to eat?",
                "options": [
                  "رُزّ",
                  "حَلِيب",
                  "تُفَّاح"
                ],
                "answer": "رُزّ",
                "hint": "He sprinkles small white grains on the ground."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u2-c3",
            "chapterNumber": 3,
            "title": "أَنَا قِطٌّ",
            "pageRange": "42-53",
            "summary": "A pigeon, cat, rooster, and hen introduce themselves and head out together to visit their friends: a cow, parrot, ram, duck, and frog by the pond. At the pond, the cat spots fish and learns to count from 1 to 3.",
            "learningOutcomes": [
              "Recognize and identify the letters ق, د, and ض in words.",
              "Name common animals and birds (حَمَامَة، قِطّ، دَجَاجَة، دِيك، بَقَرَة، بَبْغَاء، كَبْش، بَطَّة، ضَفْدَع).",
              "Count objects from 1 to 3 and match quantities to Arabic-Indic numerals (١، ٢، ٣) and number words (وَاحِد، اِثْنَانِ، ثَلَاثَة).",
              "Blend separated three-letter consonant sets into connected Arabic words."
            ],
            "keyVocabulary": [
              {
                "term": "حَمَامَة",
                "meaning": "Pigeon / Dove",
                "malayalam": "പ്രാവ്"
              },
              {
                "term": "دَجَاجَة",
                "meaning": "Hen",
                "malayalam": "പിടക്കോഴി"
              },
              {
                "term": "دِيك",
                "meaning": "Rooster",
                "malayalam": "പൂവൻകോഴി"
              },
              {
                "term": "بَقَرَة",
                "meaning": "Cow",
                "malayalam": "പശു"
              },
              {
                "term": "بَبْغَاء",
                "meaning": "Parrot",
                "malayalam": "തത്ത"
              },
              {
                "term": "كَبْش",
                "meaning": "Ram / Sheep",
                "malayalam": "ആട് / മുട്ടനാട്"
              },
              {
                "term": "بَطَّة",
                "meaning": "Duck",
                "malayalam": "താറാവ്"
              },
              {
                "term": "ضَفْدَع",
                "meaning": "Frog",
                "malayalam": "തവള"
              },
              {
                "term": "أَصْدِقَاء",
                "meaning": "Friends",
                "malayalam": "സുഹൃത്തുക്കൾ"
              },
              {
                "term": "وَاحِد",
                "meaning": "One (1)",
                "malayalam": "ഒന്ന്"
              },
              {
                "term": "اِثْنَانِ",
                "meaning": "Two (2)",
                "malayalam": "രണ്ട്"
              },
              {
                "term": "ثَلَاثَة",
                "meaning": "Three (3)",
                "malayalam": "മൂന്ന്"
              },
              {
                "term": "كَمْ؟",
                "meaning": "How many?",
                "malayalam": "എത്ര?"
              }
            ],
            "activities": [
              "Color letter ق in عنق and balloons containing ق (قَلَمٌ، بَقَرَة، طَرِيق) (pp.44–45).",
              "Color letter د in دب and boxes containing د (دَلْو، دُودَة، وَلَد) (pp.45–46).",
              "Recite the poem about a loyal pet cat ('قِطِّي يَسْرِي حَوْلَ الْبَيْتِ') (p.46).",
              "Trace/color letter ض and connect it to words containing ض (مِضْرَب، ضَوْء، ضَرْسٌ، حَوْض) (p.50).",
              "Color and match groups of 1, 2, and 3 ducklings to numerals ١، ٢، ٣ (p.52).",
              "Match separated letters to their joined word forms: بَدَأَ، رَقَصَ، دَرَسَ، حَصَدَ، كَتَبَ، ضَرَبَ (p.53)."
            ],
            "coreConcepts": [
              "Letter recognition for ق, د, and ض",
              "Self-introduction using أَنَا + noun",
              "Numbers 1–3 (numerals, words, and counting)",
              "Joining non-connecting and connecting Arabic letters into 3-letter words"
            ],
            "sampleQuestions": [
              {
                "question": "Which balloon word contains the letter 'ق'?",
                "options": [
                  "كَلْبٌ",
                  "رُمَّان",
                  "طَرِيق"
                ],
                "answer": "طَرِيق",
                "hint": "Check the final letter of each word."
              },
              {
                "question": "Which joined word is formed from the letters 'حَ صَ دَ'?",
                "options": [
                  "حَصَدَ",
                  "دَرَسَ",
                  "ضَرَبَ"
                ],
                "answer": "حَصَدَ",
                "hint": "Keep the letters in right-to-left order: ha-sa-da."
              },
              {
                "question": "How do you say 'three' in Arabic?",
                "options": [
                  "وَاحِد",
                  "اِثْنَانِ",
                  "ثَلَاثَة"
                ],
                "answer": "ثَلَاثَة",
                "hint": "It matches the numeral ٣."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-arabic-vol2-u3",
        "unitNumber": 3,
        "unitTitle": "الْوَحْدَةُ الثَّالِثَة",
        "pageRange": "54-79",
        "theme": "Sports, Friendship, School, Books, and Numbers 4–7",
        "overview": "Set in an animal sports meet and school assembly, students learn numbers 4 to 7, sports cheering phrases, courtesy expressions (مُبَارَك, شُكْرًا, عَفْوًا), classroom items, and the love of books. Introduces the letters ن, ظ, ف, ث, ز, and م, the long vowel alif (حَرْفُ الْمَدِّ ا), and sukoon (السُّكُون).",
        "chapters": [
          {
            "id": "scert-c1-arabic-vol2-u3-c1",
            "chapterNumber": 1,
            "title": "فَوْز... فَوْز...",
            "pageRange": "55-67",
            "summary": "A bear announcer opens a running race where a dog, leopard, rabbit, and deer receive numbers 4 through 7. The deer wins the race, and the animals go on to play football with the elephant and fox, culminating in a thrilling goal.",
            "learningOutcomes": [
              "Count and recognize numbers 4 to 7 in Arabic-Indic numerals (٤، ٥، ٦، ٧) and words (أَرْبَعَة، خَمْسَة، سِتَّة، سَبْعَة).",
              "Identify, trace, and differentiate the letters ن, ظ, ف, and ث.",
              "Recognize the long vowel alif (ا) inside words like جَاءَ, فَازَ, and بَابٌ.",
              "Use phrases expressing possession ('عِنْدَ الْفِيلِ كُرَة') and sports excitement ('سُرْعَة', 'هَدَف')."
            ],
            "keyVocabulary": [
              {
                "term": "فَوْز",
                "meaning": "Victory / Win",
                "malayalam": "വിജയം"
              },
              {
                "term": "الْجَرْي",
                "meaning": "Running / Race",
                "malayalam": "ഓട്ടം"
              },
              {
                "term": "أَرْبَعَة",
                "meaning": "Four (4)",
                "malayalam": "നാല്"
              },
              {
                "term": "خَمْسَة",
                "meaning": "Five (5)",
                "malayalam": "അഞ്ച്"
              },
              {
                "term": "سِتَّة",
                "meaning": "Six (6)",
                "malayalam": "ആറ്"
              },
              {
                "term": "سَبْعَة",
                "meaning": "Seven (7)",
                "malayalam": "ഏഴ്"
              },
              {
                "term": "نَمِر",
                "meaning": "Leopard / Tiger",
                "malayalam": "പുലി / കടുവ"
              },
              {
                "term": "ظَبْي",
                "meaning": "Deer / Gazelle",
                "malayalam": "മാൻ"
              },
              {
                "term": "أَرْنَب",
                "meaning": "Rabbit",
                "malayalam": "മുയൽ"
              },
              {
                "term": "فِيل",
                "meaning": "Elephant",
                "malayalam": "ആന"
              },
              {
                "term": "ثَعْلَب",
                "meaning": "Fox",
                "malayalam": "കുറുക്കൻ"
              },
              {
                "term": "كُرَة",
                "meaning": "Ball",
                "malayalam": "പന്ത്"
              },
              {
                "term": "هَدَف",
                "meaning": "Goal",
                "malayalam": "ഗോൾ"
              },
              {
                "term": "الْمَرْمَى",
                "meaning": "The goalpost",
                "malayalam": "ഗോൾപോസ്റ്റ്"
              }
            ],
            "activities": [
              "Match each runner (أَرْنَب، كَلْب، ظَبْي، نَمِر) to its lane number (٤–٧) (p.58).",
              "Sing the cheering rhyme 'سُرْعَة سُرْعَة يَا أَرْنَب' and fill in two more animal names, then color numerals ٤–٧ (p.59).",
              "Count everyday objects (1 to 7) and color the corresponding number of circles (p.60).",
              "Trace and color letters ن and ظ, and underline ن in 'عِنْدَ الْأَرْنَبِ رُمَّانَة' and 'عِنْدَ الظَّبْيِ نَظَّارَة' (p.61).",
              "Recite the victory chant 'جَاءَ الظَّبْيُ' (p.62).",
              "Split words with long vowel alif into three letter boxes (بَابٌ، تَابَ، قَادَ، سَارَ، صَارَ) and color the alif in جَاءَ and فَازَ (p.63).",
              "Color the jackfruit letter ف, find ف in a letter grid, draw a square around ف in فَنَس، فُلْفُل، صَفّ (p.65).",
              "Color squares containing ث in a grid, and draw a triangle around ث in ثَعْلَب، ثِيرَان، ثُعْبَان، مُثَلَّث (p.66)."
            ],
            "coreConcepts": [
              "Numbers 4–7 and cumulative counting 1–7",
              "Letter shapes and dots for ن, ظ, ف, and ث",
              "Long vowel alif (حَرْفُ الْمَدِّ ا)",
              "Expression of possession using عِنْدَ"
            ],
            "sampleQuestions": [
              {
                "question": "Which number did the deer (ظَبْي) receive in the race?",
                "options": [
                  "٤",
                  "٥",
                  "٦",
                  "٧"
                ],
                "answer": "٧",
                "hint": "The deer won first place wearing the highest number shown."
              },
              {
                "question": "How many letter boxes does 'قَادَ' split into following the example 'بَ | ا | بٌ'?",
                "options": [
                  "قَ | ا | دَ",
                  "قَاد | ا | دَ",
                  "ق | د | ا"
                ],
                "answer": "قَ | ا | دَ",
                "hint": "Place the long vowel alif (ا) alone in the middle box."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u3-c2",
            "chapterNumber": 2,
            "title": "الظَّبْيُ عِزَّتُنَا",
            "pageRange": "68-76",
            "summary": "At a joyful school assembly, the bear welcomes a giraffe guest who congratulates the winning deer and awards it a gift and trophy. Later in the classroom, animal friends show what they have—carrots, a book and pen, a ball, and a yellow banana.",
            "learningOutcomes": [
              "Use congratulatory and polite expressions: 'مُبَارَك', 'شُكْرًا', and 'عَفْوًا'.",
              "Recognize, trace, and classify the letters ز and م.",
              "Talk about personal belongings using 'لِي' (I have) and identify the color yellow ('أَصْفَر').",
              "Name common school and food items (كِتَاب، قَلَم، جَزَر، مَوْز، زَرَافَة)."
            ],
            "keyVocabulary": [
              {
                "term": "عِزَّتُنَا",
                "meaning": "Our pride / honor",
                "malayalam": "ഞങ്ങളുടെ അഭിമാനം"
              },
              {
                "term": "يَوْمُ الْفَرَح",
                "meaning": "Day of joy",
                "malayalam": "സന്തോഷത്തിന്റെ ദിനം"
              },
              {
                "term": "زَرَافَة",
                "meaning": "Giraffe",
                "malayalam": "ജിറാഫ്"
              },
              {
                "term": "مُبَارَك",
                "meaning": "Congratulations",
                "malayalam": "അഭിനന്ദനങ്ങൾ"
              },
              {
                "term": "شُكْرًا",
                "meaning": "Thank you",
                "malayalam": "നന്ദി"
              },
              {
                "term": "عَفْوًا",
                "meaning": "You're welcome",
                "malayalam": "സ്വാഗതം (നന്ദിക്ക് മറുപടി)"
              },
              {
                "term": "جَزَر",
                "meaning": "Carrot",
                "malayalam": "കാരറ്റ്"
              },
              {
                "term": "كِتَاب",
                "meaning": "Book",
                "malayalam": "പുസ്തകം"
              },
              {
                "term": "قَلَم",
                "meaning": "Pen",
                "malayalam": "പേന"
              },
              {
                "term": "مَوْز",
                "meaning": "Banana",
                "malayalam": "വാഴപ്പഴം"
              },
              {
                "term": "أَصْفَر",
                "meaning": "Yellow",
                "malayalam": "മഞ്ഞ"
              },
              {
                "term": "لِي",
                "meaning": "I have / For me",
                "malayalam": "എനിക്ക് (ഉണ്ട്)"
              }
            ],
            "activities": [
              "Trace and color the letter م (p.72).",
              "Color a dress, pineapple, bananas, and flower yellow (أَصْفَر) (p.73).",
              "Color the letter ز inside رُزّ، زَرَافَة، مَوْز، جَزَر and draw matching lines to their pictures (p.74).",
              "Color a connected medial م chain, the letter م in موز, and matching isolated م outlines (p.75).",
              "Sort words inside circles by coloring م words yellow and ز words blue (p.76)."
            ],
            "coreConcepts": [
              "Letter recognition for ز and م (isolated and connected)",
              "Color vocabulary: أَصْفَر (yellow)",
              "Expressing ownership with لِي",
              "Social etiquette: congratulating, thanking, and responding politely"
            ],
            "sampleQuestions": [
              {
                "question": "If someone tells you 'شُكْرًا' (Thank you), what is the polite Arabic reply?",
                "options": [
                  "مُبَارَك",
                  "عَفْوًا",
                  "صَبَاحُ النُّور"
                ],
                "answer": "عَفْوًا",
                "hint": "Look at the deer's reply when receiving the trophy."
              },
              {
                "question": "According to the color-sorting activity on p.76, what color should 'سَمَكٌ' be?",
                "options": [
                  "Yellow (for م)",
                  "Blue (for ز)"
                ],
                "answer": "Yellow (for م)",
                "hint": "Check which letter appears in the middle of sa-ma-kun."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u3-c3",
            "chapterNumber": 3,
            "title": "يَا كِتَابِي",
            "pageRange": "77-79",
            "summary": "A short lyrical poem expressing affection for a book as a true friend, beloved companion, and close confidant. Ends with a reading exercise introducing words containing sukoon (consonants without a vowel).",
            "learningOutcomes": [
              "Recite a poetic tribute to books and appreciate the value of reading.",
              "Complete visual picture-word lines in a rhythmic poem.",
              "Recognize and accurately read words containing sukoon (السُّكُون) such as أَرْنَب, تَمْر, قَصْر, and حَمْد."
            ],
            "keyVocabulary": [
              {
                "term": "صَدِيقِي",
                "meaning": "My friend",
                "malayalam": "എന്റെ സുഹൃത്ത്"
              },
              {
                "term": "حَبِيبِي",
                "meaning": "My dear / beloved",
                "malayalam": "എന്റെ പ്രിയപ്പെട്ടവൻ"
              },
              {
                "term": "أَنِيسِي",
                "meaning": "My close companion",
                "malayalam": "എന്റെ സന്തതസഹചാരി"
              },
              {
                "term": "رَفِيقِي",
                "meaning": "My comrade / companion",
                "malayalam": "എന്റെ കൂട്ടുകാരൻ"
              },
              {
                "term": "جَلِيسِي",
                "meaning": "My study partner / sitter",
                "malayalam": "എന്റെ സഹപാഠി / കൂട്ടാളി"
              },
              {
                "term": "قَصْر",
                "meaning": "Palace",
                "malayalam": "കൊട്ടാരം"
              },
              {
                "term": "ظُفْر",
                "meaning": "Nail / Claw",
                "malayalam": "നഖം"
              },
              {
                "term": "رَقْم",
                "meaning": "Number",
                "malayalam": "സംഖ്യ / അക്കം"
              },
              {
                "term": "صَبْر",
                "meaning": "Patience",
                "malayalam": "ക്ഷമ"
              }
            ],
            "activities": [
              "Recite the poem 'يَا كِتَابِي' using book icons to complete the missing words (p.78).",
              "Color the outlined word 'كِتَاب' beside a red book (p.78).",
              "Read aloud and identify the sukoon mark (ْ) in أَرْنَب، بِرْكَة، تَمْر، قَصْر، ظُفْر، رَقْم، زَمْزَم، حَمْد، نَفْس، صَدْر، أَمْر، صَبْر (p.79)."
            ],
            "coreConcepts": [
              "Vocative particle يَا (O!)",
              "Appreciation of books and reading",
              "Introduction to sukoon (السُّكُون) and closed syllables"
            ],
            "sampleQuestions": [
              {
                "question": "Which consonant carries the sukoon (ْ) in the word 'قَصْر'?",
                "options": [
                  "ق",
                  "ص",
                  "ر"
                ],
                "answer": "ص",
                "hint": "Read the syllable pause: qas-r."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-arabic-vol2-u4",
        "unitNumber": 4,
        "unitTitle": "الْوَحْدَةُ الرَّابِعَة",
        "pageRange": "80-105",
        "theme": "Travel, Road Safety, Vehicles, and Children's Park",
        "overview": "Follows a cheerful family driving to a children's amusement park, obeying traffic signals, spotting animals along the road, buying tickets, riding a train and toy airplane, and visiting a toy shop. Introduces letters ش, ط, ل, ج, and غ, the long vowel waw (و), road-safety colors (red/green), and reviews 22 learned letters.",
        "chapters": [
          {
            "id": "scert-c1-arabic-vol2-u4-c1",
            "chapterNumber": 1,
            "title": "أَنَا جَاهِزَة",
            "pageRange": "81-82",
            "summary": "A smiling, colorful family car announces it is ready to go. Excitedly, the boy informs his father that the car is ready, and his sister urges their mother to hurry so the trip can begin.",
            "learningOutcomes": [
              "Understand and use the adjective 'جَاهِزَة' (ready, feminine).",
              "Practice simple family dialogue inviting parents to depart."
            ],
            "keyVocabulary": [
              {
                "term": "جَاهِزَة",
                "meaning": "Ready (feminine)",
                "malayalam": "തയ്യാറാണ്"
              },
              {
                "term": "السَّيَّارَة",
                "meaning": "The car",
                "malayalam": "കാർ"
              },
              {
                "term": "سُرْعَة",
                "meaning": "Hurry / Speed",
                "malayalam": "വേഗം"
              }
            ],
            "activities": [
              "Role-play the departure scene where children call their parents to the ready car (p.82)."
            ],
            "coreConcepts": [
              "Feminine agreement between السَّيَّارَة and جَاهِزَة",
              "Speaking in short, natural family sentences"
            ],
            "sampleQuestions": [
              {
                "question": "What does the boy tell his father?",
                "options": [
                  "السَّيَّارَةُ جَاهِزَة",
                  "وَقَفَتِ السَّيَّارَة",
                  "كَمْ تَذْكِرَة؟"
                ],
                "answer": "السَّيَّارَةُ جَاهِزَة",
                "hint": "He tells him the vehicle is prepared for their trip."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u4-c2",
            "chapterNumber": 2,
            "title": "سِيرُوا... سِيرُوا...",
            "pageRange": "83-88",
            "summary": "As the family drives along singing about traveling by car and flying by plane, they stop at a red traffic light and wait for green. Continuing on, they excitedly spot a large elephant in a truck and a little monkey on a tree.",
            "learningOutcomes": [
              "Understand basic traffic signal meanings: red light ('ضَوْءٌ أَحْمَر') means stop, green light ('ضَوْءٌ أَخْضَر') means go.",
              "Recognize the letter ش and read 'سَيَّارَة', 'قِرْد', 'شَاحِنَة', and 'شَجَرَة'.",
              "Differentiate size adjectives 'كَبِير' (big) and 'صَغِير' (small).",
              "Reconstruct words from scrambled letter circles."
            ],
            "keyVocabulary": [
              {
                "term": "سِيرُوا",
                "meaning": "Go / Move forward (plural)",
                "malayalam": "സഞ്ചരിക്കൂ / പോകൂ"
              },
              {
                "term": "طِيرُوا",
                "meaning": "Fly (plural)",
                "malayalam": "പറക്കൂ"
              },
              {
                "term": "الطَّيَّارَة",
                "meaning": "The airplane",
                "malayalam": "വിമാനം"
              },
              {
                "term": "وَقَفَتْ",
                "meaning": "Stopped (feminine)",
                "malayalam": "നിന്നു"
              },
              {
                "term": "ضَوْءٌ أَحْمَر",
                "meaning": "Red light",
                "malayalam": "ചുവപ്പ് വെളിച്ചം"
              },
              {
                "term": "ضَوْءٌ أَخْضَر",
                "meaning": "Green light",
                "malayalam": "പച്ച വെളിച്ചം"
              },
              {
                "term": "شَاحِنَة",
                "meaning": "Truck / Lorry",
                "malayalam": "ലോറി / ട്രക്ക്"
              },
              {
                "term": "قِرْد",
                "meaning": "Monkey",
                "malayalam": "കുരങ്ങ്"
              },
              {
                "term": "شَجَرَة",
                "meaning": "Tree",
                "malayalam": "മരം"
              },
              {
                "term": "كَبِير",
                "meaning": "Big / Large",
                "malayalam": "വലിയ"
              },
              {
                "term": "صَغِير",
                "meaning": "Small / Little",
                "malayalam": "ചെറിയ"
              }
            ],
            "activities": [
              "Sing the travel rhyme 'سِيرُوا سِيرُوا يَا إِخْوَانِي' (p.83).",
              "Read and locate the letter ش inside شَاحِنَة and شَجَرَة (p.87).",
              "Discover and write the letters inside the jumble circles to form 'شَجَرَة' (4 boxes) and 'شَاحِنَة' (5 boxes) (p.88)."
            ],
            "coreConcepts": [
              "Road safety awareness and traffic light rules",
              "Letter ش in initial position",
              "Prepositions of location: فِي (in) and عَلَى (on)",
              "Opposite adjectives: كَبِير vs صَغِير"
            ],
            "sampleQuestions": [
              {
                "question": "When does the car move forward after stopping at the traffic light?",
                "options": [
                  "عِنْدَ الضَّوْءِ الْأَحْمَر",
                  "عِنْدَ الضَّوْءِ الْأَخْضَر"
                ],
                "answer": "عِنْدَ الضَّوْءِ الْأَخْضَر",
                "hint": "Think of the color meaning 'go'."
              },
              {
                "question": "Where did the family see the little monkey?",
                "options": [
                  "فِي الشَّاحِنَة",
                  "عَلَى الشَّجَرَة"
                ],
                "answer": "عَلَى الشَّجَرَة",
                "hint": "The elephant was in the truck; monkeys climb..."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u4-c3",
            "chapterNumber": 3,
            "title": "حَدِيقَةُ الطِّفْل",
            "pageRange": "89-105",
            "summary": "The family arrives at the Children's Park, buys five tickets from the counter near the guard, reads signposts for rides, enjoys a train ride and an aerial toy plane ride (spotting a crow), and visits a toy shop to buy a toy and a toy mobile phone. Includes extensive alphabet, blending, and word-building reviews.",
            "learningOutcomes": [
              "Recognize and use the letters ط, ل, ج, and غ in words.",
              "Blend consonant + long vowel waw (و) + consonant to read words like بُوم, تُوت, دُود, and صُوص.",
              "Read park ride and toy vocabulary (طَيَّارَة، قِطَار، دَرَّاجَة، حَارِس، لُعْبَة، جَوَّال، غُرَاب).",
              "Unscramble numbered letter puzzles, match starting syllables to words, and review 22 learned letters on the alphabet train."
            ],
            "keyVocabulary": [
              {
                "term": "حَدِيقَةُ الطِّفْل",
                "meaning": "Children's Park",
                "malayalam": "കുട്ടികളുടെ പാർക്ക്"
              },
              {
                "term": "حَارِس",
                "meaning": "Guard",
                "malayalam": "കാവൽക്കാരൻ"
              },
              {
                "term": "الْبَوَّابَة",
                "meaning": "The gate",
                "malayalam": "പ്രധാന കവാടം"
              },
              {
                "term": "تَذْكِرَة",
                "meaning": "Ticket",
                "malayalam": "ടിക്കറ്റ്"
              },
              {
                "term": "قِطَار",
                "meaning": "Train",
                "malayalam": "തീവണ്ടി"
              },
              {
                "term": "دَرَّاجَة",
                "meaning": "Bicycle",
                "malayalam": "സൈക്കിൾ"
              },
              {
                "term": "طَوِيل",
                "meaning": "Long",
                "malayalam": "നീളമുള്ള"
              },
              {
                "term": "سَرِيع",
                "meaning": "Fast",
                "malayalam": "വേഗതയുള്ള"
              },
              {
                "term": "عَجِيب",
                "meaning": "Wonderful / Amazing",
                "malayalam": "അത്ഭുതകരം"
              },
              {
                "term": "غُرَاب",
                "meaning": "Crow",
                "malayalam": "കാക്ക"
              },
              {
                "term": "لُعْبَة",
                "meaning": "Toy",
                "malayalam": "കളിപ്പാട്ടം"
              },
              {
                "term": "جَوَّال",
                "meaning": "Mobile phone",
                "malayalam": "മൊബൈൽ ഫോൺ"
              }
            ],
            "activities": [
              "Sing two versions of the train song ('تُوتُو قِطَار' and picture-rebus 'كُوكُو قِطَار') (pp.93–94).",
              "Combine letters with long vowel و to write بُوم، تُوت، دُود، صُوص (p.94).",
              "Color a rose red (أَحْمَر) and its leaves green (أَخْضَر) (p.97).",
              "Color grapes according to letter code: ط red, ج green, ل yellow (p.100).",
              "Chant vehicle rhyme with 'هٰذِهِ', then match starting syllables (شَا، قِ، حَا، غُ، طَ، دَ، لُ، جَ) to words from the word bank (p.101).",
              "Arrange numbered letters to form 'غُرَاب' and 'بَبْغَاء' (p.102).",
              "Write Arabic names under 12 illustrations of vehicles, park characters, animals, and toys (p.103).",
              "Read and count 22 letters along the alphabet train (p.104), and build words inside blank train cars following the example 'أَرْنَب' (p.105)."
            ],
            "coreConcepts": [
              "Letters ط, ل, ج, and غ",
              "Long vowel waw (حَرْفُ الْمَدِّ و)",
              "Preposition أَمَامَ (in front of)",
              "Polite requests with مَاذَا تُرِيدُ؟ / أُرِيدُ",
              "Consolidation of 22 Arabic letters learned across Units 1–4"
            ],
            "sampleQuestions": [
              {
                "question": "Which word is formed by connecting 'تُ + و + ت'?",
                "options": [
                  "بُوم",
                  "تُوت",
                  "دُود",
                  "صُوص"
                ],
                "answer": "تُوت",
                "hint": "Blend the initial letter ta with long vowel uu and final ta."
              },
              {
                "question": "Rearrange the numbered letters (1:غُ، 2:رَ، 3:ا، 4:ب) to spell the bird's name:",
                "options": [
                  "غُرَاب",
                  "بَبْغَاء",
                  "حَمَامَة"
                ],
                "answer": "غُرَاب",
                "hint": "Read the letters from 1 to 4 right-to-left."
              },
              {
                "question": "According to the grape-coloring key (p.100), what color is 'قِطَار'?",
                "options": [
                  "أَحْمَر (red)",
                  "أَخْضَر (green)",
                  "أَصْفَر (yellow)"
                ],
                "answer": "أَحْمَر (red)",
                "hint": "Look for the letter ط in the word."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-arabic-vol2-u5",
        "unitNumber": 5,
        "unitTitle": "الْوَحْدَةُ الْخَامِسَة",
        "pageRange": "106-119",
        "theme": "Nature, Insects, Sharing Food, Gardens, and Numbers 8–10",
        "overview": "Celebrates compassion in nature through baby birds cared for by a generous bee, a bee poem about making healing honey, and a vivid garden filled with flowers, vegetables, fruits, and dragonflies. Introduces the final set of core letters (و, ع, ذ, خ, ي), numbers 8 to 10 (ثَمَانِيَة, تِسْعَة, عَشَرَة), and descriptive adjectives.",
        "chapters": [
          {
            "id": "scert-c1-arabic-vol2-u5-c1",
            "chapterNumber": 1,
            "title": "طَعَام... طَعَام...",
            "pageRange": "107-111",
            "summary": "Three hungry baby birds in a nest cry for food while waiting for their mother. A kind honeybee resting on a rose hears them and brings sweet honey. Soon the mother bird returns carrying grapes, everyone exchanges evening greetings, shares the meal, and thanks each other.",
            "learningOutcomes": [
              "Recognize and color the letters و and ع (in isolated, initial, medial, and final shapes).",
              "Read 'وَرْدَة', 'عَسَل', and 'عِنَب'.",
              "Use evening greetings ('مَسَاءُ الْخَيْر / مَسَاءُ النُّور') and gratitude expression ('جَزَاكُمُ الله')."
            ],
            "keyVocabulary": [
              {
                "term": "طَعَام",
                "meaning": "Food",
                "malayalam": "ഭക്ഷണം"
              },
              {
                "term": "جَوْعَان",
                "meaning": "Hungry",
                "malayalam": "വിശക്കുന്നവൻ"
              },
              {
                "term": "نَحْلَة",
                "meaning": "Honeybee",
                "malayalam": "തേനീച്ച"
              },
              {
                "term": "وَرْدَة",
                "meaning": "Rose / Flower",
                "malayalam": "റോസാപ്പൂവ്"
              },
              {
                "term": "عَسَل",
                "meaning": "Honey",
                "malayalam": "തേൻ"
              },
              {
                "term": "عِنَب",
                "meaning": "Grapes",
                "malayalam": "മുന്തിരി"
              },
              {
                "term": "مَسَاءُ الْخَيْر",
                "meaning": "Good evening",
                "malayalam": "ശുഭസായാഹ്നം"
              },
              {
                "term": "مَسَاءُ النُّور",
                "meaning": "Good evening (reply)",
                "malayalam": "ശുഭസായാഹ്നം (മറുപടി)"
              },
              {
                "term": "جَزَاكُمُ الله",
                "meaning": "May God reward you",
                "malayalam": "ദൈവം നിങ്ങൾക്ക് പ്രതിഫലം നൽകട്ടെ"
              }
            ],
            "activities": [
              "Read the word 'عِنَب' and choose the right starting letters to complete '....نَب' (عِ) and '....رْدَة' (وَ) (p.111).",
              "Color all positional forms of ع (عـ، ـعـ، ـع، ع) inside عِنَب، ثَعْلَب، ضَفْدَع، أَرْبَع (p.111)."
            ],
            "coreConcepts": [
              "Positional forms of letter ع (عـ / ـعـ / ـع / ع) and recognition of و",
              "Evening greetings and expressions of kindness and sharing",
              "Simple verb phrases: نَأْكُلُ الْعِنَب (we eat grapes), نَشْرَبُ الْعَسَل (we drink honey)"
            ],
            "sampleQuestions": [
              {
                "question": "Which letter completes the word '....رْدَة' (rose)?",
                "options": [
                  "رَ",
                  "وَ",
                  "زَ"
                ],
                "answer": "وَ",
                "hint": "Sound out the Arabic word for rose: war-dah."
              },
              {
                "question": "What does the kind honeybee bring to the hungry baby birds?",
                "options": [
                  "عَسَل",
                  "عِنَب",
                  "خِيَار"
                ],
                "answer": "عَسَل",
                "hint": "It is a sweet golden food produced by bees."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u5-c2",
            "chapterNumber": 2,
            "title": "اسْمِي نَحْلَة",
            "pageRange": "112",
            "summary": "A lively poem spoken from the bee's point of view, describing itself as sweet and hardworking, making honey day and night as a source of healing for humankind.",
            "learningOutcomes": [
              "Recite the poem clearly with joyful rhythm.",
              "Appreciate the useful role of honeybees and the benefit of honey."
            ],
            "keyVocabulary": [
              {
                "term": "اسْمِي",
                "meaning": "My name is",
                "malayalam": "എന്റെ പേര്"
              },
              {
                "term": "حُلْوَة",
                "meaning": "Sweet / Lovely",
                "malayalam": "മധുരമുള്ള / സുന്ദരിയായ"
              },
              {
                "term": "أَصْنَعُ",
                "meaning": "I make",
                "malayalam": "ഞാൻ ഉണ്ടാക്കുന്നു"
              },
              {
                "term": "لَيْلَ نَهَار",
                "meaning": "Night and day",
                "malayalam": "രാവും പകലും"
              },
              {
                "term": "شِفَاء",
                "meaning": "Healing / Cure",
                "malayalam": "രോഗശാന്തി"
              },
              {
                "term": "لِلْإِنْسَان",
                "meaning": "For humans",
                "malayalam": "മനുഷ്യർക്ക്"
              }
            ],
            "activities": [
              "Recite the bee song with actions mimicking flying and holding a honey pot (p.112)."
            ],
            "coreConcepts": [
              "First-person poetic voice (اسْمِي، أَصْنَعُ)",
              "Opposites in time: لَيْل (night) and نَهَار (day)"
            ],
            "sampleQuestions": [
              {
                "question": "According to the poem, what does honey provide for humans?",
                "options": [
                  "شِفَاء",
                  "حَدِيقَة",
                  "قَلَم"
                ],
                "answer": "شِفَاء",
                "hint": "It means healing or medicine."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u5-c3",
            "chapterNumber": 3,
            "title": "حَدِيقَةٌ جَمِيلَة",
            "pageRange": "113-119",
            "summary": "Explores a lush garden filled with flowers, fruits, corn, cucumbers, and dragonflies. Students count harvested produce from 8 to 10, practice rebus speaking with fruit trucks, sing a garden song, and learn to describe objects with adjectives.",
            "learningOutcomes": [
              "Recognize and read words introducing letters ذ, خ, and ي ('ذُرَة', 'خِيَار', 'يَعْسُوب').",
              "Count and color numbers 8, 9, and 10 (٨ ثَمَانِيَة، ٩ تِسْعَة، ١٠ عَشَرَة).",
              "Form simple noun-adjective phrases using جَمِيل، كَبِير، صَغِير، لَذِيذ، and جَدِيد.",
              "Construct spoken sentences describing cargo inside a truck."
            ],
            "keyVocabulary": [
              {
                "term": "حَدِيقَة",
                "meaning": "Garden",
                "malayalam": "തോട്ടം"
              },
              {
                "term": "أَثْمَار",
                "meaning": "Fruits",
                "malayalam": "പഴങ്ങൾ"
              },
              {
                "term": "أَزْهَار",
                "meaning": "Flowers",
                "malayalam": "പൂക്കൾ"
              },
              {
                "term": "خِيَار",
                "meaning": "Cucumber",
                "malayalam": "വെള്ളരിക്ക"
              },
              {
                "term": "ذُرَة",
                "meaning": "Corn / Maize",
                "malayalam": "ചോളം"
              },
              {
                "term": "يَعْسُوب",
                "meaning": "Dragonfly",
                "malayalam": "തുമ്പി"
              },
              {
                "term": "ثَمَانِيَة",
                "meaning": "Eight (8)",
                "malayalam": "എട്ട്"
              },
              {
                "term": "تِسْعَة",
                "meaning": "Nine (9)",
                "malayalam": "ഒൻപത്"
              },
              {
                "term": "عَشَرَة",
                "meaning": "Ten (10)",
                "malayalam": "പത്ത്"
              },
              {
                "term": "قَمِيص",
                "meaning": "Shirt",
                "malayalam": "ഷർട്ട്"
              },
              {
                "term": "جَدِيد",
                "meaning": "New",
                "malayalam": "പുതിയ"
              },
              {
                "term": "رِيش",
                "meaning": "Feather",
                "malayalam": "തൂവൽ"
              }
            ],
            "activities": [
              "Count cucumbers (8), apples (9), and pomegranates (10), then color outlined numerals ٨، ٩، ١٠ (p.115).",
              "Read rebus sentences about trucks carrying corn, pineapple, grapes, and apples; draw cargo in the empty truck and speak a sentence about it (p.116).",
              "Sing the garden rhyme 'حَدِيقَةٌ جَمِيلَة أَلْوَانٌ عَدِيدَة' (p.117).",
              "Read descriptive noun-adjective phrases: فِيلٌ كَبِير، قَمِيصٌ جَدِيد، حَلِيبٌ لَذِيذ، دِيكٌ صَغِير، رِيشٌ جَمِيل (p.118).",
              "Select the correct Arabic word from three choices for pictures of corn, cucumber, dragonfly, rose, and honey (p.119)."
            ],
            "coreConcepts": [
              "Letters ذ, خ, and ي",
              "Numbers 8–10 (completing counting 1–10)",
              "Arabic noun + adjective word order",
              "Plural nature nouns: أَزْهَار، أَثْمَار، أَعْشَاب، أَشْجَار"
            ],
            "sampleQuestions": [
              {
                "question": "Which word matches the picture of a dragonfly?",
                "options": [
                  "يَعْسُوب",
                  "بَيْت",
                  "ظَبْي"
                ],
                "answer": "يَعْسُوب",
                "hint": "It begins with the letter ي."
              },
              {
                "question": "Which adjective best completes 'قَمِيصٌ ____' (a new shirt)?",
                "options": [
                  "جَدِيد",
                  "لَذِيذ",
                  "طَوِيل"
                ],
                "answer": "جَدِيد",
                "hint": "Look at the adjective phrases on page 118."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-arabic-vol2-u6",
        "unitNumber": 6,
        "unitTitle": "الْوَحْدَةُ السَّادِسَة",
        "pageRange": "120-138",
        "theme": "Eid Festival, Gifts, Clothes, Colors, and Complete Alphabet Review",
        "overview": "Follows farmer Hamid's family and young Salim preparing for and celebrating Eid by receiving clothes as a gift from grandfather, visiting their maternal uncle, sharing a festive meal, and sending a family photo. Introduces the letter هـ, distinguishes ta marbuta (ة/ـة) from ta maftuha (ت), reinforces all three long vowels (ا، و، ي), 6 colors, clothing vocabulary, and reviews numbers 1–10 and the full Arabic alphabet (followed by the illustrated glossary الْمُعْجَم and alphabet chart on pp.139–141).",
        "chapters": [
          {
            "id": "scert-c1-arabic-vol2-u6-c1",
            "chapterNumber": 1,
            "title": "هَدِيَّة",
            "pageRange": "121-129",
            "summary": "Farmer Hamid returns home from the field talking with his wife about buying clothes for Eid tomorrow. They greet the grandfather, and little Salim excitedly shows a gift box from his grandfather containing a white shirt, black trousers, and a blue coat.",
            "learningOutcomes": [
              "Recognize, trace, and color all four forms of the letter هـ (هـ، ـهـ، ـه، ه).",
              "Distinguish between open ta (ت) and tied ta / ta marbuta (ة / ـة) in word endings.",
              "Blend words with all three long vowels: ا (قَالَ، قَامَ), و (نُور، نُوح), and ي (رِيش، رِيح).",
              "Identify 6 basic colors (أَزْرَق، أَبْيَض، أَحْمَر، أَسْوَد، أَخْضَر، أَصْفَر) and 3 clothing items (قَمِيص، بَنْطَلُون، مِعْطَف)."
            ],
            "keyVocabulary": [
              {
                "term": "هَدِيَّة",
                "meaning": "Gift / Present",
                "malayalam": "സമ്മാനം"
              },
              {
                "term": "مُزَارِع",
                "meaning": "Farmer",
                "malayalam": "കർഷകൻ"
              },
              {
                "term": "الْعِيد",
                "meaning": "Eid / Festival",
                "malayalam": "പെരുന്നാൾ"
              },
              {
                "term": "مَلَابِس",
                "meaning": "Clothes",
                "malayalam": "വസ്ത്രങ്ങൾ"
              },
              {
                "term": "جَدّ",
                "meaning": "Grandfather",
                "malayalam": "മുത്തച്ഛൻ"
              },
              {
                "term": "بَنْطَلُون",
                "meaning": "Trousers / Pants",
                "malayalam": "പാന്റ്സ്"
              },
              {
                "term": "مِعْطَف",
                "meaning": "Coat",
                "malayalam": "കോട്ട്"
              },
              {
                "term": "أَزْرَق",
                "meaning": "Blue",
                "malayalam": "നീല"
              },
              {
                "term": "أَبْيَض",
                "meaning": "White",
                "malayalam": "വെള്ള"
              },
              {
                "term": "أَسْوَد",
                "meaning": "Black",
                "malayalam": "കറുപ്പ്"
              },
              {
                "term": "أَحْمَر",
                "meaning": "Red",
                "malayalam": "ചുവപ്പ്"
              },
              {
                "term": "أَخْضَر",
                "meaning": "Green",
                "malayalam": "പച്ച"
              }
            ],
            "activities": [
              "Trace and color letter هـ, then color all shapes of هـ in هَدِيَّة، مَهْد، وَجْه، مِيَاه (p.125).",
              "Complete 'بَيْـ....' (ت) and 'وَرْدَ...' (ة) using open or tied ta (p.126).",
              "Connect syllables to long vowels ا، و، ي to write قَالَ، قَامَ، نُور، نُوح، رِيش، رِيح (p.126).",
              "Color the coat blue, shirt red, and trousers black following the color key (p.129)."
            ],
            "coreConcepts": [
              "All four positional forms of هـ",
              "Ta maftuha (ت) vs Ta marbuta (ة / ـة)",
              "Three Arabic long vowels (حُرُوفُ الْمَدِّ: ا، و، ي)",
              "Clothing nouns paired with color adjectives"
            ],
            "sampleQuestions": [
              {
                "question": "Which letter correctly finishes the word 'وَرْدَ...' (rose)?",
                "options": [
                  "ت",
                  "ة",
                  "ـة"
                ],
                "answer": "ة",
                "hint": "The letter د does not connect to the letter after it, so use the isolated form."
              },
              {
                "question": "What word is formed by joining 'نُو + ح'?",
                "options": [
                  "نُور",
                  "نُوح",
                  "رِيح"
                ],
                "answer": "نُوح",
                "hint": "Keep the final letter ح."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u6-c2",
            "chapterNumber": 2,
            "title": "مَلَابِسِي",
            "pageRange": "130",
            "summary": "A joyful poem celebrating new, colorful, and varied clothes of lovely shapes—including clothes gifted by a classmate.",
            "learningOutcomes": [
              "Recite the poem about clothes with correct rhythm and pronunciation.",
              "Identify descriptive adjectives relating to clothes (جَدِيدَة، جَمِيلَة، لَطِيفَة، أَلِيفَة، أَنِيسَة)."
            ],
            "keyVocabulary": [
              {
                "term": "مَلَابِسِي",
                "meaning": "My clothes",
                "malayalam": "എന്റെ വസ്ത്രങ്ങൾ"
              },
              {
                "term": "أَنْوَاعُهَا عَدِيدَة",
                "meaning": "Its types are many",
                "malayalam": "അവ പല തരത്തിലാണ്"
              },
              {
                "term": "أَلْوَانُهَا حَبِيبَة",
                "meaning": "Its colors are lovely",
                "malayalam": "അവയുടെ നിറങ്ങൾ പ്രിയപ്പെട്ടതാണ്"
              },
              {
                "term": "أَشْكَالُهَا",
                "meaning": "Its shapes",
                "malayalam": "അവയുടെ രൂപങ്ങൾ"
              },
              {
                "term": "زَمِيلَة",
                "meaning": "Classmate / Female friend",
                "malayalam": "സഹപാഠിനി"
              }
            ],
            "activities": [
              "Recite the rhyme 'مَلَابِسِي جَدِيدَة' while naming garments and colors shown in the collage (p.130)."
            ],
            "coreConcepts": [
              "Feminine adjective agreement with non-human plurals (مَلَابِسُ جَدِيدَة)",
              "Rhyming poetic endings (-īdah, -ībah, -īfah, -īsah, -īlah)"
            ],
            "sampleQuestions": [
              {
                "question": "Who gifted the clothes mentioned at the end of the poem?",
                "options": [
                  "زَمِيلَة",
                  "حَارِس",
                  "مُزَارِع"
                ],
                "answer": "زَمِيلَة",
                "hint": "Check the very last word of the poem."
              }
            ]
          },
          {
            "id": "scert-c1-arabic-vol2-u6-c3",
            "chapterNumber": 3,
            "title": "فِي يَوْمِ الْعِيد",
            "pageRange": "131-138",
            "summary": "On Eid morning, Salim wakes up early, puts on his new clothes, and visits his maternal uncle's home with his family. They exchange warm Islamic greetings, dine together on rice and fruits, take a cheerful selfie, and send the photo to Salim's friend. Concludes with a poem on greeting with peace and full review exercises for numbers 1–10, 6 colors, and the entire Arabic alphabet.",
            "learningOutcomes": [
              "Use common Eid and social greetings: 'السَّلَامُ عَلَيْكُمْ / وَعَلَيْكُمُ السَّلَام', 'كَيْفَ الْحَال؟ / زَيْن، الْحَمْدُ لِلّٰه', and 'مَا شَاءَ اللّٰه!'.",
              "Construct short past-tense sentences using 'أَكَلُوا' (they ate) and foods seen on the dining table.",
              "Match all 10 Arabic number words (وَاحِد–عَشَرَة) to shuffled Arabic-Indic numerals (١–١٠).",
              "Read and apply 6 color words correctly, and sequence all 28 Arabic letters from ا to ي."
            ],
            "keyVocabulary": [
              {
                "term": "مُبَكِّرًا",
                "meaning": "Early",
                "malayalam": "നേരത്തെ"
              },
              {
                "term": "أُسْرَة",
                "meaning": "Family",
                "malayalam": "കുടുംബം"
              },
              {
                "term": "خَال",
                "meaning": "Maternal uncle",
                "malayalam": "അമ്മാവൻ"
              },
              {
                "term": "كَيْفَ الْحَال؟",
                "meaning": "How are you?",
                "malayalam": "സുഖമാണോ?"
              },
              {
                "term": "الْمَائِدَة",
                "meaning": "The dining table",
                "malayalam": "ഭക്ഷണമേശ"
              },
              {
                "term": "أَكَلُوا",
                "meaning": "They ate",
                "malayalam": "അവർ കഴിച്ചു"
              },
              {
                "term": "الصُّورَة",
                "meaning": "The photo / picture",
                "malayalam": "ഫോട്ടോ / ചിത്രം"
              },
              {
                "term": "مَا شَاءَ اللّٰه!",
                "meaning": "God has willed it! (wonder/praise)",
                "malayalam": "മാഷാ അല്ലാഹ്! (പ്രശംസ)"
              }
            ],
            "activities": [
              "Complete sentences with foods pictured on the Eid dining table: 'أَكَلُوا التُّفَّاح', 'أَكَلُوا ____' (p.133).",
              "Recite the poem on greeting others peacefully ('سَلِّمْ خَلِيلِي قَوْلَ الْأَمَانِ') (p.135).",
              "Match Arabic number words وَاحِد through عَشَرَة to shuffled numerals ١–١٠ (p.136).",
              "Color the six umbrella panels labeled أَصْفَر، أَخْضَر، أَبْيَض، أَسْوَد، أَزْرَق، أَحْمَر (p.137).",
              "Connect the dots in Arabic alphabetical order from ا to ي to reveal and color a picture (p.138)."
            ],
            "coreConcepts": [
              "Cultural celebration of Eid, family ties, and hospitality",
              "Simple past-tense narrative verbs (قَامَ، لَبِسَ، ذَهَبَ، جَلَسُوا، أَكَلُوا، أَرْسَلَ)",
              "Mastery review of numbers 1–10, 6 basic colors, and full Arabic alphabet sequence (reinforced by the illustrated Glossary on pp.139–141)"
            ],
            "sampleQuestions": [
              {
                "question": "Which numeral matches the Arabic word 'ثَمَانِيَة'?",
                "options": [
                  "٦",
                  "٧",
                  "٨",
                  "٩"
                ],
                "answer": "٨",
                "hint": "It comes right after سَبْعَة (٧)."
              },
              {
                "question": "Which letter comes immediately after 'ط' when connecting the dots from ا to ي?",
                "options": [
                  "ض",
                  "ظ",
                  "ع"
                ],
                "answer": "ظ",
                "hint": "It has the exact same shape as ط with one dot above."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-mal-padavali",
    "bookTitle": "കേരളപാഠാവലി (ഭാഗം - 1)",
    "subject": "Malayalam",
    "subjectId": "malayalam",
    "medium": "Malayalam",
    "grade": 1,
    "edition": "2025 (First Edition: 2024)",
    "totalPages": 80,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/mal/1/9/Keralapadavali%20Malayalam%20_1751016554216_182380349.pdf",
    "linkedChapterId": "c1-mal-akshara",
    "linkedLessonId": "lesson-c1-mal-vowels-001",
    "units": [
      {
        "id": "scert-c1-mal-padavali-u1",
        "unitNumber": 1,
        "unitTitle": "പറവ പാറി",
        "pageRange": "8-11",
        "theme": "Birds, rhythm, creative crafts, and curiosity through simple science exploration",
        "overview": "Introduces early Malayalam reading through rhythmic bird-themed phrases using foundational letters (പ, ട, റ, വ, ക, ത, ല, ന and vowel markers ാ, ി). Integrates visual observation of common birds, eggshell art and craft, and a playful hands-on strength test with books balanced on eggshells.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u1-c1",
            "chapterNumber": 1,
            "title": "പറവ പാറി",
            "pageRange": "8-9",
            "summary": "A short rhythmic chant celebrating birds perched on branches, hopping on the ground, chirping, and soaring through the sky. Colorful illustrations introduce crows, parrots, white birds, a blue long-beaked bird, small yellow birds in flight, and a peacock looking upward.",
            "learningOutcomes": [
              "Recognize and recite rhythmic sound patterns using basic Malayalam letters.",
              "Identify foundational letters (പ, ട, റ, വ, ക, ത, ല, ന) and vowel signs (ാ, ി) in simple words.",
              "Observe and name familiar birds seen in the surroundings."
            ],
            "keyVocabulary": [
              {
                "term": "പറവ",
                "meaning": "Bird",
                "malayalam": "പറവ"
              },
              {
                "term": "പാറി",
                "meaning": "Flew / soared",
                "malayalam": "പാറി"
              },
              {
                "term": "കലപില",
                "meaning": "Chirping / chattering sound of birds",
                "malayalam": "കലപില"
              },
              {
                "term": "പാടി",
                "meaning": "Sang",
                "malayalam": "പാടി"
              }
            ],
            "activities": [
              "Rhythmic choral recitation of the bird chant with clapping and wing-flapping actions.",
              "Picture talk identifying the different birds, fruits, and colors on pages 8 and 9.",
              "Letter spotting and tracing exercises for പ, ട, റ, വ, ത, ന, ക, ല."
            ],
            "coreConcepts": [
              "Early phonemic awareness and rhythm in Malayalam",
              "Diversity of local birds (crows, parrots, peacock, small birds)"
            ],
            "sampleQuestions": [
              {
                "question": "പാഠത്തിലെ താളാത്മക വരികൾ അനുസരിച്ച് പറവകൾ എന്താണ് ചെയ്തത്?",
                "options": [
                  "പട പട പാറി",
                  "നീന്തി നടന്നു",
                  "ഉറങ്ങിപ്പോയി"
                ],
                "answer": "പട പട പാറി",
                "hint": "പേജ് 9-ൽ മഞ്ഞക്കിളികൾ പറക്കുന്ന ചിത്രത്തിനടുത്തുള്ള വരി നോക്കൂ."
              },
              {
                "question": "മരച്ചില്ലകളിൽ ഇരിക്കുന്നതും പറക്കുന്നതുമായ ഏതൊക്കെ പക്ഷികളെയാണ് ചിത്രത്തിൽ കാണുന്നത്?",
                "answer": "കാക്ക, തത്ത, വെള്ളക്കിളികൾ, നീലക്കിളി, മഞ്ഞക്കിളികൾ, മയിൽ.",
                "hint": "പേജ് 8-ഉം 9-ഉം സൂക്ഷ്മമായി നിരീക്ഷിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u1-c2",
            "chapterNumber": 2,
            "title": "മുട്ടത്തോട് കലാവേലയും പരീക്ഷണവും",
            "pageRange": "10-11",
            "summary": "Two wordless visual activity spreads extending the bird/egg theme. On page 10, children paint and decorate empty eggshells to create hanging ornaments and cute animal or character faces using brushes, scissors, and paints. On page 11, students predict and observe how well a stack of books can rest on four half-eggshells placed like pillars.",
            "learningOutcomes": [
              "Develop fine motor skills and creativity by crafting decorative objects from waste eggshells.",
              "Predict, experiment, and observe the surprising structural strength of arched eggshells.",
              "Describe observations verbally in simple Malayalam sentences."
            ],
            "keyVocabulary": [
              {
                "term": "മുട്ടത്തോട്",
                "meaning": "Eggshell",
                "malayalam": "മുട്ടത്തോട്"
              },
              {
                "term": "നിറം",
                "meaning": "Color / paint",
                "malayalam": "നിറം"
              },
              {
                "term": "പുസ്തകം",
                "meaning": "Book",
                "malayalam": "പുസ്തകം"
              },
              {
                "term": "പരീക്ഷണം",
                "meaning": "Experiment",
                "malayalam": "പരീക്ഷണം"
              }
            ],
            "activities": [
              "Paint faces and patterns on clean, empty eggshells and hang them on threads as classroom mobiles.",
              "Arrange four balanced eggshell halves and carefully stack books on top to test their strength.",
              "Compare the two thought bubbles on page 11 and discuss why books stay balanced or tip over."
            ],
            "coreConcepts": [
              "Creative reuse of everyday natural materials (eggshells)",
              "Basic inquiry: prediction vs. observation in a simple balance/strength test"
            ],
            "sampleQuestions": [
              {
                "question": "മുട്ടത്തോടുകൾ കൊണ്ട് കുട്ടികൾ എന്തെല്ലാം രൂപങ്ങളാണ് ഉണ്ടാക്കിയത്?",
                "answer": "നിറമുള്ള തൂങ്ങുന്ന രൂപങ്ങൾ, വണ്ടുകൾ, മൃഗങ്ങളുടെയും മനുഷ്യരുടെയും മുഖങ്ങൾ.",
                "hint": "പേജ് 10-ലെ മേശയ്ക്ക് മുകളിലും മുകളിൽ തൂങ്ങിയിരിക്കുന്നതുമായ രൂപങ്ങൾ കാണൂ."
              },
              {
                "question": "പുസ്തകങ്ങൾ മറിഞ്ഞുപോകാതെ നിർത്താൻ മുട്ടത്തോടുകൾ എങ്ങനെയാണ് വയ്ക്കേണ്ടത്?",
                "answer": "നാല് മൂലകളിലും ഒരേ ഉയരത്തിൽ നിവർത്തിവച്ച് ശ്രദ്ധാപൂർവ്വം പുസ്തകങ്ങൾ മുകളിൽ അടുക്കുക.",
                "hint": "പേജ് 11-ലെ വലിയ നീല ചിന്താബബിൾ നോക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u2",
        "unitNumber": 2,
        "unitTitle": "പൂവ് ചിരിച്ചു",
        "pageRange": "12-15",
        "theme": "Flowers, birds, post-rain freshness, and coloring",
        "overview": "Explores nature coming alive after the rain stops. Through short conversational sentences and fill-in-the-blank prompts, children observe a flowering plant calling out to a colorful bird sipping nectar and a duck splashing in water. Followed by a two-page floral and butterfly coloring spread titled 'നിറം തരൂ'. (Note: Printed Table of Contents lists page 14, whereas the unit begins on page 12.)",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u2-c1",
            "chapterNumber": 1,
            "title": "പൂവ് ചിരിച്ചു",
            "pageRange": "12-13",
            "summary": "After the rain clears, a cheerful flowering plant standing in water invites a little bird to come over. A colorful sunbird flies in to drink nectar from the red blossom, and the flower stands smiling. On the next page, a duck in the pond reacts playfully with an incomplete speech bubble for students to imagine and complete.",
            "learningOutcomes": [
              "Read short, simple sentences describing nature events after rain.",
              "Complete missing words and imaginative dialogues in context.",
              "Express appreciation for plants, flowers, and birds."
            ],
            "keyVocabulary": [
              {
                "term": "പൂവ്",
                "meaning": "Flower",
                "malayalam": "പൂവ്"
              },
              {
                "term": "മഴ",
                "meaning": "Rain",
                "malayalam": "മഴ"
              },
              {
                "term": "കുരുവി",
                "meaning": "Little bird / sparrow",
                "malayalam": "കുരുവി"
              },
              {
                "term": "ചിരിച്ചു",
                "meaning": "Smiled / bloomed cheerfully",
                "malayalam": "ചിരിച്ചു"
              },
              {
                "term": "താറാവ്",
                "meaning": "Duck",
                "malayalam": "താറാവ്"
              }
            ],
            "activities": [
              "Fill in the speech bubble of the flowering plant ('കുരുവി കുരുവി വാ...') and the duck ('അതാ...').",
              "Complete the incomplete sentence 'പൂവ് ................ നിന്നു.' and add two more lines of their own.",
              "Enact a short conversation between a flower, a bird, and a duck."
            ],
            "coreConcepts": [
              "Interaction between flowers and nectar-feeding birds",
              "Creative sentence completion and dialogue writing"
            ],
            "sampleQuestions": [
              {
                "question": "മഴ മാറിയപ്പോൾ പൂവ് ആരെയാണ് വിളിച്ചത്?",
                "options": [
                  "കുരുവിയെ",
                  "പൂച്ചയെ",
                  "മുയലിനെ"
                ],
                "answer": "കുരുവിയെ",
                "hint": "പേജ് 12-ലെ പൂവിന്റെ സംഭാഷണ ബബിൾ വായിക്കൂ."
              },
              {
                "question": "വെള്ളത്തിൽ കളിക്കുന്ന താറാവ് പൂവിനെയും കുരുവിയെയും കണ്ട് എന്തായിരിക്കും പറഞ്ഞിരിക്കുക?",
                "answer": "ഉദാഹരണം: 'അതാ പൂവ് ചിരിക്കുന്നു!' അല്ലെങ്കിൽ 'അതാ കുരുവി തേൻ കുടിക്കുന്നു!'",
                "hint": "പേജ് 12-ഉം 13-ഉം ചേർത്തുനോക്കി സ്വന്തമായി ഒരു വാക്യം പറയൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u2-c2",
            "chapterNumber": 2,
            "title": "നിറം തരൂ",
            "pageRange": "14-15",
            "summary": "A rich two-page black-and-white line drawing spread inviting children to color a garden and pond habitat featuring hibiscus, marigold, rose, ixora, water lily/lotus, banana tree with fruit bunch, butterflies, a squirrel, and a fruit bat.",
            "learningOutcomes": [
              "Identify common garden flowers, water plants, and small creatures.",
              "Develop hand-eye coordination, color sense, and neatness while coloring.",
              "Talk about natural colors observed in real flowers and animals."
            ],
            "keyVocabulary": [
              {
                "term": "നിറം",
                "meaning": "Color",
                "malayalam": "നിറം"
              },
              {
                "term": "ചിത്രശലഭം",
                "meaning": "Butterfly",
                "malayalam": "ചിത്രശലഭം"
              },
              {
                "term": "വാഴ",
                "meaning": "Banana plant",
                "malayalam": "വാഴ"
              },
              {
                "term": "അണ്ണാൻ",
                "meaning": "Squirrel",
                "malayalam": "അണ്ണാൻ"
              },
              {
                "term": "ആമ്പൽ",
                "meaning": "Water lily",
                "malayalam": "ആമ്പൽ"
              }
            ],
            "activities": [
              "Color the flowers, leaves, butterflies, banana bunch, squirrel, bat, and water lily using appropriate colors.",
              "Name as many flowers and living creatures shown in the two pages as possible."
            ],
            "coreConcepts": [
              "Observation of local flora and fauna",
              "Artistic expression through coloring"
            ],
            "sampleQuestions": [
              {
                "question": "നിറം കൊടുക്കാനുള്ള ചിത്രത്തിൽ കാണുന്ന രണ്ട് ജീവികളുടെ പേരെഴുതുക.",
                "answer": "ചിത്രശലഭം, അണ്ണാൻ (വവ്വാൽ എന്നിവയും കാണാം).",
                "hint": "പേജ് 14-ഉം 15-ഉം നോക്കി പറക്കുന്നതും മരത്തിൽ ഇരിക്കുന്നതുമായ ജീവികളെ കണ്ടെത്തൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u3",
        "unitNumber": 3,
        "unitTitle": "മാനത്ത് പട്ടം",
        "pageRange": "16-21",
        "theme": "Sky, surrounding landscape, traditional games, festivals, and eco-friendly toys",
        "overview": "Takes children on a joyful aerial journey with a flying kite looking down at homes, forests, vehicles, ponds, and rivers. Expands into celebrating collective outdoor play, Kerala's festival rhythms, traditional games, and handmade leaf/wood toys.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u3-c1",
            "chapterNumber": 1,
            "title": "മാനത്ത് പട്ടം",
            "pageRange": "16-17",
            "summary": "A smiling kite soars high in the sky near the clouds and spots a house, forest, and vehicles below. The second page expands the view using simple repeating sentence structures ('...ഉണ്ട്') describing trees, birds, nests, ponds, rivers, and fish.",
            "learningOutcomes": [
              "Use simple repeating patterns ('കണ്ടു', 'ഉണ്ട്') to build short descriptive poems.",
              "Identify natural and man-made elements in a landscape illustration.",
              "Understand basic relationships in nature (tree–bird–nest, river–fish)."
            ],
            "keyVocabulary": [
              {
                "term": "മാനം",
                "meaning": "Sky",
                "malayalam": "മാനം"
              },
              {
                "term": "പട്ടം",
                "meaning": "Kite",
                "malayalam": "പട്ടം"
              },
              {
                "term": "വീട്",
                "meaning": "House",
                "malayalam": "വീട്"
              },
              {
                "term": "കാട്",
                "meaning": "Forest",
                "malayalam": "കാട്"
              },
              {
                "term": "വണ്ടി",
                "meaning": "Vehicle",
                "malayalam": "വണ്ടി"
              },
              {
                "term": "പുഴ",
                "meaning": "River",
                "malayalam": "പുഴ"
              },
              {
                "term": "കുളം",
                "meaning": "Pond",
                "malayalam": "കുളം"
              }
            ],
            "activities": [
              "Fill in the blanks on page 16 naming more things the kite saw in the picture (e.g., മഴവില്ല്, കുളം, കാർ).",
              "Add three more '...ഉണ്ട്' lines on page 17 by observing the hill, rainbow, car, fox, and trees."
            ],
            "coreConcepts": [
              "Spatial observation (aerial view of surroundings)",
              "Natural and built environments"
            ],
            "sampleQuestions": [
              {
                "question": "മാനത്ത് പറന്ന പട്ടം താഴെ എന്തെല്ലാമാണ് കണ്ടത്?",
                "answer": "വീട്, കാട്, വണ്ടി (കൂടാതെ മരം, കുളം, പുഴ, മഴവില്ല് എന്നിവയും ചിത്രത്തിലുണ്ട്).",
                "hint": "പേജ് 16-ലെ കവിതയും പേജ് 17-ലെ ചിത്രവും നോക്കൂ."
              },
              {
                "question": "പുഴയിലും മരത്തിലുമായി കാണുന്ന ജീവികൾ ഏവ?",
                "answer": "പുഴയിൽ മീനുകളും മരത്തിൽ കിളികളും ഉണ്ട് (മരച്ചുവട്ടിൽ കുറുക്കനുമുണ്ട്).",
                "hint": "പേജ് 17-ലെ വരികളും ചിത്രത്തിന്റെ താഴെഭാഗവും പരിശോധിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u3-c2",
            "chapterNumber": 2,
            "title": "ആർപ്പോ ഇർറോ",
            "pageRange": "18",
            "summary": "A lively illustration and chant depicting children playing together outdoors—playing blindman's buff, swinging, kicking a ball, hide-and-seek, and pulling a friend seated on a palm-frond sled along with a teddy bear and puppy. The rhyme invites all friends to come dancing and singing together.",
            "learningOutcomes": [
              "Sing joyful action chants with collective rhythm.",
              "Appreciate teamwork, inclusivity, and traditional outdoor childhood games.",
              "Extend the rhyme with original playful lines."
            ],
            "keyVocabulary": [
              {
                "term": "ആടിവരൂ",
                "meaning": "Come dancing",
                "malayalam": "ആടിവരൂ"
              },
              {
                "term": "പാടിവരൂ",
                "meaning": "Come singing",
                "malayalam": "പാടിവരൂ"
              },
              {
                "term": "കൂട്ടരേ",
                "meaning": "Friends / companions",
                "malayalam": "കൂട്ടരേ"
              }
            ],
            "activities": [
              "Identify all the games children are playing in the illustration (ഊഞ്ഞാലാട്ടം, പന്തുകളി, ഒളിച്ചുകളി, കണ്ണുകെട്ടിക്കളി, വണ്ടിവലിക്കളി).",
              "Add two more rhyming lines at the bottom of the chant.",
              "Sing the chant while playing group games in the schoolyard."
            ],
            "coreConcepts": [
              "Joy of physical play and friendship",
              "Kerala folk rhythm ('ആർപ്പോ ഇർറോ')"
            ],
            "sampleQuestions": [
              {
                "question": "ചിത്രത്തിൽ കുട്ടികൾ ഏതൊക്കെ കളികളാണ് കളിക്കുന്നത്?",
                "answer": "ഊഞ്ഞാലാട്ടം, പന്തുകളി, ഒളിച്ചുകളി, കണ്ണുകെട്ടിക്കളി, ഓലമടൽ/പാള വണ്ടിവലി.",
                "hint": "പേജ് 18-ന്റെ മുകൾഭാഗം മുതൽ താഴെവരെ സൂക്ഷിച്ചു നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u3-c3",
            "chapterNumber": 3,
            "title": "കളിയരങ്ങ്",
            "pageRange": "19-20",
            "summary": "Highlights Kerala's vibrant folk arts and traditional playground games. Page 19 illustrates playful kicking games, pulikali (tiger dance), drumming, and vallam kali (boat race) alongside an incomplete traditional rhyme to finish. Page 20 presents a playful call-and-response rhyme asking children to name games while showing a girl with a coconut-leaf toy, a boy pulling a toy cart, and origami birds.",
            "learningOutcomes": [
              "Become familiar with cultural performances of Kerala (Pulikali, drumming, Vallam Kali).",
              "Complete traditional rhymes using familiar rhythm and vocabulary.",
              "Participate in guessing and naming games orally."
            ],
            "keyVocabulary": [
              {
                "term": "കളിയരങ്ങ്",
                "meaning": "Play arena / stage for games",
                "malayalam": "കളിയരങ്ങ്"
              },
              {
                "term": "അപ്പം",
                "meaning": "Traditional rice cake / snack",
                "malayalam": "അപ്പം"
              },
              {
                "term": "അട",
                "meaning": "Steamed flat rice parcel",
                "malayalam": "അട"
              },
              {
                "term": "വള്ളം",
                "meaning": "Boat",
                "malayalam": "വള്ളം"
              }
            ],
            "activities": [
              "Complete the missing words in the traditional rhyme 'അപ്പം ചുട്ട്...' on page 19.",
              "Identify the cultural scenes in page 19 (പുലികളി, ചെണ്ടമേളം, വള്ളംകളി).",
              "Play a game where students mime a game or folk art and others answer using the rhyme on page 20."
            ],
            "coreConcepts": [
              "Local cultural heritage and festive games of Kerala",
              "Call-and-response rhymes"
            ],
            "sampleQuestions": [
              {
                "question": "പേജ് 19-ലെ ചിത്രത്തിൽ കാണുന്ന കേരളത്തിന്റെ കലാരൂപങ്ങളും ആഘോഷങ്ങളും ഏവ?",
                "answer": "പുലികളി, ചെണ്ടമേളം (കൊട്ട്), വള്ളംകളി.",
                "hint": "വരയൻ വേഷമിട്ട കുട്ടികളെയും ചെണ്ട കൊട്ടുന്നവരെയും വള്ളത്തിലുള്ളവരെയും നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u3-c4",
            "chapterNumber": 4,
            "title": "കളിപ്പാട്ടം വേണോ?",
            "pageRange": "21",
            "summary": "A sweet rhyme addressing a beloved tree, asking for little toys that fly and sing. Illustrations showcase traditional eco-friendly toys made from coconut leaves, palm stems, and wood—spectacles, a horn/whistle, a bird, a tiny basket, and a wheeled log cart pulled by a boy.",
            "learningOutcomes": [
              "Appreciate simple, eco-friendly toys crafted from natural plant materials.",
              "Recite short poems with expression and rhythm.",
              "Identify objects shown in illustrations made from palm/coconut leaves."
            ],
            "keyVocabulary": [
              {
                "term": "കളിപ്പാട്ടം",
                "meaning": "Toy",
                "malayalam": "കളിപ്പാട്ടം"
              },
              {
                "term": "മരം",
                "meaning": "Tree",
                "malayalam": "മരം"
              },
              {
                "term": "പുന്നാരേ",
                "meaning": "Dear / beloved",
                "malayalam": "പുന്നാരേ"
              }
            ],
            "activities": [
              "Name the natural/leaf toys illustrated on page 21 (കണ്ണട, പീപ്പി, കിളി, കുട്ട, കൊച്ചു വണ്ടി).",
              "Craft a simple toy (e.g., palm-leaf whistle or folded paper bird) with help from a teacher or parent."
            ],
            "coreConcepts": [
              "Eco-friendly playthings from nature",
              "Gratitude towards trees and nature"
            ],
            "sampleQuestions": [
              {
                "question": "ഓലയും മരവും ഉപയോഗിച്ച് ഉണ്ടാക്കിയ ഏതൊക്കെ കളിപ്പാട്ടങ്ങളാണ് ചിത്രത്തിലുള്ളത്?",
                "answer": "ഓലക്കണ്ണട, ഓലപ്പീപ്പി, ഓലക്കിളി, ഓലക്കുട്ട, ചിരട്ട/മരവണ്ടി.",
                "hint": "പേജ് 21-ന്റെ വലതുവശം മുകളിലും താഴെ കുട്ടി വലിക്കുന്ന വണ്ടിയും നോക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u4",
        "unitNumber": 4,
        "unitTitle": "പിറന്നാൾസമ്മാനം",
        "pageRange": "22-35",
        "theme": "Domestic and wild animals, friendship, kindness, metamorphosis, and storytelling",
        "overview": "Centers around animal friends searching for a birthday gift for Ammukkidaavu. Through comic speech bubbles, rhymes, fingerprint art, a child-drawn story, coloring, and a jungle rescue tale, children learn about caring for animals, life cycle changes (cocoon to butterfly), and distinguishing pets from wild animals.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u4-c1",
            "chapterNumber": 1,
            "title": "പിറന്നാൾസമ്മാനം",
            "pageRange": "22-25",
            "summary": "A goat, cat, duck, puppy, hen, and chick walk together looking for a birthday present for Ammukkidaavu. They spot a shiny chrysalis ('മുത്ത്') hanging on a thorny lemon tree. When the cat tries to climb up to grab it, the thorns prick it and it tumbles down sadly. Moments later, everyone watches in delight as the chrysalis opens and a beautiful butterfly emerges.",
            "learningOutcomes": [
              "Follow a sequential picture story and read simple speech-bubble dialogues.",
              "Understand gently that a chrysalis/cocoon transforms into a butterfly.",
              "Write short imaginative speech bubbles matching character actions."
            ],
            "keyVocabulary": [
              {
                "term": "പിറന്നാൾസമ്മാനം",
                "meaning": "Birthday gift",
                "malayalam": "പിറന്നാൾസമ്മാനം"
              },
              {
                "term": "മുത്ത്",
                "meaning": "Pearl (used here to describe the shining cocoon/chrysalis)",
                "malayalam": "മുത്ത്"
              },
              {
                "term": "നാരകം",
                "meaning": "Lemon/citrus tree",
                "malayalam": "നാരകം"
              },
              {
                "term": "മുള്ള്",
                "meaning": "Thorn",
                "malayalam": "മുള്ള്"
              },
              {
                "term": "പൂമ്പാറ്റ",
                "meaning": "Butterfly",
                "malayalam": "പൂമ്പാറ്റ"
              },
              {
                "term": "വിഷമിച്ചു",
                "meaning": "Became sad / upset",
                "malayalam": "വിഷമിച്ചു"
              }
            ],
            "activities": [
              "Complete the blank speech bubbles on page 22 (cat's question) and page 23 (puppy's question).",
              "Retell the story in sequence and discuss why the 'pearl' opened into a butterfly."
            ],
            "coreConcepts": [
              "Friendship and thoughtful gift-giving",
              "Metamorphosis (chrysalis/pupa to butterfly)",
              "Reading comic dialogue bubbles"
            ],
            "sampleQuestions": [
              {
                "question": "മൃഗങ്ങൾ ആർക്ക് നൽകാനാണ് പിറന്നാൾസമ്മാനം തേടി നടന്നത്?",
                "options": [
                  "അമ്മുക്കിടാവിന്",
                  "പൂച്ചയ്ക്ക്",
                  "നായ്ക്കുട്ടിക്ക്"
                ],
                "answer": "അമ്മുക്കിടാവിന്",
                "hint": "പേജ് 23-ലെ കോഴിയുടെ സംഭാഷണം വായിക്കൂ."
              },
              {
                "question": "നാരകത്തിൽ കയറിയ പൂച്ചയ്ക്ക് എന്താണ് സംഭവിച്ചത്?",
                "answer": "മുള്ളുകൾ തട്ടി പൂച്ച താഴെ വീണു, വിഷമിച്ചു.",
                "hint": "പേജ് 24-ലെ വരികൾ വായിക്കൂ."
              },
              {
                "question": "നാരകത്തിലെ 'മുത്ത്' പൊട്ടി എന്താണ് പുറത്തുവന്നത്?",
                "answer": "ഒരു ഭംഗിയുള്ള പൂമ്പാറ്റ.",
                "hint": "പേജ് 25-ലെ ചിത്രം നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u4-c2",
            "chapterNumber": 2,
            "title": "പകരം ചേർത്തുപാടാം",
            "pageRange": "26-27",
            "summary": "A joyful poem celebrating the newly emerged butterfly fluttering around and giving Ammu a sweet kiss. On page 27, children replace descriptive words to compose their own customized stanzas while spotting additional creatures like a rabbit, crow, mouse, frog, kitten, and snake.",
            "learningOutcomes": [
              "Substitute adjectives and nouns in a rhythmic poem frame to create new verses.",
              "Recognize and name animals gathered in the garden scene."
            ],
            "keyVocabulary": [
              {
                "term": "ചേലുള്ള",
                "meaning": "Beautiful / graceful",
                "malayalam": "ചേലുള്ള"
              },
              {
                "term": "വട്ടമിട്ടു",
                "meaning": "Circled around",
                "malayalam": "വട്ടമിട്ടു"
              },
              {
                "term": "മുത്തം",
                "meaning": "Kiss",
                "malayalam": "മുത്തം"
              }
            ],
            "activities": [
              "Sing the model verse on page 26 together.",
              "Substitute new describing words (e.g., 'നിറമുള്ള', 'കൊച്ചുള്ള') in the blanks on page 27 to make new verses."
            ],
            "coreConcepts": [
              "Word substitution and creative poetry",
              "Adjectives describing animals"
            ],
            "sampleQuestions": [
              {
                "question": "'ചേലുള്ള പൂമ്പാറ്റ' എന്നതിന് പകരം മറ്റേതൊക്കെ വിശേഷണപദങ്ങൾ ചേർക്കാം?",
                "answer": "ഭംഗിയുള്ള പൂമ്പാറ്റ, നിറമുള്ള പൂമ്പാറ്റ, കൊച്ചു പൂമ്പാറ്റ.",
                "hint": "നിങ്ങൾക്ക് ഇഷ്ടമുള്ള ഒരു വിശേഷണം ചേർത്തുപാടൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u4-c3",
            "chapterNumber": 3,
            "title": "വിരലടയാള ചിത്രങ്ങളും ചോദ്യങ്ങളും",
            "pageRange": "28-29",
            "summary": "A playful question-and-answer writing exercise distinguishing domestic pets from wild animals ('നിങ്ങളുടെ വീട്ടിൽ പൂച്ചയുണ്ടോ? ... കടുവയുണ്ടോ? ... ഞണ്ടുണ്ടോ?'), surrounded by charming thumbprint/fingerprint art depicting a lion, cat, rabbit, cow, flowers, giraffe, dog, chick, bee, caterpillar, frog, duck, turtle, and tree.",
            "learningOutcomes": [
              "Read and answer simple yes/no questions in complete Malayalam sentences.",
              "Distinguish between domestic animals and wild animals.",
              "Create simple animal shapes using thumbprints/fingerprints."
            ],
            "keyVocabulary": [
              {
                "term": "വീട്",
                "meaning": "Home / house",
                "malayalam": "വീട്"
              },
              {
                "term": "പൂച്ച",
                "meaning": "Cat",
                "malayalam": "പൂച്ച"
              },
              {
                "term": "കടുവ",
                "meaning": "Tiger",
                "malayalam": "കടുവ"
              },
              {
                "term": "ഞണ്ട്",
                "meaning": "Crab",
                "malayalam": "ഞണ്ട്"
              }
            ],
            "activities": [
              "Complete the question-answer pairs on pages 28 and 29.",
              "Create thumbprint animals in a notebook using watercolors or ink pads and label them."
            ],
            "coreConcepts": [
              "Domestic vs. wild animals",
              "Question-and-answer sentence structures",
              "Thumbprint art"
            ],
            "sampleQuestions": [
              {
                "question": "നിങ്ങളുടെ വീട്ടിൽ കടുവയുണ്ടോ?",
                "answer": "ഞങ്ങളുടെ വീട്ടിൽ കടുവയില്ല (കടുവ കാട്ടുജീവിയാണ്).",
                "hint": "പേജ് 28-ലെ ചോദ്യത്തിന് സത്യസന്ധമായി ഉത്തരം പറയൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u4-c4",
            "chapterNumber": 4,
            "title": "കിനാവ്",
            "pageRange": "30-31",
            "summary": "A touching picture-story illustrated in child-style crayon drawings: a farmer loved and fed his goat every day, eventually sold it, and that night dreamt that the goat had returned home. The final frame leaves an open ending for students to imagine what happened when the farmer opened the door the next morning.",
            "learningOutcomes": [
              "Read short narrative sentences paired with sequential drawings.",
              "Predict and write a creative ending to an incomplete story."
            ],
            "keyVocabulary": [
              {
                "term": "കിനാവ്",
                "meaning": "Dream",
                "malayalam": "കിനാവ്"
              },
              {
                "term": "കർഷകൻ",
                "meaning": "Farmer",
                "malayalam": "കർഷകൻ"
              },
              {
                "term": "ആട്",
                "meaning": "Goat",
                "malayalam": "ആട്"
              },
              {
                "term": "തീറ്റ",
                "meaning": "Fodder / food for animals",
                "malayalam": "തീറ്റ"
              },
              {
                "term": "വിറ്റു",
                "meaning": "Sold",
                "malayalam": "വിറ്റു"
              }
            ],
            "activities": [
              "Complete the final sentence 'പിറ്റേന്ന് വാതിൽ തുറന്നപ്പോൾ...' imagining what the farmer saw.",
              "Draw a simple five-frame picture story about a favorite pet or dream."
            ],
            "coreConcepts": [
              "Empathy and bond between humans and domestic animals",
              "Open-ended storytelling"
            ],
            "sampleQuestions": [
              {
                "question": "ആടിനെ വിറ്റ രാത്രി കർഷകൻ എന്താണ് കിനാവ് കണ്ടത്?",
                "answer": "ആട് തിരികെ വന്നെന്ന്.",
                "hint": "പേജ് 31-ലെ നടുവിലത്തെ ചിത്രത്തിന്റെ താഴെ വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u4-c5",
            "chapterNumber": 5,
            "title": "നിറം കൊടുത്ത് വരച്ചുചേർക്കാമോ?",
            "pageRange": "32-33",
            "summary": "An interactive coloring and drawing spread featuring farm and household animals (cow, ox, cat, rooster, hen, chicks, rabbit, dog, duck) around a house. Smaller colored vignettes show how humans interact with animals for food (egg, milk, chicken) and companionship/pets (fishbowl, rabbit).",
            "learningOutcomes": [
              "Identify farm animals and understand the benefits/companionship they provide.",
              "Color and add missing animals or details creatively."
            ],
            "keyVocabulary": [
              {
                "term": "പശു",
                "meaning": "Cow",
                "malayalam": "പശു"
              },
              {
                "term": "മുയൽ",
                "meaning": "Rabbit",
                "malayalam": "മുയൽ"
              },
              {
                "term": "കോഴി",
                "meaning": "Hen / rooster",
                "malayalam": "കോഴി"
              },
              {
                "term": "മീൻ",
                "meaning": "Fish",
                "malayalam": "മീൻ"
              }
            ],
            "activities": [
              "Color the farmyard animals and draw additional pets or plants.",
              "Match or discuss which animal gives us eggs, milk, meat, and friendship."
            ],
            "coreConcepts": [
              "Interdependence between humans and domestic animals",
              "Artistic expression"
            ],
            "sampleQuestions": [
              {
                "question": "ചിത്രത്തിലെ ഏതൊക്കെ ജീവികളിൽ നിന്നാണ് നമുക്ക് മുട്ടയും പാലും ലഭിക്കുന്നത്?",
                "answer": "പശുവിൽ നിന്ന് പാൽ, കോഴിയിലും താറാവിലും നിന്ന് മുട്ട.",
                "hint": "പേജ് 32-33-ലെ ചെറിയ നിറമുള്ള ചിത്രങ്ങളും വലിയ കറുപ്പും വെളുപ്പും ചിത്രവും താരതമ്യം ചെയ്യൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u4-c6",
            "chapterNumber": 6,
            "title": "കാർത്തിയും ചൊക്കനും (തലക്കെട്ട് എഴുതുക)",
            "pageRange": "34-35",
            "summary": "An untitled two-page jungle story (with a dotted blank line for students to invent a title). Walking through the forest looking for fruit, the faithful dog Chokkan runs ahead, alerts Kaarthi by pricking its ears, and spots a sleeping tiger. The next day, Chokkan calls Kaarthi to a tree base where a little bird (കുട്ടുറുവൻകിളി) lies injured/thirsty; Kaarthi gives it water, it flies away happily, and Chokkan wags its tail.",
            "learningOutcomes": [
              "Read short narrative text with comprehension.",
              "Suggest a suitable title matching the theme of a story.",
              "Appreciate kindness, alertness, and compassion toward animals and birds."
            ],
            "keyVocabulary": [
              {
                "term": "കായ്",
                "meaning": "Fruit / unripe fruit",
                "malayalam": "കായ്"
              },
              {
                "term": "ചെവി കൂർപ്പിച്ചു",
                "meaning": "Pricked up ears (listening alertly)",
                "malayalam": "ചെവി കൂർപ്പിച്ചു"
              },
              {
                "term": "കടുവ",
                "meaning": "Tiger",
                "malayalam": "കടുവ"
              },
              {
                "term": "മരച്ചുവട്",
                "meaning": "Base of a tree",
                "malayalam": "മരച്ചുവട്"
              },
              {
                "term": "കുട്ടുറുവൻകിളി",
                "meaning": "White-cheeked barbet (local bird)",
                "malayalam": "കുട്ടുറുവൻകിളി"
              }
            ],
            "activities": [
              "Write a fitting title in the blank space on page 34 ('തലക്കെട്ട് എഴുതുക').",
              "Discuss whether the drawings and story lines match closely ('വരയും വരിയും പൊരുത്തപ്പെടുത്താമോ?')."
            ],
            "coreConcepts": [
              "Compassion and rescue of needy birds",
              "Loyalty and alertness of pet dogs",
              "Giving appropriate titles to stories"
            ],
            "sampleQuestions": [
              {
                "question": "പിറ്റേന്ന് മരച്ചുവട്ടിൽ കാർത്തിയും ചൊക്കനും ആരെയാണ് കണ്ടത്?",
                "answer": "ഒരു കുട്ടുറുവൻകിളിയെ.",
                "hint": "പേജ് 35-ലെ വരികൾ വായിക്കൂ."
              },
              {
                "question": "ഈ കഥയ്ക്ക് ചേരുന്ന ഒരു നല്ല തലക്കെട്ട് നിർദ്ദേശിക്കുക.",
                "answer": "ഉദാഹരണം: 'ചൊക്കനും കാർത്തിയും', 'മിടുക്കൻ ചൊക്കൻ', അല്ലെങ്കിൽ 'ചൊക്കന്റെ കരുണ'.",
                "hint": "കഥയിലെ പ്രധാന കഥാപാത്രങ്ങളെക്കുറിച്ച് ഓർക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u5",
        "unitNumber": 5,
        "unitTitle": "മണ്ണിലും മരത്തിലും",
        "pageRange": "36-45",
        "theme": "Storms, bird and animal homes, nests, burrows, and adaptation",
        "overview": "Follows a little chick caught alone in a thunderstorm when its nest falls from a tree, exploring courage and resilience. Expands into an illustrated study of where different creatures build homes—both up in trees (nests, hollows, hives) and underground (burrows, tunnels, dens)—and showcases real photographs of master bird-builders.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u5-c1",
            "chapterNumber": 1,
            "title": "മണ്ണിലും മരത്തിലും",
            "pageRange": "36-41",
            "summary": "Mother bird flies away, leaving the baby chick alone in the nest. Lightning, thunder, heavy rain, and strong wind strike. A squirrel jumps onto the branch, shaking the nest loose so both nest and chick tumble down toward the pond. Later, the brave chick flaps its tiny wings and flies up joyfully into the sky. Several text boxes leave blanks for guided completion.",
            "learningOutcomes": [
              "Predict and complete story events from vivid visual cues.",
              "Describe weather phenomena (thunder, strong wind, heavy rain) in simple words.",
              "Appreciate courage, growth, and learning to overcome fear."
            ],
            "keyVocabulary": [
              {
                "term": "അമ്മക്കിളി",
                "meaning": "Mother bird",
                "malayalam": "അമ്മക്കിളി"
              },
              {
                "term": "കുഞ്ഞിക്കിളി",
                "meaning": "Baby bird / chick",
                "malayalam": "കുഞ്ഞിക്കിളി"
              },
              {
                "term": "കൂട്",
                "meaning": "Nest",
                "malayalam": "കൂട്"
              },
              {
                "term": "ഇടി",
                "meaning": "Thunder",
                "malayalam": "ഇടി"
              },
              {
                "term": "കാറ്റ്",
                "meaning": "Wind",
                "malayalam": "കാറ്റ്"
              },
              {
                "term": "പെരുമഴ",
                "meaning": "Heavy rain / downpour",
                "malayalam": "പെരുമഴ"
              },
              {
                "term": "ചില്ല",
                "meaning": "Branch",
                "malayalam": "ചില്ല"
              }
            ],
            "activities": [
              "Complete the fill-in-the-blank narrative boxes on pages 36, 37, and 41.",
              "Write what the happy flying chick might be saying in the blank speech bubble on page 40."
            ],
            "coreConcepts": [
              "Effects of wind and rain on tree habitats",
              "Story sequencing and creative dialogue writing"
            ],
            "sampleQuestions": [
              {
                "question": "കുഞ്ഞിക്കിളിയുടെ കൂട് താഴേക്ക് വീഴാൻ കാരണം എന്തായിരുന്നു?",
                "answer": "വലിയ കാറ്റും പെരുമഴയും വീശി; അണ്ണാൻ ചില്ലയിലേക്ക് എടുത്തുചാടിയപ്പോൾ ചില്ലയും കൂടും ഇളകി താഴേക്ക് വീണു.",
                "hint": "പേജ് 38-ഉം 39-ഉം വായിക്കൂ."
              },
              {
                "question": "താഴെ വീണ കുഞ്ഞിക്കിളി അവസാനം എങ്ങനെയാണ് രക്ഷപ്പെട്ടത്?",
                "answer": "കുഞ്ഞിച്ചിറകുകൾ വീശി മുകളിലേക്ക് പറന്നുയർന്നു.",
                "hint": "പേജ് 40-ഉം 41-ഉം നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u5-c2",
            "chapterNumber": 2,
            "title": "കൂടുകൾ",
            "pageRange": "42-43",
            "summary": "A rich cutaway illustration comparing homes high in a tree (woodpecker hollow, tailorbird leaf nest, bird nest, crow nest, beehive) with homes dug underground in the soil (earthworms, rabbit burrow, snake hole, rat burrow, fox den, ant tunnel), paired with two short rhyming couplets.",
            "learningOutcomes": [
              "Classify animal habitats into tree/above-ground homes and underground burrows.",
              "Name animals that dig holes in soil and birds that build homes in trees."
            ],
            "keyVocabulary": [
              {
                "term": "മരംകൊത്തി",
                "meaning": "Woodpecker",
                "malayalam": "മരംകൊത്തി"
              },
              {
                "term": "മാളം",
                "meaning": "Burrow / hole in the ground",
                "malayalam": "മാളം"
              },
              {
                "term": "മണ്ണ്",
                "meaning": "Soil / earth",
                "malayalam": "മണ്ണ്"
              },
              {
                "term": "എലി",
                "meaning": "Rat / mouse",
                "malayalam": "എലി"
              },
              {
                "term": "ഉറുമ്പ്",
                "meaning": "Ant",
                "malayalam": "ഉറുമ്പ്"
              }
            ],
            "activities": [
              "Spot and list all animals living in the tree and all living underground in the cutaway diagram.",
              "Recite the two rhyming couplets about woodpeckers and burrowing animals."
            ],
            "coreConcepts": [
              "Habitats: arboreal (trees) vs. subterranean (soil)",
              "Natural engineering of animal homes"
            ],
            "sampleQuestions": [
              {
                "question": "മണ്ണു തുരന്ന് മാളം പണിയുന്ന ജീവികൾ ഏവ?",
                "answer": "എലി, മുയൽ, ഉറുമ്പുകൾ (കൂടാതെ ചിത്രത്തിൽ പാമ്പ്, കുറുക്കൻ, മണ്ണിര എന്നിവയുമുണ്ട്).",
                "hint": "പേജ് 43-ലെ വരികളും പേജ് 42-43-ലെ മണ്ണിനടിയിലുള്ള ചിത്രവും നോക്കൂ."
              },
              {
                "question": "കൊത്തിക്കൊത്തി മരത്തിനുള്ളിൽ മുറി പണിയുന്ന പക്ഷി ഏത്?",
                "answer": "മരംകൊത്തി.",
                "hint": "പേജ് 42-ലെ വരികൾ വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u5-c3",
            "chapterNumber": 3,
            "title": "കൂട് ഉണ്ടാക്കാൻ എന്തൊക്കെ വേണം",
            "pageRange": "44-45",
            "summary": "Real-life photographs of amazing bird nests paired with informative poems: the Oriental magpie-robin (വണ്ണാത്തിക്കിളി) lining hollows with leaves, fibers, grass, and twigs; the tailorbird (തുന്നാരൻകിളി) stitching leaves with fiber threads; the sunbird (തേൻകിളി) using fibers, roots, and dry leaves; and the weaverbird (കുരുവി) weaving hanging nests from strips of paddy and coconut leaves.",
            "learningOutcomes": [
              "Identify natural materials birds gather to construct nests.",
              "Match specific birds (magpie-robin, tailorbird, sunbird, weaverbird) with their distinct nest styles.",
              "Appreciate the skill and perseverance of birds."
            ],
            "keyVocabulary": [
              {
                "term": "വണ്ണാത്തിക്കിളി",
                "meaning": "Oriental magpie-robin",
                "malayalam": "വണ്ണാത്തിക്കിളി"
              },
              {
                "term": "തുന്നാരൻകിളി",
                "meaning": "Tailorbird",
                "malayalam": "തുന്നാരൻകിളി"
              },
              {
                "term": "തേൻകിളി",
                "meaning": "Sunbird",
                "malayalam": "തേൻകിളി"
              },
              {
                "term": "നാര്",
                "meaning": "Plant fiber",
                "malayalam": "നാര്"
              },
              {
                "term": "കരിയില",
                "meaning": "Dry leaf",
                "malayalam": "കരിയില"
              },
              {
                "term": "മെടഞ്ഞല്ലോ",
                "meaning": "Wove skillfully",
                "malayalam": "മെടഞ്ഞല്ലോ"
              }
            ],
            "activities": [
              "Underline all nest-building materials mentioned in the poems on page 44 ('അടിവരയിടുക').",
              "Observe real abandoned bird nests or photographs in class and discuss how they are made."
            ],
            "coreConcepts": [
              "Diversity of bird nest architecture",
              "Natural building materials (leaves, fibers, roots, grass, twigs)"
            ],
            "sampleQuestions": [
              {
                "question": "ഇലകൾ തമ്മിൽ തുന്നിക്കൂട്ടി കൂടുണ്ടാക്കുന്ന പക്ഷി ഏത്?",
                "options": [
                  "തുന്നാരൻകിളി",
                  "വണ്ണാത്തിക്കിളി",
                  "മരംകൊത്തി"
                ],
                "answer": "തുന്നാരൻകിളി",
                "hint": "പേജ് 44-ലെ നടുവിലത്തെ ഫോട്ടോയും വരികളും നോക്കൂ."
              },
              {
                "question": "നെല്ലോലകളും തെങ്ങോലകളും ചീന്തിയെടുത്ത് മെടഞ്ഞു കൂടുണ്ടാക്കുന്നത് ആര്?",
                "answer": "ആറ്റക്കുരുവി / കുരുവി.",
                "hint": "പേജ് 45-ലെ തൂങ്ങുന്ന കൂടിന്റെ ഫോട്ടോയ്ക്കടിയിൽ വായിക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u6",
        "unitNumber": 6,
        "unitTitle": "പിന്നേം പിന്നേം ചെറുതായി പാലപ്പം",
        "pageRange": "46-53",
        "theme": "Food, tastes, cooking methods, traditional Kerala feast (Sadya), and healthy eating",
        "overview": "Celebrates food culture, sharing, and nutrition. Starts with a playful mystery of a shrinking appam shared with pets and birds, then explores tastes (sweet, sour, bitter), cooking methods (steamed, roasted/flat-cooked, fried, raw), nutritious bitter gourd, traditional Sadya dishes via a crossword puzzle, making dosa, and varieties of vada.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u6-c1",
            "chapterNumber": 1,
            "title": "പിന്നേം പിന്നേം ചെറുതായി പാലപ്പം & രുചിമേളം",
            "pageRange": "46-47",
            "summary": "A girl in a wheelchair happily feeds a soft white appam to her dog, while a cat, ant, crow, and rooster look on. A rhythmic rhyme playfully wonders how the fluffy milk-colored appam kept getting smaller—did the hen peck it, or did the cat eat it? Page 47 adds 'രുചിമേളം', inviting students to list sweet, sour, and bitter foods.",
            "learningOutcomes": [
              "Read and extend rhythmic rhymes about familiar food items.",
              "Classify everyday foods by basic tastes (sweet, sour, bitter).",
              "Notice inclusive depictions of sharing with animals and friends."
            ],
            "keyVocabulary": [
              {
                "term": "പാലപ്പം",
                "meaning": "Appam (soft fermented rice pancake)",
                "malayalam": "പാലപ്പം"
              },
              {
                "term": "പതുപതുത്ത",
                "meaning": "Soft and fluffy",
                "malayalam": "പതുപതുത്ത"
              },
              {
                "term": "മധുരം",
                "meaning": "Sweet",
                "malayalam": "മധുരം"
              },
              {
                "term": "പുളി",
                "meaning": "Sour",
                "malayalam": "പുളി"
              },
              {
                "term": "കയ്പ്പ്",
                "meaning": "Bitter",
                "malayalam": "കയ്പ്പ്"
              }
            ],
            "activities": [
              "Add new lines to the shrinking appam rhyme using clues from the illustrations (ant, crow, dog).",
              "Complete the 'രുചിമേളം' lists with examples of sweet, sour, and bitter foods."
            ],
            "coreConcepts": [
              "Basic taste classification (sweet, sour, bitter)",
              "Sharing food joyfully"
            ],
            "sampleQuestions": [
              {
                "question": "കയ്പ്പുള്ള ഒരു പച്ചക്കറിയുടെ പേരെഴുതുക.",
                "answer": "പാവയ്ക്ക.",
                "hint": "പേജ് 50-ലെ പച്ചക്കറി ഏതാണെന്ന് ഓർത്തുനോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u6-c2",
            "chapterNumber": 2,
            "title": "കാക്ക പ്രഥമൻ ഉണ്ടാക്കിയ കഥ",
            "pageRange": "48-49",
            "summary": "A guided creative writing spread showing a cat, rooster, ant, and a crow stirring a delicious pot of pradhaman/payasam over a woodfire. Dotted lines provide space for children to narrate and write the story of how the crow cooked pradhaman.",
            "learningOutcomes": [
              "Imagine and narrate a simple story from character illustrations.",
              "Practice writing short connected Malayalam sentences."
            ],
            "keyVocabulary": [
              {
                "term": "കാക്ക",
                "meaning": "Crow",
                "malayalam": "കാക്ക"
              },
              {
                "term": "പ്രഥമൻ",
                "meaning": "Traditional sweet payasam / dessert",
                "malayalam": "പ്രഥമൻ"
              },
              {
                "term": "അടുപ്പ്",
                "meaning": "Hearth / stove",
                "malayalam": "അടുപ്പ്"
              }
            ],
            "activities": [
              "Orally narrate the story of the crow cooking pradhaman using the cat, rooster, and ant as helpers.",
              "Write simple sentences of the story on the dotted lines across pages 48 and 49."
            ],
            "coreConcepts": [
              "Cooperative cooking and storytelling",
              "Early independent sentence writing"
            ],
            "sampleQuestions": [
              {
                "question": "ചിത്രത്തിൽ തീ കത്തിച്ച് പ്രഥമൻ ഇളക്കുന്നത് ആരാണ്?",
                "answer": "കാക്ക.",
                "hint": "പേജ് 49-ലെ കയ്യിൽ തവി പിടിച്ചിരിക്കുന്ന പക്ഷിയെ നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u6-c3",
            "chapterNumber": 3,
            "title": "പോഷകമാണീ പാവയ്ക്ക & ആഹാര വിശേഷങ്ങൾ",
            "pageRange": "50",
            "summary": "A humorous father-son poem highlighting that although bitter gourd (പാവയ്ക്ക) tastes bitter, it is very nutritious and worth eating. Below is a structured table 'ആഹാര വിശേഷങ്ങൾ' categorizing traditional foods by preparation method: steamed, roasted/pan-cooked, deep-fried, and uncooked/raw.",
            "learningOutcomes": [
              "Understand that bitter foods like bitter gourd are healthy and nutritious.",
              "Classify common Kerala dishes by cooking method (steamed, pan-roasted, fried, uncooked)."
            ],
            "keyVocabulary": [
              {
                "term": "പോഷകം",
                "meaning": "Nutritious / healthy",
                "malayalam": "പോഷകം"
              },
              {
                "term": "പാവയ്ക്ക",
                "meaning": "Bitter gourd",
                "malayalam": "പാവയ്ക്ക"
              },
              {
                "term": "ആവിയിൽ",
                "meaning": "In steam (steamed)",
                "malayalam": "ആവിയിൽ"
              },
              {
                "term": "ചുട്ടെടുക്കും",
                "meaning": "Roasted / pan-cooked",
                "malayalam": "ചുട്ടെടുക്കും"
              },
              {
                "term": "വറുത്തെടുക്കും",
                "meaning": "Deep-fried",
                "malayalam": "വറുത്തെടുക്കും"
              }
            ],
            "activities": [
              "Complete the blanks in the bitter gourd poem.",
              "Add at least one more food item to each row of the cooking-method table ('ആഹാര വിശേഷങ്ങൾ')."
            ],
            "coreConcepts": [
              "Nutritional value of vegetables",
              "Four food preparation methods (steaming, roasting, frying, raw/uncooked)"
            ],
            "sampleQuestions": [
              {
                "question": "ആവിയിൽ വേവിക്കുന്ന രണ്ട് ആഹാരങ്ങളുടെ പേരെഴുതുക.",
                "answer": "ഇലയട, പുട്ട് (കൊഴുക്കട്ട, കുമ്പിളപ്പം, നൂലപ്പം, ഇഡ്ഡലി എന്നിവയും).",
                "hint": "പേജ് 50-ലെ പട്ടികയുടെ ആദ്യത്തെ വരി നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u6-c4",
            "chapterNumber": 4,
            "title": "പദകേളി & സദ്യയിൽ എന്തൊക്കെ?",
            "pageRange": "51",
            "summary": "A circular crossword word-puzzle ('പദകേളി') inviting students to uncover items served in a traditional Kerala feast (സദ്യ) using letter clues (പഴം, പച്ചടി, പായസം, ഓലൻ, പ്രഥമൻ, ചോറ്). Below, a list names classic Sadya dishes alongside an illustration of two children enjoying a feast on banana leaves.",
            "learningOutcomes": [
              "Solve simple Malayalam syllable-based word puzzles.",
              "Identify traditional dishes served in a Kerala Sadya."
            ],
            "keyVocabulary": [
              {
                "term": "സദ്യ",
                "meaning": "Traditional Kerala feast",
                "malayalam": "സദ്യ"
              },
              {
                "term": "പദകേളി",
                "meaning": "Word game / crossword puzzle",
                "malayalam": "പദകേളി"
              },
              {
                "term": "പച്ചടി",
                "meaning": "Curd-based vegetable side dish",
                "malayalam": "പച്ചടി"
              },
              {
                "term": "ഓലൻ",
                "meaning": "Mild coconut-milk vegetable stew",
                "malayalam": "ഓലൻ"
              }
            ],
            "activities": [
              "Fill in the blank circles in the crossword puzzle following the horizontal and vertical arrows.",
              "Add more favorite Sadya dishes on the dotted lines under 'സദ്യയിൽ എന്തൊക്കെ?'."
            ],
            "coreConcepts": [
              "Kerala culinary heritage (Sadya)",
              "Malayalam syllable placement and word building"
            ],
            "sampleQuestions": [
              {
                "question": "സദ്യയിലെ ഇലയിൽ വിളമ്പുന്ന ഏതെങ്കിലും നാല് വിഭവങ്ങളുടെ പേരെഴുതുക.",
                "answer": "ചോറ്, സാമ്പാർ, അവിയൽ/ഓലൻ, പപ്പടം, പഴം, പായസം/പ്രഥമൻ.",
                "hint": "പേജ് 51-ന്റെ താഴെയുള്ള പട്ടികയിൽ നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u6-c5",
            "chapterNumber": 5,
            "title": "വായിക്കാം നടിക്കാം & വട വേണോ വട!",
            "pageRange": "52-53",
            "summary": "Page 52 shows a mother cat making dosa for her kitten, accompanied by a sequential action poem ('വായിക്കാം നടിക്കാം') listing every step from mixing batter, adding salt, heating the griddle, pouring batter, flipping, washing hands, to eating happily. Page 53 features a crow selling different types of vadas (ഉള്ളിവട, മസാലവട, പരിപ്പുവട) in fill-in-the-blank dialogue bubbles.",
            "learningOutcomes": [
              "Sequence step-by-step instructions and enact them through role play.",
              "Recognize the importance of washing hands before eating.",
              "Complete rhythmic dialogue bubbles naming familiar snacks."
            ],
            "keyVocabulary": [
              {
                "term": "ദോശമാവ്",
                "meaning": "Dosa batter",
                "malayalam": "ദോശമാവ്"
              },
              {
                "term": "ദോശക്കല്ല്",
                "meaning": "Flat griddle/tawa",
                "malayalam": "ദോശക്കല്ല്"
              },
              {
                "term": "കൈ കഴുകി",
                "meaning": "Washed hands",
                "malayalam": "കൈ കഴുകി"
              },
              {
                "term": "വട",
                "meaning": "Savory fried fritter/snack",
                "malayalam": "വട"
              }
            ],
            "activities": [
              "Act out every step of making dosa while reading aloud ('വായിക്കാം നടിക്കാം').",
              "Fill in the blanks on page 53 with another type of vada (e.g., ഉഴുന്നുവട)."
            ],
            "coreConcepts": [
              "Procedural sequencing in cooking",
              "Personal hygiene (washing hands before meals)"
            ],
            "sampleQuestions": [
              {
                "question": "ദോശ തിന്നുന്നതിന് മുമ്പ് എന്താണ് ചെയ്തത്?",
                "answer": "കൈ കഴുകി വന്നു.",
                "hint": "പേജ് 52-ലെ ഒമ്പതാമത്തെ വരി നോക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u7",
        "unitNumber": 7,
        "unitTitle": "പെയ്തട്ടങ്ങനെ പെയ്യട്ടെ",
        "pageRange": "54-63",
        "theme": "Rain, monsoon, water sources, water uses, soil conservation, and hands-on craft/science",
        "overview": "Explores the importance of rain and water for all living things. A humorous picture-story shows animals, a grandmother, paddy plants, a dried river, and children pleading with a procrastinating cloud until heavy rain finally pours down. Extends into a monsoon poem, a comprehensive water-sources landscape, making a paper turtle, and a hands-on soil runoff experiment.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u7-c1",
            "chapterNumber": 1,
            "title": "പെയ്തട്ടങ്ങനെ പെയ്യട്ടെ",
            "pageRange": "54-57",
            "summary": "In scorching heat, a cow, a frog, an old woman, a crane, paddy plants, and a dried river plead with a lazy cloud to bring rain, while the cloud casually replies 'ഓ, പിന്നെ പെയ്യാം' (Oh, I'll rain later). Finally, anxious children look up, and the cloud promises to bring heavy rain right away. On page 57, downpour arrives and everyone—children, grandmother, cow, frog under a taro leaf, paddy, and smiling pond—rejoices.",
            "learningOutcomes": [
              "Understand how rain sustains humans, animals, plants, and water bodies.",
              "Read expressive comic dialogues aloud with voice modulation.",
              "Recognize the consequences of drought and the joy of monsoon."
            ],
            "keyVocabulary": [
              {
                "term": "മേഘം",
                "meaning": "Cloud",
                "malayalam": "മേഘം"
              },
              {
                "term": "ചൂട്",
                "meaning": "Heat",
                "malayalam": "ചൂട്"
              },
              {
                "term": "ഒഴുക്ക്",
                "meaning": "Flow (of a river/stream)",
                "malayalam": "ഒഴുക്ക്"
              },
              {
                "term": "വറ്റി",
                "meaning": "Dried up",
                "malayalam": "വറ്റി"
              },
              {
                "term": "പെയ്തട്ടെ",
                "meaning": "Let it rain",
                "malayalam": "പെയ്തട്ടെ"
              }
            ],
            "activities": [
              "Perform the story as a short classroom skit with students playing the cow, frog, grandmother, crane, paddy, river, children, and cloud.",
              "Dance and clap to the joyful rain chant 'തക തക തൈ തക മഴ വന്നേ'."
            ],
            "coreConcepts": [
              "Dependence of life on rainfall and water",
              "Weather contrast: summer heat vs. monsoon rain"
            ],
            "sampleQuestions": [
              {
                "question": "ആരൊക്കെയാണ് മേഘത്തോട് മഴ പെയ്യാൻ ആവശ്യപ്പെട്ടത്?",
                "answer": "പശു, തവള, മുത്തശ്ശി, കൊക്ക്, നെൽക്കതിരുകൾ, പുഴ, കുട്ടികൾ.",
                "hint": "പേജ് 54 മുതൽ 56 വരെയുള്ള ചിത്രങ്ങൾ നോക്കൂ."
              },
              {
                "question": "ആദ്യമൊക്കെ മേഘം എന്ത് മറുപടിയാണ് പറഞ്ഞത്?",
                "answer": "'ഓ, പിന്നെ പെയ്യാം'.",
                "hint": "പേജ് 54-56-ലെ മേഘത്തിന്റെ വാക്കുകൾ നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u7-c2",
            "chapterNumber": 2,
            "title": "മഴക്കാലം",
            "pageRange": "58-59",
            "summary": "A lyrical poem depicting raindrops tumbling down like drumbeats, soaking hills, forests, leaves, trees, birds, and even the rhythm of the birds' songs. Page 59 invites children to write extra lines describing what else gets wet in the rain.",
            "learningOutcomes": [
              "Appreciate imagery and rhythm in Malayalam monsoon poetry.",
              "Compose simple lines extending the poem using visual details from the countryside."
            ],
            "keyVocabulary": [
              {
                "term": "മഴക്കാലം",
                "meaning": "Rainy season / monsoon",
                "malayalam": "മഴക്കാലം"
              },
              {
                "term": "മഴത്തുള്ളി",
                "meaning": "Raindrop",
                "malayalam": "മഴത്തുള്ളി"
              },
              {
                "term": "നനയുന്നു",
                "meaning": "Gets wet / soaked",
                "malayalam": "നനയുന്നു"
              },
              {
                "term": "താളം",
                "meaning": "Rhythm",
                "malayalam": "താളം"
              }
            ],
            "activities": [
              "Complete the dotted lines on page 59 listing things getting wet in the illustration (കുട, വീട്, പുൽത്തകിടി, മീനുകൾ, തവള).",
              "Draw a rainy-day picture with an umbrella and puddles."
            ],
            "coreConcepts": [
              "Monsoon season characteristics",
              "Sensory imagery in poetry"
            ],
            "sampleQuestions": [
              {
                "question": "കവിതയിൽ മഴയിൽ എന്തെല്ലാം നനയുന്നുവെന്നാണ് പറയുന്നത്?",
                "answer": "മലയും കാടും, ഇലയും മരവും, കിളിയും കിളിയുടെ പാട്ടും പാട്ടിൻ താളവും.",
                "hint": "പേജ് 58-ഉം 59-ഉം വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u7-c3",
            "chapterNumber": 3,
            "title": "കണ്ടെത്താം എഴുതാം",
            "pageRange": "60-61",
            "summary": "A rich panoramic illustration showing water flowing from a waterfall down a river to the sea, passing through a water park, pond, fishing spots, coracle boating, tanker truck filling drums, washing clothes, swimming, bathing cattle, elephant drinking, farm irrigation, well, and a ship at sea. Page 61 asks students to answer 'ജലം എവിടെല്ലാം?' (Where is water found?) and 'ജലം എന്തിനെല്ലാം?' (What is water used for?).",
            "learningOutcomes": [
              "Identify major natural and man-made sources of water.",
              "List diverse everyday uses of water for humans, animals, agriculture, and transport."
            ],
            "keyVocabulary": [
              {
                "term": "ജലം",
                "meaning": "Water",
                "malayalam": "ജലം"
              },
              {
                "term": "കിണർ",
                "meaning": "Well",
                "malayalam": "കിണർ"
              },
              {
                "term": "കടൽ",
                "meaning": "Sea",
                "malayalam": "കടൽ"
              },
              {
                "term": "വെള്ളച്ചാട്ടം",
                "meaning": "Waterfall",
                "malayalam": "വെള്ളച്ചാട്ടം"
              },
              {
                "term": "കപ്പൽ",
                "meaning": "Ship",
                "malayalam": "കപ്പൽ"
              }
            ],
            "activities": [
              "Observe pages 60-61 and fill the cloud box listing water sources ('ജലം എവിടെല്ലാം?').",
              "Fill the lower box listing all uses of water depicted ('ജലം എന്തിനെല്ലാം?').",
              "Discuss ways to keep rivers and ponds clean and prevent water wastage."
            ],
            "coreConcepts": [
              "Sources of water (waterfall, river, pond, well, sea)",
              "Uses of water (drinking, washing, bathing, farming, fishing, transport, fire-fighting, recreation)"
            ],
            "sampleQuestions": [
              {
                "question": "ചിത്രത്തിൽ വെള്ളം ഏതെല്ലാം കാര്യങ്ങൾക്കാണ് ഉപയോഗിക്കുന്നത്?",
                "answer": "കുളിക്കാൻ, അലക്കാൻ, കൃഷി നനയ്ക്കാൻ, മീൻ പിടിക്കാൻ, തോണി/കപ്പൽ ഓടിക്കാൻ, തീ കെടുത്താൻ, കുടിക്കാൻ.",
                "hint": "പേജ് 60-ഉം 61-ഉം താഴെ മുതൽ മുകളിലേക്കു നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u7-c4",
            "chapterNumber": 4,
            "title": "ആമയെ നിർമ്മിക്കാം",
            "pageRange": "62",
            "summary": "Step-by-step paper craft activity teaching students to make a three-dimensional turtle by drawing and cutting a circle with shell segments, coloring it, cutting a slit to the center, and overlapping/gluing the edges to form a domed shell. Illustration shows inclusive teamwork with children working together, including a child in a wheelchair.",
            "learningOutcomes": [
              "Follow simple visual and written craft instructions sequentially.",
              "Transform a flat 2D paper circle into a 3D cone-shaped turtle shell.",
              "Practice cooperative classroom craft work."
            ],
            "keyVocabulary": [
              {
                "term": "ആമ",
                "meaning": "Turtle / tortoise",
                "malayalam": "ആമ"
              },
              {
                "term": "വട്ടം",
                "meaning": "Circle",
                "malayalam": "വട്ടം"
              },
              {
                "term": "മുറിക്കുക",
                "meaning": "Cut",
                "malayalam": "മുറിക്കുക"
              },
              {
                "term": "ഒട്ടിക്കുക",
                "meaning": "Glue / stick",
                "malayalam": "ഒട്ടിക്കുക"
              }
            ],
            "activities": [
              "Draw the turtle template on paper, color the shell, cut along the radius slit, overlap, and glue to make a paper turtle."
            ],
            "coreConcepts": [
              "Basic geometry in craft (2D circle to 3D cone)",
              "Inclusive group work"
            ],
            "sampleQuestions": [
              {
                "question": "കടലാസ് ആമയുടെ തോട് ഉണ്ടാക്കാൻ വട്ടത്തിന്റെ ഒരു വശത്തുനിന്ന് എവിടേക്കാണ് മുറിക്കേണ്ടത്?",
                "answer": "വട്ടത്തിന്റെ നടുവിലേക്ക്.",
                "hint": "പേജ് 62-ലെ നിർദ്ദേശം വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u7-c5",
            "chapterNumber": 5,
            "title": "മഴ പെയ്യിക്കാം (പരീക്ഷണം)",
            "pageRange": "63",
            "summary": "A simple hands-on environmental science experiment where children pour 'rain' from a perforated bottle onto two mounds—one bare soil and one covered in grass/plants—to observe how plants hold soil and slow water runoff. Students record what they did and saw inside the box 'ചെയ്തതും കണ്ടതും'.",
            "learningOutcomes": [
              "Conduct a simple comparative observation experiment using everyday items.",
              "Understand gently how grass and plants protect soil from washing away during rain.",
              "Record observations simply in writing or drawing."
            ],
            "keyVocabulary": [
              {
                "term": "പരീക്ഷണം",
                "meaning": "Experiment",
                "malayalam": "പരീക്ഷണം"
              },
              {
                "term": "ചെയ്തതും കണ്ടതും",
                "meaning": "What we did and what we saw",
                "malayalam": "ചെയ്തതും കണ്ടതും"
              }
            ],
            "activities": [
              "Make a perforated watering bottle/can, pour water gently over bare soil and grassy mound, and compare which mound loses more soil.",
              "Write or draw observations in the 'ചെയ്തതും കണ്ടതും' box."
            ],
            "coreConcepts": [
              "Soil erosion and protection by vegetation",
              "Basic scientific method (doing and observing)"
            ],
            "sampleQuestions": [
              {
                "question": "മഴ പെയ്യുമ്പോൾ മണ്ണൊലിപ്പ് കുറയുന്നത് പുല്ലുള്ള മൺകൂനയിലോ അതോ പുല്ലില്ലാത്ത മൺകൂനയിലോ?",
                "answer": "പുല്ലുള്ള മൺകൂനയിൽ (വേരുകൾ മണ്ണിനെ പിടിച്ചുനിർത്തുന്നു).",
                "hint": "പരീക്ഷണം ചെയ്തുനോക്കി രണ്ടിന്റെയും മാറ്റം നിരീക്ഷിക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u8",
        "unitNumber": 8,
        "unitTitle": "ആഹാ! എന്ത് സ്വാദ്!",
        "pageRange": "64-71",
        "theme": "Fruits, sharing vs. greed, good character, five senses, ripening, and classification",
        "overview": "A humorous animal fable about a greedy elephant and a hungry myna that teaches the value of sharing and kindness ('സ്വഭാവത്തിനും സുഗന്ധം വേണം'). Followed by picture-based writing, observing how banana bunches ripen, identifying ripe fruits using the five senses, and sorting/classifying fruits. (Note: Printed Table of Contents lists page 66, whereas the unit begins on page 64.)",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u8-c1",
            "chapterNumber": 1,
            "title": "ആഹാ! എന്ത് സ്വാദ്!",
            "pageRange": "64-68",
            "summary": "A hungry elephant and myna set off together looking for fruit. When they find a fragrant ripe jackfruit, the elephant eats it all without sharing, promising the myna some 'later'. Next, the elephant shakes a banana bunch straight into its mouth—and accidentally swallows the myna too! When the myna pecks inside the elephant's tummy, the elephant cries in pain and runs to a giraffe. After burping the myna out safely, the elephant thanks the giraffe and sees all the other animals waiting for sweet fruits too.",
            "learningOutcomes": [
              "Read a complete humorous story with dialogues and moral insight.",
              "Understand why selfishness causes trouble and why sharing brings happiness.",
              "Complete short conversational blanks expressing gratitude and empathy."
            ],
            "keyVocabulary": [
              {
                "term": "ആന",
                "meaning": "Elephant",
                "malayalam": "ആന"
              },
              {
                "term": "മൈന",
                "meaning": "Myna bird",
                "malayalam": "മൈന"
              },
              {
                "term": "ഗന്ധം",
                "meaning": "Fragrance / smell",
                "malayalam": "ഗന്ധം"
              },
              {
                "term": "ചക്കപ്പഴം",
                "meaning": "Ripe jackfruit",
                "malayalam": "ചക്കപ്പഴം"
              },
              {
                "term": "സ്വാദ്",
                "meaning": "Taste / flavor",
                "malayalam": "സ്വാദ്"
              },
              {
                "term": "വേദന",
                "meaning": "Pain",
                "malayalam": "വേദന"
              },
              {
                "term": "ഏമ്പക്കം",
                "meaning": "Burp",
                "malayalam": "ഏമ്പക്കം"
              }
            ],
            "activities": [
              "Predict where the myna went on page 67 before turning to page 68.",
              "Complete the dialogue lines of the giraffe and elephant on page 68.",
              "Role-play the story in groups emphasizing expressive voice modulation."
            ],
            "coreConcepts": [
              "Moral value of sharing vs. greed",
              "Story comprehension and predicting outcomes"
            ],
            "sampleQuestions": [
              {
                "question": "ആന ചക്കപ്പഴം കഴിച്ചപ്പോൾ മൈനയ്ക്ക് കൊടുത്തോ?",
                "options": [
                  "ഇല്ല, പിന്നെ തരാമെന്ന് പറഞ്ഞു",
                  "പകുതി കൊടുത്തു",
                  "മഴവില്ല് കാണിച്ചു"
                ],
                "answer": "ഇല്ല, പിന്നെ തരാമെന്ന് പറഞ്ഞു",
                "hint": "പേജ് 66-ലെ ആനയുടെ സംഭാഷണം നോക്കൂ."
              },
              {
                "question": "ആനയുടെ വയറ്റിൽ കയറിപ്പോയ മൈന എങ്ങനെയാണ് പുറത്തുവന്നത്?",
                "answer": "മൈന വയറ്റിൽ കൊത്തിയപ്പോൾ ആന ഓടി; ജിറാഫിനെ കണ്ടപ്പോൾ ഏമ്പക്കം വിട്ട് മൈന പുറത്തായി.",
                "hint": "പേജ് 68-ലെ വരികൾ വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u8-c2",
            "chapterNumber": 2,
            "title": "ചിത്രം നോക്കി എഴുതൂ",
            "pageRange": "69",
            "summary": "A lively picture prompt showing a smiling monkey posing with a smartphone while rabbit, fox, elephant, giraffe, myna, tiger, and another bird gather in the forest. Beneath writing lines, an ant reveals the secret the giraffe whispered in the elephant's ear: good character needs fragrance too ('സ്വഭാവത്തിനും സുഗന്ധം വേണം').",
            "learningOutcomes": [
              "Observe details in a humorous scene and write descriptive sentences.",
              "Reflect on the proverb linking sweet fruits to good character."
            ],
            "keyVocabulary": [
              {
                "term": "രഹസ്യം",
                "meaning": "Secret",
                "malayalam": "രഹസ്യം"
              },
              {
                "term": "സ്വഭാവം",
                "meaning": "Character / behavior",
                "malayalam": "സ്വഭാവം"
              },
              {
                "term": "സുഗന്ധം",
                "meaning": "Good fragrance",
                "malayalam": "സുഗന്ധം"
              }
            ],
            "activities": [
              "Write 3-4 sentences describing the forest gathering and monkey taking a photo on page 69.",
              "Discuss what 'സ്വഭാവത്തിനും സുഗന്ധം വേണം' means in daily life."
            ],
            "coreConcepts": [
              "Picture-based descriptive writing",
              "Moral reflection on kindness and good manners"
            ],
            "sampleQuestions": [
              {
                "question": "ജിറാഫ് ആനയുടെ കാതിൽ പറഞ്ഞ രഹസ്യം എന്തായിരുന്നു?",
                "answer": "'ആനച്ചാരേ, സ്വഭാവത്തിനും സുഗന്ധം വേണം.'",
                "hint": "പേജ് 69-ന്റെ താഴെ ഉറുമ്പ് പറയുന്നത് വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u8-c3",
            "chapterNumber": 3,
            "title": "വാഴക്കുലയുടെ നിറം മാറ്റം & ഏതുപഴം?",
            "pageRange": "70",
            "summary": "Children observe hanging banana bunches gradually changing color as they ripen. Below, the poem 'ഏതുപഴം?' explores how we recognize ripe fruits using our senses: seeing, smelling, touching, tasting, and feeling full after eating.",
            "learningOutcomes": [
              "Observe gradual color changes in ripening bananas.",
              "Identify how our senses (sight, smell, touch, taste) help us recognize ripe fruits."
            ],
            "keyVocabulary": [
              {
                "term": "വാഴക്കുല",
                "meaning": "Banana bunch",
                "malayalam": "വാഴക്കുല"
              },
              {
                "term": "പഴുത്തു",
                "meaning": "Ripened",
                "malayalam": "പഴുത്തു"
              },
              {
                "term": "കണ്ടറിഞ്ഞു",
                "meaning": "Knew by seeing",
                "malayalam": "കണ്ടറിഞ്ഞു"
              },
              {
                "term": "മണത്തറിഞ്ഞു",
                "meaning": "Knew by smelling",
                "malayalam": "മണത്തറിഞ്ഞു"
              },
              {
                "term": "തൊട്ടറിഞ്ഞു",
                "meaning": "Knew by touching",
                "malayalam": "തൊട്ടറിഞ്ഞു"
              },
              {
                "term": "രുചിച്ചറിഞ്ഞു",
                "meaning": "Knew by tasting",
                "malayalam": "രുചിച്ചറിഞ്ഞു"
              }
            ],
            "activities": [
              "Color the banana bunches on page 70 to show progression from unripe green to ripe yellow.",
              "Conduct a blindfolded 'smell and taste' fruit identification game in class."
            ],
            "coreConcepts": [
              "Ripening process (color, softness, aroma, sweetness)",
              "Using human senses for observation"
            ],
            "sampleQuestions": [
              {
                "question": "ഒരു പഴം പഴുത്തതാണെന്ന് നമ്മൾ ഏതൊക്കെ രീതികളിലൂടെയാണ് അറിയുന്നത്?",
                "answer": "കണ്ട് (നിറം നോക്കി), മണത്ത്, തൊട്ട് (മൃദുത്വം നോക്കി), രുചിച്ച്.",
                "hint": "പേജ് 70-ലെ 'ഏതുപഴം?' എന്ന കവിത വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u8-c4",
            "chapterNumber": 4,
            "title": "പഴങ്ങൾ തരംതിരിക്കാം",
            "pageRange": "71",
            "summary": "A blank four-box classification worksheet allowing students to sort familiar fruits into four categories of their choice (for example: by color, taste, size, or number of seeds).",
            "learningOutcomes": [
              "Sort and classify familiar fruits based on shared attributes.",
              "Write fruit names neatly under chosen headings."
            ],
            "keyVocabulary": [
              {
                "term": "പഴം",
                "meaning": "Fruit",
                "malayalam": "പഴം"
              },
              {
                "term": "തരംതിരിക്കുക",
                "meaning": "Classify / sort",
                "malayalam": "തരംതിരിക്കുക"
              }
            ],
            "activities": [
              "Choose four headings (e.g., ഒറ്റക്കുരുവുള്ളവ, കൂടുതൽ കുരുവുള്ളവ, മധുരമുള്ളവ, പുളിയുള്ളവ or color groups) and fill in matching fruit names."
            ],
            "coreConcepts": [
              "Data organization and classification",
              "Attributes of common fruits"
            ],
            "sampleQuestions": [
              {
                "question": "ഒരു കുരു മാത്രമുള്ള രണ്ട് പഴങ്ങളുടെ പേരെഴുതുക.",
                "answer": "മാങ്ങ, ഞാവൽപ്പഴം (ചെറി/റമ്പൂട്ടാൻ).",
                "hint": "നിങ്ങൾ കഴിച്ച പഴങ്ങളുടെ കുരു ഓർത്തുനോക്കൂ."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-padavali-u9",
        "unitNumber": 9,
        "unitTitle": "വായിക്കാം രസിക്കാം & അക്ഷരമാല (അനുബന്ധം)",
        "pageRange": "72-77",
        "theme": "Reading for pleasure (poems by renowned Malayalam poets), unity, butterfly gardens, and complete Malayalam alphabet",
        "overview": "Supplementary reading section featuring joyful poems and stories celebrating friendship, pets, welcoming migratory birds, and butterfly gardens, followed by the full Malayalam alphabet chart ('അക്ഷരമാല') on a map of Kerala.",
        "chapters": [
          {
            "id": "scert-c1-mal-padavali-u9-c1",
            "chapterNumber": 1,
            "title": "കൂട്ടുകാരേ",
            "pageRange": "72",
            "summary": "A rhythmic poem by O.N.V. Kurup describing how rain fills the river, inviting friends to row a new little boat together while sharing stories and games.",
            "learningOutcomes": [
              "Enjoy singing classic Malayalam children's poetry by O.N.V. Kurup.",
              "Appreciate themes of friendship, imagination, and companionship."
            ],
            "keyVocabulary": [
              {
                "term": "തോണി",
                "meaning": "Boat",
                "malayalam": "തോണി"
              },
              {
                "term": "തുഴഞ്ഞു",
                "meaning": "Rowed",
                "malayalam": "തുഴഞ്ഞു"
              },
              {
                "term": "തുണ",
                "meaning": "Companion / support",
                "malayalam": "തുണ"
              }
            ],
            "activities": [
              "Sing the poem aloud with gentle rowing actions.",
              "Make paper boats and float them safely in a tub of water."
            ],
            "coreConcepts": [
              "Friendship and joyful travel in imagination"
            ],
            "sampleQuestions": [
              {
                "question": "'കൂട്ടുകാരേ' എന്ന കവിത എഴുതിയ കവി ആര്?",
                "answer": "ഒ.എൻ.വി (ഒ.എൻ.വി. കുറുപ്പ്).",
                "hint": "പേജ് 72-ൽ കവിതയ്ക്ക് താഴെ നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u9-c2",
            "chapterNumber": 2,
            "title": "പൂച്ച",
            "pageRange": "73",
            "summary": "An affectionate poem by Sugathakumari describing a dignified black cat ('കുറിഞ്ഞിപ്പൂച്ച') with kohl-black fur, yellow eyes, a petal-soft tongue, a fluffy tail like a flower bunch, purring softly and dozing in the sunshine.",
            "learningOutcomes": [
              "Enjoy descriptive similes in children's poetry by Sugathakumari.",
              "Observe and describe a pet animal's appearance and habits."
            ],
            "keyVocabulary": [
              {
                "term": "അന്തസ്സുള്ള",
                "meaning": "Dignified",
                "malayalam": "അന്തസ്സുള്ള"
              },
              {
                "term": "കൺമഷി",
                "meaning": "Kohl / eyeliner",
                "malayalam": "കൺമഷി"
              },
              {
                "term": "പൂവിതൾ",
                "meaning": "Flower petal",
                "malayalam": "പൂവിതൾ"
              },
              {
                "term": "മയങ്ങും",
                "meaning": "Dozes off / sleeps lightly",
                "malayalam": "മയങ്ങും"
              }
            ],
            "activities": [
              "Read the poem aloud and mimic how a cat purrs and stretches in the sun.",
              "Identify what the poet compares the cat's color, tongue, and tail to."
            ],
            "coreConcepts": [
              "Poetic comparisons (similes)",
              "Love for domestic pets"
            ],
            "sampleQuestions": [
              {
                "question": "കവിതയിലെ പൂച്ചയുടെ കണ്ണുകളുടെ നിറം എന്താണ്?",
                "options": [
                  "മഞ്ഞ",
                  "നീല",
                  "പച്ച"
                ],
                "answer": "മഞ്ഞ",
                "hint": "പേജ് 73-ലെ നാലാമത്തെ വരി നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u9-c3",
            "chapterNumber": 3,
            "title": "ഒന്നാണ്",
            "pageRange": "74-75",
            "summary": "A thoughtful poem about tired, hungry migratory birds arriving as guests. Trees warmly offer them sweet fruits and cool breezes. Though some local birds try to chase them away, another group welcomes them with love, teaching that whatever land or border we come from, we are all one.",
            "learningOutcomes": [
              "Develop empathy, hospitality, and respect for newcomers and diversity.",
              "Read longer rhyming narratives independently or with guidance."
            ],
            "keyVocabulary": [
              {
                "term": "ദേശാടകർ",
                "meaning": "Migratory birds / travelers",
                "malayalam": "ദേശാടകർ"
              },
              {
                "term": "വിരുന്ന്",
                "meaning": "Visit / hospitality",
                "malayalam": "വിരുന്ന്"
              },
              {
                "term": "അതിരുകൾ",
                "meaning": "Borders / boundaries",
                "malayalam": "അതിരുകൾ"
              },
              {
                "term": "സ്നേഹം",
                "meaning": "Love / affection",
                "malayalam": "സ്നേഹം"
              }
            ],
            "activities": [
              "Discuss why birds migrate and how we should treat guests and newcomers kindly."
            ],
            "coreConcepts": [
              "Universal brotherhood, kindness, and unity beyond borders"
            ],
            "sampleQuestions": [
              {
                "question": "പറവകൾ വിരുന്നു വന്നപ്പോൾ മരങ്ങൾ എന്താണ് നൽകിയത്?",
                "answer": "മധുരിക്കുന്ന പഴങ്ങളും തണുത്ത കാറ്റും.",
                "hint": "പേജ് 74-ലെ അവസാന നാല് വരികൾ വായിക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u9-c4",
            "chapterNumber": 4,
            "title": "പൂമ്പാറ്റത്തോട്ടം",
            "pageRange": "76",
            "summary": "After the soil gets wet, Ammu sows seeds and grows plants filled with yellow flowers. Delighted butterflies stay to play with her. When the plants give her rattling seed pods ('കിലുകിലു കിക്കിലു'), the butterflies flutter and dance, turning the yard into a magical butterfly garden.",
            "learningOutcomes": [
              "Read a charming short story aloud with fluency and expression.",
              "Appreciate planting seeds and creating habitats that attract butterflies."
            ],
            "keyVocabulary": [
              {
                "term": "വിത്ത്",
                "meaning": "Seed",
                "malayalam": "വിത്ത്"
              },
              {
                "term": "മഞ്ഞപ്പൂക്കൾ",
                "meaning": "Yellow flowers",
                "malayalam": "മഞ്ഞപ്പൂക്കൾ"
              },
              {
                "term": "നൃത്തമാടി",
                "meaning": "Danced",
                "malayalam": "നൃത്തമാടി"
              },
              {
                "term": "പൂമ്പാറ്റത്തോട്ടം",
                "meaning": "Butterfly garden",
                "malayalam": "പൂമ്പാറ്റത്തോട്ടം"
              }
            ],
            "activities": [
              "Plant a flowering seed (like marigold or balsam) at school or home to start a mini butterfly garden."
            ],
            "coreConcepts": [
              "Growth from seed to flower",
              "Mutual joy between plants, butterflies, and children"
            ],
            "sampleQuestions": [
              {
                "question": "അമ്മു വിത്തിട്ടപ്പോൾ ചെടികളിൽ ഏതു നിറത്തിലുള്ള പൂക്കളാണ് വിരിഞ്ഞത്?",
                "answer": "മഞ്ഞപ്പൂക്കൾ.",
                "hint": "പേജ് 76-ലെ അഞ്ചാമത്തെ വരി നോക്കൂ."
              }
            ]
          },
          {
            "id": "scert-c1-mal-padavali-u9-c5",
            "chapterNumber": 5,
            "title": "അക്ഷരമാല",
            "pageRange": "77",
            "summary": "A visual reference chart displaying the complete Malayalam alphabet overlaid on a colorful map of Kerala: 15 vowels/markers (സ്വരങ്ങൾ: അ to ഔ, plus അം അനുസ്വാരം and അഃ വിസർഗം) and 36 consonants (വ്യഞ്ജനങ്ങൾ: ക–റ).",
            "learningOutcomes": [
              "Identify and pronounce Malayalam vowels (സ്വരങ്ങൾ) and consonants (വ്യഞ്ജനങ്ങൾ).",
              "Use the alphabet chart as a reference for reading and writing activities."
            ],
            "keyVocabulary": [
              {
                "term": "അക്ഷരമാല",
                "meaning": "Alphabet chart",
                "malayalam": "അക്ഷരമാല"
              },
              {
                "term": "സ്വരങ്ങൾ",
                "meaning": "Vowels",
                "malayalam": "സ്വരങ്ങൾ"
              },
              {
                "term": "വ്യഞ്ജനങ്ങൾ",
                "meaning": "Consonants",
                "malayalam": "വ്യഞ്ജനങ്ങൾ"
              },
              {
                "term": "അനുസ്വാരം",
                "meaning": "Anusvara (അം)",
                "malayalam": "അനുസ്വാരം"
              },
              {
                "term": "വിസർഗം",
                "meaning": "Visarga (അഃ)",
                "malayalam": "വിസർഗം"
              }
            ],
            "activities": [
              "Practice pointing, reciting, and locating newly learned letters from each unit on the chart."
            ],
            "coreConcepts": [
              "Complete Malayalam script structure (vowels and consonants)"
            ],
            "sampleQuestions": [
              {
                "question": "'അം' എന്നതിന്റെ പേരെന്ത്?",
                "answer": "അനുസ്വാരം.",
                "hint": "പേജ് 77-ലെ സ്വരങ്ങൾ പട്ടികയുടെ അവസാനത്തെ വരി നോക്കൂ."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-mal-part2",
    "bookTitle": "കേരളപാഠാവലി ഭാഗം - 2 (Standard I)",
    "subject": "Malayalam",
    "subjectId": "malayalam",
    "medium": "Malayalam",
    "grade": 1,
    "edition": "2024",
    "totalPages": 88,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/PARTII/STD1/01_MALAYALAM-1%20Part-2-1.pdf",
    "linkedChapterId": "c1-mal-akshara",
    "linkedLessonId": "lesson-c1-mal-vowels-001",
    "units": [
      {
        "id": "scert-c1-mal-part2-u1",
        "unitNumber": 9,
        "unitTitle": "വീട് കെട്ടണം ടിയാ ടിയാ",
        "pageRange": "102-111",
        "theme": "Homes, construction, teamwork, and family relationships",
        "overview": "This unit explores home building, kitchen activities, family members, and the joyful celebration of birthdays and household tasks.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u1-c1",
            "chapterNumber": 9,
            "title": "വീട് കെട്ടണം ടിയാ ടിയാ",
            "pageRange": "102-102",
            "summary": "A rhythmic rhyming folk song about constructing a house step by step.",
            "learningOutcomes": [
              "Recite rhyming poems with correct rhythm and expression.",
              "Understand the sequence of building a house."
            ],
            "keyVocabulary": [
              {
                "term": "House",
                "meaning": "Building to live in",
                "malayalam": "വീട്"
              },
              {
                "term": "Grass",
                "meaning": "Plant used for roofing",
                "malayalam": "പുല്ല്"
              }
            ],
            "activities": [
              "Order the shuffled sentences of the poem correctly.",
              "Recite the poem in groups."
            ],
            "coreConcepts": [
              "Construction steps",
              "Rhyme and rhythm"
            ],
            "sampleQuestions": [
              {
                "question": "വീട് നിർമ്മാണവുമായി ബന്ധപ്പെട്ട വരികൾ ക്രമീകരിക്കുക.",
                "answer": "വീട് കെട്ടണം, പുല്ല് വെട്ടണം, തൂണ് നാട്ടണം.",
                "hint": "Read page 102 lines."
              }
            ]
          },
          {
            "id": "scert-c1-mal-part2-u1-c2",
            "chapterNumber": 10,
            "title": "കേക് കൊണ്ടൊരു വീട്",
            "pageRange": "103-111",
            "summary": "A fantasy story where a birthday house made of cake invites birds and animals to celebrate.",
            "learningOutcomes": [
              "Read and comprehend narrative stories.",
              "Express thoughts regarding events and feelings."
            ],
            "keyVocabulary": [
              {
                "term": "Birthday",
                "meaning": "Anniversary of birth",
                "malayalam": "പിറന്നാൾ"
              },
              {
                "term": "Cake",
                "meaning": "Sweet baked food",
                "malayalam": "കേക്"
              }
            ],
            "activities": [
              "Identify rooms and utensils in the cake-house.",
              "Write favorite lines from the story."
            ],
            "coreConcepts": [
              "Sharing and celebration",
              "Animal characters in stories"
            ],
            "sampleQuestions": [
              {
                "question": "ആദ്യമെത്തിയ അതിഥി ആര്?",
                "answer": "ഉറുമ്പുകൾ",
                "hint": "Check page 104."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u2",
        "unitNumber": 10,
        "unitTitle": "പച്ചക്കറിത്തോണി",
        "pageRange": "112-121",
        "theme": "Vegetables, farming, travel, and robotics",
        "overview": "Encourages students to learn about vegetables, farming, transportation, and modern technology like drones and robots.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u2-c1",
            "chapterNumber": 10,
            "title": "പച്ചക്കറിത്തോണി",
            "pageRange": "112-121",
            "summary": "Pumpkins and gourds go out for a journey, tumble down into a river, and start a vegetable boat adventure.",
            "learningOutcomes": [
              "Identify different vegetables and their parts (leaves, fruits, roots).",
              "Understand basic agricultural steps."
            ],
            "keyVocabulary": [
              {
                "term": "Pumpkin",
                "meaning": "Large round orange vegetable",
                "malayalam": "മത്തങ്ങ"
              },
              {
                "term": "Boat",
                "meaning": "Water vehicle",
                "malayalam": "തോണി"
              }
            ],
            "activities": [
              "Classify vegetables into leaves, fruits, and other parts.",
              "Write a diary entry about farming based on Nanditha's diary."
            ],
            "coreConcepts": [
              "Vegetable classification",
              "Farming process"
            ],
            "sampleQuestions": [
              {
                "question": "മത്തങ്ങയും കുമ്പളങ്ങയും എവിടേക്കാണ് വീണത്?",
                "answer": "പുഴയിൽ",
                "hint": "Refer to page 113."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u3",
        "unitNumber": 11,
        "unitTitle": "പോം പോം വണ്ടി",
        "pageRange": "122-131",
        "theme": "Vehicles, transport, and travel experiences",
        "overview": "Introduces land, water, and air vehicles through engaging poems and activities.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u3-c1",
            "chapterNumber": 11,
            "title": "പോം പോം വണ്ടി",
            "pageRange": "122-131",
            "summary": "Animals in the forest push and repair an old car, turning it into a speedy ride.",
            "learningOutcomes": [
              "Classify modes of transport (land, water, air).",
              "Describe favorite vehicles."
            ],
            "keyVocabulary": [
              {
                "term": "Vehicle",
                "meaning": "Machine used for transport",
                "malayalam": "വാഹനം"
              },
              {
                "term": "Tyre",
                "meaning": "Rubber ring on wheels",
                "malayalam": "ടയർ"
              }
            ],
            "activities": [
              "Sort vehicles into land, water, and air categories.",
              "Draw a favorite vehicle and write about it."
            ],
            "coreConcepts": [
              "Modes of transport",
              "Teamwork in problem-solving"
            ],
            "sampleQuestions": [
              {
                "question": "വണ്ടി ഓടിക്കാൻ എന്ത് വേണം?",
                "answer": "ടയർ",
                "hint": "Check page 123."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u4",
        "unitNumber": 12,
        "unitTitle": "തുമ്പിവിമാനങ്ങൾ",
        "pageRange": "132-137",
        "theme": "Insects, nature observation, and mutual help",
        "overview": "Explores dragonflies, mosquitoes, and small creatures in nature.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u4-c1",
            "chapterNumber": 12,
            "title": "തുമ്പിവിമാനങ്ങൾ",
            "pageRange": "132-137",
            "summary": "A story about dragonflies acting like helicopters and aeroplanes, hunting mosquitoes, and learning a lesson about harmony.",
            "learningOutcomes": [
              "Observe insects in nature.",
              "Understand food chains and ecological balance simply."
            ],
            "keyVocabulary": [
              {
                "term": "Dragonfly",
                "meaning": "An insect with long transparent wings",
                "malayalam": "തുമ്പി"
              },
              {
                "term": "Mosquito",
                "meaning": "Small flying biting insect",
                "malayalam": "കൊതുക്"
              }
            ],
            "activities": [
              "Count legs of various creepy-crawlies and fill the chart.",
              "Recite ant and insect poems."
            ],
            "coreConcepts": [
              "Insects and their features",
              "Nature conservation"
            ],
            "sampleQuestions": [
              {
                "question": "സൂചിത്തുമ്പി ആരെയാണ് ഭക്ഷിച്ചത്?",
                "answer": "കൊതുകിനെ",
                "hint": "Check page 132."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u5",
        "unitNumber": 13,
        "unitTitle": "ആരുടെ കുപ്പായം?",
        "pageRange": "138-145",
        "theme": "Clothing, cleanliness, community helpers, and professions",
        "overview": "Discusses clothes, seasons, uniforms, and community helpers.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u5-c1",
            "chapterNumber": 13,
            "title": "ആരുടെ കുപ്പായം?",
            "pageRange": "138-145",
            "summary": "A poem and story about clothes, seasons, and a girl named Rithika helping a fish vendor (Sophieyhechi).",
            "learningOutcomes": [
              "Identify different types of clothing for different seasons.",
              "Recognize community helpers and their uniforms."
            ],
            "keyVocabulary": [
              {
                "term": "Dress",
                "meaning": "Clothing worn on the body",
                "malayalam": "കുപ്പായം"
              },
              {
                "term": "Cleanliness",
                "meaning": "State of being clean",
                "malayalam": "വൃത്തി"
              }
            ],
            "activities": [
              "List uniforms worn by different professionals like police and doctors.",
              "Write a diary entry from Rithika's perspective."
            ],
            "coreConcepts": [
              "Clothing and seasons",
              "Civic hygiene"
            ],
            "sampleQuestions": [
              {
                "question": "മഴക്കാലത്ത് ഉപയോഗിക്കുന്ന വസ്ത്രം ഏത്?",
                "answer": "കുട / റെയിൻകോട്ട്",
                "hint": "Refer to page 139."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u6",
        "unitNumber": 14,
        "unitTitle": "ഒത്തുപിടിച്ചാൽ",
        "pageRange": "146-159",
        "theme": "Forest fires, environmental protection, unity, and animal cooperation",
        "overview": "Emphasizes the importance of trees, forests, and unity in times of disaster.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u6-c1",
            "chapterNumber": 14,
            "title": "ഒത്തുപിടിച്ചാൽ",
            "pageRange": "146-159",
            "summary": "When a forest catches fire, a little bird tries to extinguish it with drops of water, inspiring all animals to unite and save the forest.",
            "learningOutcomes": [
              "Realize the value of unity ('Together we can achieve anything').",
              "Understand the importance of forests and trees."
            ],
            "keyVocabulary": [
              {
                "term": "Forest",
                "meaning": "Large area covered with trees",
                "malayalam": "കാട്"
              },
              {
                "term": "Fire",
                "meaning": "Burning flame",
                "malayalam": "തീ"
              }
            ],
            "activities": [
              "Role-play the story of forest animals putting out the fire.",
              "Complete the sentence chain about nature (Trees -> Rain -> Water)."
            ],
            "coreConcepts": [
              "Environmental protection",
              "Unity and perseverance"
            ],
            "sampleQuestions": [
              {
                "question": "തീ അണയ്ക്കാൻ ആദ്യം വെള്ളവുമായി എത്തിയതാര്?",
                "answer": "സുന്ദരിക്കിളി",
                "hint": "Check page 151."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u7",
        "unitNumber": 15,
        "unitTitle": "അദ്ഭുതപ്പൂത്തിരി",
        "pageRange": "160-169",
        "theme": "Ocean life, waves, sea creatures, and beach games",
        "overview": "Explores marine life, a friendly whale named Oumi, and seashore experiences.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u7-c1",
            "chapterNumber": 15,
            "title": "അദ്ഭുതപ്പൂത്തിരി",
            "pageRange": "160-169",
            "summary": "Little fish ask a whale (Oumi) to help them see the sky and shore above the water, creating a magnificent water fountain display like a sparkler.",
            "learningOutcomes": [
              "Appreciate marine biodiversity.",
              "Recite descriptive poems about the sea and sky."
            ],
            "keyVocabulary": [
              {
                "term": "Sea",
                "meaning": "Large expanse of salt water",
                "malayalam": "കടൽ"
              },
              {
                "term": "Fish",
                "meaning": "Water-dwelling animal with fins",
                "malayalam": "മത്സ്യം"
              }
            ],
            "activities": [
              "Act out beach games like 'Thottodal' and net-pulling songs ('Ela Elamali').",
              "Make riddles about sea objects."
            ],
            "coreConcepts": [
              "Marine ecosystems",
              "Musical rhythms of traditional songs"
            ],
            "sampleQuestions": [
              {
                "question": "കുഞ്ഞുമത്സസ്യങ്ങൾക്ക് എന്ത് കാണാനാണ് ആഗ്രഹം ഉണ്ടായത്?",
                "answer": "ഉയരത്തിൽ നിന്നുള്ള കാഴ്ചകളും വാനവും",
                "hint": "Check page 161."
              }
            ]
          }
        ]
      },
      {
        "id": "scert-c1-mal-part2-u8",
        "unitNumber": 16,
        "unitTitle": "ബലൂണുകളുടെ ഉത്സവം",
        "pageRange": "170-180",
        "theme": "Festivals, processions, traditional music, and cultural celebrations",
        "overview": "A vibrant celebration of village festivals, balloon processions, traditional drums, and cultural pageantry.",
        "chapters": [
          {
            "id": "scert-c1-mal-part2-u8-c1",
            "chapterNumber": 16,
            "title": "ബലൂണുകളുടെ ഉത്സവം",
            "pageRange": "170-180",
            "summary": "In the land of Hoho, balloons of all shapes—animals, vegetables, and arches—celebrate a grand festival with drums and processions.",
            "learningOutcomes": [
              "Understand traditional festival elements (Pooram, music, instruments).",
              "Express creativity through description and notes."
            ],
            "keyVocabulary": [
              {
                "term": "Festival",
                "meaning": "Day or period of celebration",
                "malayalam": "ഉത്സവം"
              },
              {
                "term": "Balloon",
                "meaning": "Flexible bag filled with air",
                "malayalam": "ബലൂൺ"
              }
            ],
            "activities": [
              "Identify musical instruments like Chenda, Madhalam, and Kombu.",
              "Write a short note on a local festival."
            ],
            "coreConcepts": [
              "Cultural festivals",
              "Musical beats and rhythm syllables"
            ],
            "sampleQuestions": [
              {
                "question": "ഘോഷ്ട്രയാത്രയുടെ ഏറ്റവും മുമ്പിലായി വന്നത് ആര്?",
                "answer": "ആനബലൂണുകൾ",
                "hint": "Check page 171."
              }
            ]
          }
        ]
      }
    ]
  }
];

export const SCERT_CLASS1_QUESTION_PAPERS: ExtractedQuestionPaper[] = [
  {
    "resourceId": "scert-c1-qp-maths",
    "examTitle": "SUMMATIVE ASSESSMENT TERM I 2025 – 2026 MODEL QUESTION PAPER",
    "subject": "Mathematics",
    "subjectId": "math",
    "medium": "English",
    "grade": 1,
    "duration": "One Day",
    "totalMarks": null,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/question_papers/1/3/QUESTION_PAPER_1755586431787_512910505.pdf",
    "linkedChapterId": "c1-math-numbers",
    "sections": [
      {
        "title": "Onam",
        "activityType": "Colouring Activity",
        "instructions": "Answer All Activities. Look at the picture of the play house.",
        "questions": [
          {
            "number": "Intro",
            "prompt": "Kunjunni and Kunjatta painted the Play house. Give colour to the play house.",
            "skillsTested": "Observation, shape recognition (triangle roof, circle window, square/rectangular windows and door, rectangular fence posts, stacked circular rings), and fine motor colouring skills",
            "suggestedAnswer": "Colour the play house picture neatly using appropriate colours for the roof, walls, door, windows, fence posts, and stacked rings."
          }
        ]
      },
      {
        "title": "Activity 1 - Let's Draw and Count",
        "activityType": "Pattern Completion and Counting",
        "instructions": "Kunjatta draw the figure of a pencil and shapes on it. She gave colour to the shapes.",
        "questions": [
          {
            "number": "1a",
            "prompt": "Draw the shapes on the pencil and colour it. (Shown pattern inside the pencil: rectangle, circle, rectangle, circle, rectangle, followed by dotted lines.)",
            "skillsTested": "Pattern recognition, geometric shape drawing (rectangles and circles), and colouring",
            "suggestedAnswer": "Continue the alternating pattern on the dotted lines by drawing circle, rectangle, circle (and repeating as space allows), then colour the shapes."
          },
          {
            "number": "1b",
            "prompt": "What is the total number of the shape [rectangle] in this picture?",
            "skillsTested": "Shape identification and counting",
            "suggestedAnswer": "3 rectangles are drawn on the pencil in the given picture (if counting after extending the pattern, include any additional rectangles drawn)."
          }
        ]
      },
      {
        "title": "Activity 2 - To the Garden",
        "activityType": "Size Comparison, Counting, and Spatial Position",
        "instructions": "Kunjatta and her friends decided to make a pookalam. They went to the garden. Big and small flowers. Butterfly and beetle came to suck honey from the flowers. Give yellow colour to the big flowers and Red to the small flowers.",
        "questions": [
          {
            "number": "2a",
            "prompt": "Number of big flowers :",
            "skillsTested": "Size discrimination (big vs. small) and counting",
            "suggestedAnswer": "4"
          },
          {
            "number": "2b",
            "prompt": "Number of small flowers :",
            "skillsTested": "Size discrimination (big vs. small) and counting",
            "suggestedAnswer": "4"
          },
          {
            "number": "2c",
            "prompt": "Butterflies fluttered around Kunjatta. Number of butterflies in front of Kunjatta :",
            "skillsTested": "Spatial awareness (in front of vs. behind) and counting",
            "suggestedAnswer": "2 (Kunjatta is walking toward the left side of the page; there are 2 butterflies on the left in front of her and 3 on the right behind her.)"
          }
        ]
      },
      {
        "title": "Activity 3 - Let's Play with Balls.",
        "activityType": "Counting and One-to-One Matching",
        "instructions": "Match and draw to the same numbers.",
        "questions": [
          {
            "number": "3",
            "prompt": "Match each group of children on the left to the group with the same number of balls on the right. Left column (top to bottom): Row 1 (3 children), Row 2 (5 children), Row 3 (1 child), Row 4 (4 children), Row 5 (2 children). Right column (top to bottom): Row 1 (5 balls), Row 2 (4 balls), Row 3 (2 balls), Row 4 (3 balls), Row 5 (1 ball).",
            "skillsTested": "Counting sets from 1 to 5 and matching equal quantities",
            "suggestedAnswer": "3 children (Row 1) -> 3 balls (Row 4); 5 children (Row 2) -> 5 balls (Row 1); 1 child (Row 3) -> 1 ball (Row 5); 4 children (Row 4) -> 4 balls (Row 2); 2 children (Row 5) -> 2 balls (Row 3)."
          }
        ]
      },
      {
        "title": "Activity 4 - Let's Draw Flowers.",
        "activityType": "Counting On and Number Bonds to 6",
        "instructions": "Put 6 flowers in each basket.",
        "questions": [
          {
            "number": "4a",
            "prompt": "Basket 1 (completed example with 6 flowers inside): Number of flowers in the basket [6], Number of flowers drawn [0].",
            "skillsTested": "Understanding a total of 6 with 0 more needed",
            "suggestedAnswer": "Number of flowers in the basket: 6; Number of flowers drawn: 0 (already filled in as an example)."
          },
          {
            "number": "4b",
            "prompt": "Basket 2 (2 flowers inside): Number of flowers in the basket [2], Number of flowers drawn [ ].",
            "skillsTested": "Counting on to make 6 and drawing the missing quantity",
            "suggestedAnswer": "Draw 4 more flowers in the basket. Number of flowers in the basket: 2; Number of flowers drawn: 4."
          },
          {
            "number": "4c",
            "prompt": "Basket 3 (4 flowers inside): Number of flowers in the basket [ ], Number of flowers drawn [ ].",
            "skillsTested": "Counting existing objects, counting on to make 6, and drawing the missing quantity",
            "suggestedAnswer": "Draw 2 more flowers in the basket. Number of flowers in the basket: 4; Number of flowers drawn: 2."
          },
          {
            "number": "4d",
            "prompt": "Basket 4 (empty basket with 0 flowers inside): Number of flowers in the basket [ ], Number of flowers drawn [ ].",
            "skillsTested": "Concept of zero, counting up to 6, and drawing objects",
            "suggestedAnswer": "Draw 6 flowers in the basket. Number of flowers in the basket: 0; Number of flowers drawn: 6."
          }
        ]
      },
      {
        "title": "Activity 5 - Let's find the way",
        "activityType": "Number Sequencing Maze and Pattern Recognition",
        "instructions": "Complete the number path and the growing pattern.",
        "questions": [
          {
            "number": "5a",
            "prompt": "Show the way for the little butterfly to reach her mother. Go through the consecutive numbers. (Flowers between the little butterfly at top-left and the mother butterfly at bottom-right display: left column 1, 3, 9, 7, 9; middle column 1, 2, [blank], 6; right column 6, 3, 5, [blank], [blank].)",
            "skillsTested": "Number ordering and consecutive counting from 1 to 9",
            "suggestedAnswer": "Trace the path from the little butterfly through consecutive numbers 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 to reach the mother butterfly. Note: Three flowers along the printed maze appear blank (where 4, 7, and 8 fall in sequence between 3 and 5, and between 6 and 9)."
          },
          {
            "number": "5b",
            "prompt": "Draw the next figure. (Growing pattern of vertically stacked pairs of circles: 1 column of 2 circles [2], 2 columns of 2 circles [4], 3 columns of 2 circles [6], followed by a blank line.)",
            "skillsTested": "Visual growing pattern recognition and drawing",
            "suggestedAnswer": "Draw 4 columns of 2 vertically stacked circles (a 2x4 grid, 8 circles in total)."
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-qp-mal-1",
    "examTitle": "ആത്യന്തികവിലയിരുത്തൽ - I 2025 - 2026 - മാതൃകാചോദ്യപേപ്പർ (ഉദ്ഗ്രഥനം)",
    "subject": "Malayalam",
    "subjectId": "malayalam",
    "medium": "Malayalam",
    "grade": 1,
    "duration": "One Day",
    "totalMarks": null,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/question_papers/1/9/QUESTION_PAPER_1755492326243_495306852.pdf",
    "linkedChapterId": "c1-mal-akshara",
    "sections": [
      {
        "title": "ഹായ് പട്ടം (പേജ് 2)",
        "activityType": "Coloring (Non-evaluative)",
        "instructions": "നിറം നൽകൂ (മൂല്യനിർണ്ണയേതരം)",
        "questions": [
          {
            "number": "0",
            "prompt": "ആകാശത്ത് മേഘങ്ങൾക്കിടയിൽ പറക്കുന്ന ചിരിക്കുന്ന പട്ടത്തിന്റെ ചിത്രത്തിന് നിറം നൽകുക.",
            "skillsTested": "Fine motor skills, coloring, aesthetic appreciation",
            "suggestedAnswer": "കുട്ടിയുടെ ഭാവനയ്ക്കനുസരിച്ച് പട്ടത്തിനും മേഘങ്ങൾക്കും അനുയോജ്യമായ നിറങ്ങൾ നൽകുക (മൂല്യനിർണ്ണയേതരം)."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 1 : തന തന താനാ (ഭാഷ - പേജ് 3)",
        "activityType": "Reading, Matching, and Drawing",
        "instructions": "വായിക്കാം, വരച്ചുചേർക്കാം. പട്ടം കണ്ട കാഴ്ചകൾ വരയ്ക്കൂ നിറം നൽകൂ.",
        "questions": [
          {
            "number": "1.1",
            "prompt": "താഴെ നൽകിയ വരികൾ വായിക്കുക:\nപട്ടം പറന്നു\nപാട്ടു പാടി\nലാ ലാ ലാ\nപറവ പറന്നു\nപറവ പാടി\nതന തന താനാ\nമഴ വന്നു\nമഴ പാടി\nചറ പറ ചറ പറ",
            "skillsTested": "Reading fluency, rhythmic awareness, comprehension",
            "suggestedAnswer": "കവിത ഈണത്തോടും വ്യക്തതയോടും കൂടി വായിക്കുക."
          },
          {
            "number": "1.2",
            "prompt": "വരച്ചു യോജിപ്പിക്കൂ: ഇടതുവശത്തെ ചിത്രങ്ങളെ (പറവ, മഴ, പട്ടം) വലതുവശത്തെ ശബ്ദങ്ങളുമായി (ലാ ലാ ലാ, തന തന താനാ, ചറ പറ ചറ പറ) വരച്ചു യോജിപ്പിക്കുക.",
            "options": [
              "പറവ (Bird) - ലാ ലാ ലാ",
              "മഴ (Rain) - തന തന താനാ",
              "പട്ടം (Kite) - ചറ പറ ചറ പറ"
            ],
            "skillsTested": "Reading comprehension, association, visual matching",
            "suggestedAnswer": "പറവ -> തന തന താനാ; മഴ -> ചറ പറ ചറ പറ; പട്ടം -> ലാ ലാ ലാ"
          },
          {
            "number": "1.3",
            "prompt": "പട്ടം കണ്ട കാഴ്ചകൾ വരയ്ക്കൂ നിറം നൽകൂ.",
            "skillsTested": "Creativity, imagination, drawing, coloring",
            "suggestedAnswer": "നൽകിയിട്ടുള്ള ചതുരത്തിൽ മരങ്ങൾ, പൂക്കൾ, പറവകൾ, മേഘങ്ങൾ, മഴ, സൂര്യൻ തുടങ്ങിയ കാഴ്ചകൾ വരച്ച് നിറം നൽകുക."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 2 : പൂവും പട്ടവും (ഭാഷ - പേജ് 4)",
        "activityType": "Dialogue Completion and Creative Writing",
        "instructions": "പറയാം എഴുതാം",
        "questions": [
          {
            "number": "2.1",
            "prompt": "ആദ്യ ചിത്രത്തിൽ പട്ടം പൂവിനോട് ചോദിക്കുന്ന സംഭാഷണം പൂർത്തിയാക്കുക: \"നീ ..........\"",
            "skillsTested": "Oral expression, contextual dialogue writing, vocabulary",
            "suggestedAnswer": "നീ ആരാണ്? (അല്ലെങ്കിൽ 'നീ എവിടെയാണ്?' / 'നീ സുഖമായിരിക്കുന്നുവോ?')"
          },
          {
            "number": "2.2",
            "prompt": "ആദ്യ ചിത്രത്തിൽ പൂവ് പട്ടത്തിന് നൽകുന്ന മറുപടി എഴുതുക: \"....................\"",
            "skillsTested": "Contextual comprehension, sentence formation",
            "suggestedAnswer": "ഞാൻ പൂവാണ്. (അല്ലെങ്കിൽ 'ഞാൻ ഒരു പൂവാണ്.')"
          },
          {
            "number": "2.3",
            "prompt": "രണ്ടാമത്തെ ചിത്രത്തിൽ പൂവ് പറയുന്ന സംഭാഷണം പൂർത്തിയാക്കുക: \"ഞാൻ ..........\"",
            "skillsTested": "Sentence completion, creative expression",
            "suggestedAnswer": "ഞാൻ പൂവാണ്. നീ ആരാണ്? (അല്ലെങ്കിൽ 'ഞാൻ ഇവിടെ നിൽക്കുകയാണ്.')"
          },
          {
            "number": "2.4",
            "prompt": "രണ്ടാമത്തെ ചിത്രത്തിൽ പട്ടം പൂവിന് നൽകുന്ന മറുപടി എഴുതുക: \"....................\"",
            "skillsTested": "Dialogue completion, creative writing",
            "suggestedAnswer": "ഞാൻ പട്ടമാണ്. (അല്ലെങ്കിൽ 'ഞാൻ ആകാശത്ത് പറക്കുന്ന പട്ടമാണ്.')"
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 3 : പൂവും കൂട്ടുകാരും (പരിസരപഠനം - പേജ് 5)",
        "activityType": "Identification and Matching",
        "instructions": "പൂവിന്റെ കൂട്ടുകാരെ കണ്ടെത്തു വരച്ചു ചേർക്കൂ.",
        "questions": [
          {
            "number": "3.1",
            "prompt": "തന്നിട്ടുള്ള ചിത്രങ്ങളിൽ നിന്നും പൂവിന്റെ കൂട്ടുകാരെ (പൂക്കളെ ആശ്രയിക്കുന്നവയെ) കണ്ടെത്തി പൂവുമായി വരച്ചു ചേർക്കുക.",
            "options": [
              "ചിത്രശലഭം (Butterfly)",
              "കോഴി (Hen)",
              "പുള്ളിവണ്ട് / വണ്ട് (Ladybug / Beetle)",
              "തേനീച്ച (Honeybee)",
              "തുമ്പി (Dragonfly)",
              "തേൻകുരുവി (Sunbird / Hummingbird)",
              "താറാവ് (Duck)"
            ],
            "skillsTested": "Environmental awareness, observation, classification of living beings",
            "suggestedAnswer": "ചിത്രശലഭം, തേനീച്ച, തേൻകുരുവി, തുമ്പി, വണ്ട് (പൂമ്പൊടിയും തേനും നുകരുന്നവയും പൂവിന് ചുറ്റും വരുന്നവയുമായ ജീവികൾ). കോഴിയെയും താറാവിനെയും ഒഴിവാക്കണം."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 4: എത്രയെത്ര പക്ഷികൾ (പരിസരപഠനം - പേജ് 6)",
        "activityType": "Visual Matching and Recall",
        "instructions": "കൊക്കുകളും കാലുകളും കണ്ടെത്തി വരച്ചുചേർക്കൂ. ഏതെങ്കിലും രണ്ട് പക്ഷികളുടെ പേരെഴുതു.",
        "questions": [
          {
            "number": "4.1",
            "prompt": "ഇടതുവശത്ത് നൽകിയിട്ടുള്ള പക്ഷികളുടെ ചിത്രങ്ങളെ (1. തത്ത, 2. പരുന്ത്, 3. കൊക്ക്/ഞാറപ്പക്ഷി) വലതുവശത്തെ ശരിയായ കൊക്കുകളും കാലുകളുമുള്ള ചതുരങ്ങളുമായി വരച്ചുചേർക്കുക.",
            "options": [
              "മുകളിലത്തെ ചതുരം: മൂർച്ചയുള്ള വളഞ്ഞ കൊക്കും കൂർത്ത നഖങ്ങളുള്ള കാലുകളും",
              "നടുവിലത്തെ ചതുരം: നീണ്ട കൂർത്ത കൊക്കും നീണ്ട മെലിഞ്ഞ കാലും",
              "താഴത്തെ ചതുരം: ചെറിയ വളഞ്ഞ കൊക്കും കൊമ്പിൽ പിടിക്കാനുള്ള കാലുകളും"
            ],
            "skillsTested": "Observation, adaptation awareness (beaks and claws), visual matching",
            "suggestedAnswer": "1. തത്ത -> താഴത്തെ ചതുരം (ചെറിയ വളഞ്ഞ കൊക്കും കാലുകളും); 2. പരുന്ത് -> മുകളിലത്തെ ചതുരം (കൂർത്ത വളഞ്ഞ കൊക്കും നഖങ്ങളുള്ള കാലുകളും); 3. കൊക്ക് -> നടുവിലത്തെ ചതുരം (നീണ്ട കൂർത്ത കൊക്കും നീണ്ട കാലും)."
          },
          {
            "number": "4.2",
            "prompt": "ഏതെങ്കിലും രണ്ട് പക്ഷികളുടെ പേരെഴുതു.",
            "skillsTested": "Recall, spelling, Malayalam vocabulary",
            "suggestedAnswer": "തത്ത, കാക്ക (അല്ലെങ്കിൽ പരുന്ത്, കൊക്ക്, പ്രാവ്, മയിൽ തുടങ്ങിയ ഏതെങ്കിലും രണ്ട് പക്ഷികൾ)."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 5 : പട്ടത്തിന്റെ കാഴ്ചകൾ (ഭാഷ - പേജ് 7)",
        "activityType": "Picture-based Naming / Writing",
        "instructions": "ചിത്രം നോക്കി എഴുതു",
        "questions": [
          {
            "number": "5.1",
            "prompt": "ഒന്നാമത്തെ ചിത്രം (കത്തുന്ന/ചൂടുള്ള സൂര്യൻ) നോക്കി ചതുരത്തിൽ എഴുതുക.",
            "skillsTested": "Picture interpretation, vocabulary, writing",
            "suggestedAnswer": "സൂര്യൻ (അല്ലെങ്കിൽ 'സൂര്യൻ ഉദിച്ചു' / 'വെയിൽ')"
          },
          {
            "number": "5.2",
            "prompt": "രണ്ടാമത്തെ ചിത്രം (വലിയ മരം) നോക്കി ചതുരത്തിൽ എഴുതുക.",
            "skillsTested": "Picture interpretation, vocabulary, writing",
            "suggestedAnswer": "മരം (അല്ലെങ്കിൽ 'വലിയ മരം')"
          },
          {
            "number": "5.3",
            "prompt": "മൂന്നാമത്തെ ചിത്രം (മേഘത്തിൽ നിന്ന് പെയ്യുന്ന മഴ) നോക്കി ചതുരത്തിൽ എഴുതുക.",
            "skillsTested": "Picture interpretation, vocabulary, writing",
            "suggestedAnswer": "മഴ (അല്ലെങ്കിൽ 'മഴ പെയ്യുന്നു' / 'മഴ വന്നു')"
          },
          {
            "number": "5.4",
            "prompt": "നാലാമത്തെ ചിത്രം (ചിരിക്കുന്ന പൂവ്) നോക്കി ചതുരത്തിൽ എഴുതുക.",
            "skillsTested": "Picture interpretation, vocabulary, writing",
            "suggestedAnswer": "പൂവ് (അല്ലെങ്കിൽ 'ചിരിക്കുന്ന പൂവ്')"
          },
          {
            "number": "5.5",
            "prompt": "അഞ്ചാമത്തെ ചിത്രം (ആകാശത്ത് പറക്കുന്ന പക്ഷികൾ) നോക്കി ചതുരത്തിൽ എഴുതുക.",
            "skillsTested": "Picture interpretation, vocabulary, writing",
            "suggestedAnswer": "പക്ഷികൾ / പറവകൾ (അല്ലെങ്കിൽ 'പറവകൾ പറക്കുന്നു')"
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-qp-mal-2",
    "examTitle": "ആത്യന്തികവിലയിരുത്തൽ - I  2025 - 2026 മാതൃകാചോദ്യപേപ്പർ",
    "subject": "Malayalam",
    "subjectId": "malayalam",
    "medium": "Malayalam",
    "grade": 1,
    "duration": "One Day",
    "totalMarks": null,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/question_papers/1/9/QUESTION_PAPER_1755493598056_144281207.pdf",
    "linkedChapterId": "c1-mal-akshara",
    "sections": [
      {
        "title": "പ്രവർത്തനം 6 : മിഴിയുടെ പൂന്തോട്ടം",
        "activityType": "ചിത്രത്തിന് നിറം നൽകലും എഴുത്തും (Coloring and Writing)",
        "instructions": "നിർദ്ദേശങ്ങൾ: എല്ലാ പ്രവർത്തനങ്ങളും ചെയ്യണം. (രണ്ടാം ദിനം) നൽകിയ പൂന്തോട്ടത്തിന്റെ ചിത്രത്തിന് നിറം കൊടുക്കുക, തുടർന്ന് 'എഴുതാം' എന്ന ബോക്സിൽ ചിത്രത്തെക്കുറിച്ച് എഴുതുക.",
        "questions": [
          {
            "number": "6.1",
            "prompt": "നിറം കൊടുക്കൂ (മലകൾ, മേഘങ്ങൾ, മരങ്ങൾ, പൂക്കൾ, ഇലയിലിരിക്കുന്ന പുഴു, അരുവി, രണ്ട് പറക്കുന്ന പ്രാണികൾ/വണ്ടുകൾ എന്നിവയുള്ള 'മിഴിയുടെ പൂന്തോട്ടം' എന്ന ചിത്രം)",
            "skillsTested": "നിരീക്ഷണശേഷി, ചിത്രകലാഭിരുചി, നിറങ്ങൾ തിരിച്ചറിയലും അനുയോജ്യമായി നൽകലും",
            "suggestedAnswer": "മലകൾക്കും മരങ്ങൾക്കും ഇലകൾക്കും പച്ചയും തവിട്ടും, ആകാശത്തിനും അരുവിക്കും ഇളം നീലയും, പൂക്കൾക്ക് വിവിധ കടുംനിറങ്ങളും, പ്രാണികൾക്കും പുഴുവിനും അനുയോജ്യമായ നിറങ്ങളും നൽകുക."
          },
          {
            "number": "6.2",
            "prompt": "എഴുതാം (നൽകിയിട്ടുള്ള നാല് കുത്തിട്ട വരികളിൽ പൂന്തോട്ടത്തെക്കുറിച്ച് എഴുതുക)",
            "skillsTested": "ആശയവിനിമയശേഷി, വാക്യരചന, എഴുത്ത് കഴിവ്",
            "suggestedAnswer": "ഇത് മിഴിയുടെ പൂന്തോട്ടമാണ്. പൂന്തോട്ടത്തിൽ ധാരാളം പൂക്കൾ ഉണ്ട്. ഇവിടെ മരങ്ങളും ചെടികളും പുഴയും ഉണ്ട്. പൂന്തോട്ടത്തിൽ വണ്ടും പുഴുവും ഉണ്ട്."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 7 : മഴ വന്നു",
        "activityType": "പാട്ട്/വരികൾ പൂർത്തിയാക്കൽ (Rhyme Completion)",
        "instructions": "വരികൾ കൂട്ടിച്ചേർക്കൂ. (മാതൃകയായി നൽകിയിരിക്കുന്ന 'തന തന താന / തന തന താന / മഴ വന്നു / തന താന' എന്ന വരികൾക്ക് അനുസരിച്ച് നൽകിയിരിക്കുന്ന ചിത്രങ്ങൾ നോക്കി വരികൾ പൂരിപ്പിക്കുക.)",
        "questions": [
          {
            "number": "7.1",
            "prompt": "ആടിന്റെ ചിത്രം നോക്കി പൂർത്തിയാക്കുക:\nതന തന താന\nതന തന താന\n............നടന്നു\n................",
            "skillsTested": "താളബോധം, ചിത്രവായന, പദസമ്പത്ത്, കാവ്യരചനയിലെ തുടക്കപരിചയം",
            "suggestedAnswer": "തന തന താന\nതന തന താന\nആട് നടന്നു\nതന താന"
          },
          {
            "number": "7.2",
            "prompt": "ആമയുടെയും പുഴുവിന്റെയും ചിത്രങ്ങൾ നോക്കി അടുത്ത ചരണം പൂർത്തിയാക്കുക:\n....................\n....................\n............ വന്നു\n....................",
            "skillsTested": "താളബോധം, ചിത്രവായന, പദസമ്പത്ത്, സർഗാത്മകത",
            "suggestedAnswer": "തന തന താന\nതന തന താന\nആമ വന്നു (അല്ലെങ്കിൽ പുഴു വന്നു)\nതന താന"
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 8 : വലിയ പൂക്കൾ, ചെറിയ പൂക്കൾ",
        "activityType": "വർഗ്ഗീകരണവും യോജിപ്പിക്കലും (Classification and Matching)",
        "instructions": "വലിയ പൂക്കളെ വലിയ കുട്ടയിലേക്കും ചെറിയ പൂക്കളെ ചെറിയ കുട്ടയിലേക്കും വരച്ച് യോജിപ്പിക്കൂ",
        "questions": [
          {
            "number": "8",
            "prompt": "താഴെ നൽകിയ പൂക്കളുടെ ചിത്രങ്ങളും പേരുകളും നോക്കി വലിപ്പത്തിനനുസരിച്ച് 'വലിയ പൂക്കൾ' എന്ന വലിയ കുട്ടയിലേക്കും 'ചെറിയ പൂക്കൾ' എന്ന ചെറിയ കുട്ടയിലേക്കും വരച്ച് യോജിപ്പിക്കുക.",
            "options": [
              "ചെമ്പരത്തി",
              "മുല്ല",
              "റോസ്",
              "സൂര്യകാന്തി",
              "തെച്ചി",
              "താമര"
            ],
            "skillsTested": "നിരീക്ഷണശേഷി, താരതമ്യപഠനം, വലിപ്പത്തിനനുസരിച്ചുള്ള വർഗ്ഗീകരണം, സസ്യപരിചയം",
            "suggestedAnswer": "വലിയ പൂക്കൾ (വലിയ കുട്ടയിലേക്ക്): ചെമ്പരത്തി, റോസ്, സൂര്യകാന്തി, താമര. ചെറിയ പൂക്കൾ (ചെറിയ കുട്ടയിലേക്ക്): മുല്ല, തെച്ചി."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 9 : പറന്നു പറന്ന്",
        "activityType": "തിരിച്ചറിയലും വട്ടത്തിലാക്കലും (Identification)",
        "instructions": "പറക്കുന്നവരെ കണ്ടെത്തു വട്ടത്തിലാക്കൂ",
        "questions": [
          {
            "number": "9",
            "prompt": "നൽകിയിട്ടുള്ള ചിത്രങ്ങളിൽ നിന്ന് പറക്കുന്ന ജീവികളെ കണ്ടെത്തി വട്ടത്തിലാക്കുക.",
            "options": [
              "ചിറകുവിരിച്ച പക്ഷി (പരുന്ത്/പക്ഷി)",
              "കാക്ക",
              "മയിൽ",
              "പൂച്ച",
              "ആന",
              "തത്ത",
              "മുയൽ",
              "ആമ",
              "ചെറിയ പക്ഷി (കുരുവി)"
            ],
            "skillsTested": "നിരീക്ഷണശേഷി, ജീവജാലങ്ങളെക്കുറിച്ചുള്ള പരിചയം, സവിശേഷതകൾക്കനുസരിച്ചുള്ള വർഗ്ഗീകരണം",
            "suggestedAnswer": "വട്ടത്തിലാക്കേണ്ടവ: ചിറകുവിരിച്ച പക്ഷി (പരുന്ത്/പക്ഷി), കാക്ക, തത്ത, ചെറിയ പക്ഷി (കുരുവി), മയിൽ (ചെറിയ ദൂരത്തിൽ പറക്കാൻ കഴിവുള്ള പക്ഷിയായതിനാൽ)."
          }
        ]
      },
      {
        "title": "പ്രവർത്തനം 10 : മഴക്കാഴ്ചകൾ",
        "activityType": "ചിത്രരചനയും നിറം നൽകലും (Drawing and Coloring)",
        "instructions": "വരയ്ക്കൂ നിറം നൽകൂ",
        "questions": [
          {
            "number": "10",
            "prompt": "നൽകിയിട്ടുള്ള വലിയ ചതുരത്തിൽ മഴക്കാഴ്ചകൾ വരച്ച് അനുയോജ്യമായ നിറം നൽകുക.",
            "skillsTested": "ഭാവന, നിരീക്ഷണശേഷി, ചിത്രരചനാകഴിവ്, നിറം നൽകൽ, പ്രകൃതിസ്നേഹം",
            "suggestedAnswer": "കറുത്ത മേഘങ്ങൾ, മഴത്തുള്ളികൾ, കുട ചൂടിയ കുട്ടികൾ, പേപ്പർ വഞ്ചി, മഴനനഞ്ഞ മരങ്ങളും ചെടികളും, വെള്ളക്കെട്ട്, മഴവില്ല് തുടങ്ങിയ മഴക്കാഴ്ചകൾ വരച്ച് അനുയോജ്യമായ നിറങ്ങൾ നൽകുക."
          }
        ]
      }
    ]
  },
  {
    "resourceId": "scert-c1-qp-code10",
    "examTitle": "SUMMATIVE ASSESSMENT - TERM I 2025 – 2026 MODEL QUESTION PAPER",
    "subject": "English",
    "subjectId": "english",
    "medium": "English",
    "grade": 1,
    "duration": "1 Day",
    "totalMarks": null,
    "sourceUrl": "https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/question_papers/1/10/QUESTION_PAPER_1755586389715_664304932.pdf",
    "linkedChapterId": "c1-scert-honeybees",
    "sections": [
      {
        "title": "Activity 1 Listen and Do",
        "activityType": "Listen and Do",
        "instructions": "Look at the picture below. Listen to the teacher and do what the teacher says.",
        "questions": [
          {
            "number": "1",
            "prompt": "Look at the scene showing a road, a tree with five birds (parrots), a monkey, a rabbit, three flowers, a car, two balls, and a bus. Listen carefully to the teacher's oral instructions and perform the requested actions (such as pointing to, circling, ticking, or colouring the mentioned objects/animals).",
            "skillsTested": "Listening comprehension, vocabulary recognition, picture observation, and following oral instructions",
            "suggestedAnswer": "Response depends on the teacher's oral instructions (e.g., correctly identifying, pointing to, circling, or colouring the birds/parrots on the tree, monkey, rabbit, car, bus, balls, flowers, road, or tree as directed)."
          }
        ]
      },
      {
        "title": "Activity 2 Read and Mark",
        "activityType": "Read and Mark",
        "instructions": "Read the sentences and give a tick against the correct picture.",
        "questions": [
          {
            "number": "1",
            "prompt": "The bus is on the road.",
            "options": [
              "Picture A (left): A bus parked inside a garage/building.",
              "Picture B (right): A bus moving on an outdoor road with clouds, grass, and trees."
            ],
            "skillsTested": "Reading comprehension, preposition recognition ('on'), and picture-sentence matching",
            "suggestedAnswer": "Tick Picture B (right) — the bus on the road."
          },
          {
            "number": "2",
            "prompt": "Polly has three eggs.",
            "options": [
              "Picture A (left): Polly (a parrot) with one egg.",
              "Picture B (right): Polly (a parrot) with three eggs."
            ],
            "skillsTested": "Reading comprehension, number word recognition ('three'), and counting",
            "suggestedAnswer": "Tick Picture B (right) — Polly with three eggs."
          },
          {
            "number": "3",
            "prompt": "The horn fell down.",
            "options": [
              "Picture A (left): A bus with its horn lying on the ground below.",
              "Picture B (right): A bus with a wheel lying on the ground below while the horn remains attached."
            ],
            "skillsTested": "Reading comprehension, vocabulary recognition ('horn', 'fell down'), and visual discrimination",
            "suggestedAnswer": "Tick Picture A (left) — the bus with the horn fallen on the ground."
          },
          {
            "number": "4",
            "prompt": "Ril has a red ring.",
            "options": [
              "Picture A (left): A bird (Ril) wearing a red ring around its neck.",
              "Picture B (right): A bird (Ril) without any ring around its neck."
            ],
            "skillsTested": "Reading comprehension, colour and object vocabulary ('red ring'), and visual matching",
            "suggestedAnswer": "Tick Picture A (left) — Ril wearing a red ring."
          },
          {
            "number": "5",
            "prompt": "The car has two lights.",
            "options": [
              "Picture A (left): A car with one intact light and one broken/missing light.",
              "Picture B (right): A car with two intact headlights."
            ],
            "skillsTested": "Reading comprehension, counting ('two'), and visual observation",
            "suggestedAnswer": "Tick Picture B (right) — the car with two lights."
          }
        ]
      },
      {
        "title": "Activity 3 Description",
        "activityType": "Description",
        "instructions": "Complete the sentences correctly.",
        "questions": [
          {
            "number": "1",
            "prompt": "Look at the picture of an autorickshaw and complete the description. Given lines: 'This is an autorickshaw.' / 'The autorickshaw has seats.' / 'The autorickshaw has .............................' / '....................................................'",
            "skillsTested": "Guided writing, sentence completion, and naming parts of a vehicle",
            "suggestedAnswer": "The autorickshaw has three wheels. It has a handle. (Other acceptable sentences based on the picture: 'The autorickshaw has a roof.', 'It has a headlight.', 'It has a seat for the driver.', or 'It is black and yellow/white.')"
          }
        ]
      },
      {
        "title": "Activity 4 Complete the Conversation",
        "activityType": "Complete the Conversation",
        "instructions": "Complete the conversation based on the picture showing an elephant (carrying a rabbit and a bird with a basket of fruits) holding up an apple/fruit in its trunk to Polly the parrot in a palm tree.",
        "questions": [
          {
            "number": "1",
            "prompt": "Elephant's speech bubble: 'Our Polly / Dear Polly / Eat this ............ / .....................' — Polly's reply: 'Thank you, dear.'",
            "skillsTested": "Contextual dialogue completion, vocabulary, and politeness expressions",
            "suggestedAnswer": "Our Polly\nDear Polly\nEat this apple.\nIt is sweet. (or: 'Eat this fruit, please.')"
          }
        ]
      },
      {
        "title": "Activity 5 Add a Line to the Rhyme",
        "activityType": "Add a Line to the Rhyme",
        "instructions": "Read the given stanza and look at the second picture of the three parrots flying. Add a suitable line to complete the rhyme.",
        "questions": [
          {
            "number": "1",
            "prompt": "Given stanza:\nThree little parrots,\nDil, Jil and Ril.\nSitting on a tree,\nSinging happy songs.\n\nComplete:\nThree little parrots,\nDil, Jil and Ril.\n-------------------- .\nSinging happy songs.",
            "skillsTested": "Creative writing, rhyme pattern recognition, action words, and picture interpretation",
            "suggestedAnswer": "Flying in the sky,"
          }
        ]
      }
    ]
  }
];

export const SCERT_FLAT_CHAPTERS: FlatExtractedChapterEntry[] = SCERT_CLASS1_TEXTBOOKS.flatMap((book) =>
  book.units.flatMap((unit) =>
    unit.chapters.map((chapter) => ({
      bookResourceId: book.resourceId,
      bookTitle: book.bookTitle,
      subject: book.subject,
      subjectId: book.subjectId,
      medium: book.medium,
      grade: book.grade,
      unitNumber: unit.unitNumber,
      unitTitle: unit.unitTitle,
      linkedChapterId: book.linkedChapterId,
      linkedLessonId: book.linkedLessonId,
      sourceUrl: book.sourceUrl,
      chapter,
    })),
  ),
);

export const SCERT_EXTRACTED_QUESTIONS: QuestionRecord[] = (() => {
  const out: QuestionRecord[] = [];
  const letters = ['a', 'b', 'c', 'd', 'e', 'f'];
  for (const item of SCERT_FLAT_CHAPTERS) {
    item.chapter.sampleQuestions.forEach((sq, idx) => {
      const hasOpts = Array.isArray(sq.options) && sq.options.length >= 2;
      const norm = (s: string) => s.trim().toLowerCase();
      if (hasOpts && sq.options) {
        let matchIdx = sq.options.findIndex((o) => norm(o) === norm(sq.answer));
        if (matchIdx === -1) {
          matchIdx = sq.options.findIndex((o) => norm(sq.answer).includes(norm(o)) || norm(o).includes(norm(sq.answer)));
        }
        if (matchIdx >= 0 && matchIdx < letters.length) {
          out.push({
            id: `q-scert-${item.chapter.id}-${idx + 1}`,
            sourceType: 'scert_extracted',
            verificationStatus: 'verified',
            grade: 1,
            subjectId: item.subjectId,
            subject: item.subject,
            chapterId: item.linkedChapterId,
            chapter: `${item.bookTitle} — ${item.chapter.title}`,
            topic: item.chapter.title,
            questionType: 'single_choice',
            difficulty: 'foundation',
            cognitiveLevel: 'understand',
            marks: 1,
            question: sq.question,
            options: sq.options.slice(0, letters.length).map((opt, oIdx) => ({
              id: letters[oIdx],
              text: opt,
            })),
            correctOptionId: letters[matchIdx],
            explanation: `From ${item.bookTitle} (Unit ${item.unitNumber}: ${item.unitTitle}, pp. ${item.chapter.pageRange}): ${sq.answer}.`,
            hint: sq.hint,
            commonMistake: 'Re-read the chapter story or picture clue carefully.',
            conceptTag: `scert-c1-${item.subjectId}`,
          });
          return;
        }
      }

      const numericOnly = /^-?\d+(\.\d+)?$/.test(sq.answer.trim());
      out.push({
        id: `q-scert-${item.chapter.id}-${idx + 1}`,
        sourceType: 'scert_extracted',
        verificationStatus: 'verified',
        grade: 1,
        subjectId: item.subjectId,
        subject: item.subject,
        chapterId: item.linkedChapterId,
        chapter: `${item.bookTitle} — ${item.chapter.title}`,
        topic: item.chapter.title,
        questionType: numericOnly ? 'numerical' : 'short_answer',
        difficulty: 'foundation',
        cognitiveLevel: 'understand',
        marks: 1,
        question: sq.question,
        correctText: sq.answer,
        explanation: `From ${item.bookTitle} (pp. ${item.chapter.pageRange}): ${sq.answer}.`,
        hint: sq.hint,
        commonMistake: 'Check the picture or numbers in the activity carefully.',
        conceptTag: `scert-c1-${item.subjectId}`,
      });
    });
  }
  return out;
})();

export const SCERT_EXTRACTED_FLASHCARDS: FlashcardRecord[] = (() => {
  const cards: FlashcardRecord[] = [];
  const seen = new Set<string>();
  for (const item of SCERT_FLAT_CHAPTERS) {
    let addedForChapter = 0;
    for (const v of item.chapter.keyVocabulary) {
      if (addedForChapter >= 2) break;
      const key = `${item.subjectId}:${v.term.toLowerCase()}`;
      if (!v.term || !v.meaning || seen.has(key)) continue;
      seen.add(key);
      addedForChapter++;
      cards.push({
        id: `fc-scert-${item.chapter.id}-${addedForChapter}`,
        subjectId: item.subjectId,
        subject: item.subject === 'ICT' ? 'Science & ICT' : item.subject,
        chapterId: item.linkedChapterId,
        front: `[Class 1 ${item.subject} · ${item.chapter.title}] What does "${v.term}" mean?`,
        back: v.meaning,
        ...(v.malayalam ? { malayalam: v.malayalam } : {}),
        intervalDays: 1,
        ease: 2.5,
        nextReviewDate: '2026-12-21',
        reviewsCount: 0,
      });
    }
  }
  return cards;
})();
