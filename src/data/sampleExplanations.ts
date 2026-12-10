import type {
  ConceptExplanation,
  DifficultyLevel,
  SubjectOption,
} from '../types/concept';

export interface ExampleTopicItem {
  label: string;
  subject: Exclude<SubjectOption, ''>;
}

export const EXAMPLE_TOPICS: ExampleTopicItem[] = [
  { label: 'Pointers in C', subject: 'Computer Science' },
  { label: 'Binary Search', subject: 'Computer Science' },
  { label: 'DBMS Normalization', subject: 'Databases & Systems' },
  { label: 'Artificial Intelligence', subject: 'Artificial Intelligence' },
];

export const SUBJECT_OPTIONS: { value: SubjectOption; label: string }[] = [
  { value: '', label: 'Auto-detect subject' },
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Databases & Systems', label: 'Databases & Systems' },
  { value: 'Artificial Intelligence', label: 'Artificial Intelligence' },
  { value: 'Mathematics', label: 'Mathematics' },
  { value: 'Physics', label: 'Physics' },
  { value: 'Chemistry', label: 'Chemistry' },
  { value: 'Biology', label: 'Biology' },
  { value: 'Economics', label: 'Economics' },
];

type SampleCollection = Record<
  string,
  Record<DifficultyLevel, ConceptExplanation>
>;

export const SAMPLE_EXPLANATIONS: SampleCollection = {
  'Pointers in C': {
    Beginner: {
      title: 'Pointers in C',
      subject: 'Computer Science',
      difficulty: 'Beginner',
      readTimeMinutes: 3,
      simpleDefinition:
        'A pointer in C is a variable that stores the memory address of another variable instead of storing a normal number or letter. Using that address, your program can find and update the original data directly.',
      whyItMatters:
        'Pointers let C programs share large data without making slow copies, resize memory while a program is running, and work closely with computer hardware and arrays.',
      realLifeAnalogy:
        'Think of computer memory like a street of numbered houses. A normal variable is a house with a number inside, while a pointer is a sticky note holding the house address—like "House #104"—so you can walk straight to that house and change what is inside.',
      stepByStep: [
        {
          stepTitle: 'Every variable has a home address',
          description:
            'When you write int age = 19;, the computer picks a numbered slot in RAM and stores 19 there.',
        },
        {
          stepTitle: 'Get the address with &',
          description:
            'Putting & in front of a variable name (&age) gives you its memory address instead of its value.',
        },
        {
          stepTitle: 'Store the address in a pointer',
          description:
            'Writing int *ptr = &age; creates a pointer named ptr and saves the address of age inside it.',
        },
        {
          stepTitle: 'Visit the value with *',
          description:
            'Using *ptr later (called dereferencing) follows the saved address to read or change age directly.',
        },
      ],
      workedExample: {
        title: 'Reading and updating score using a pointer',
        description:
          'Changing *ptr changes score directly because both refer to the exact same slot in memory.',
        snippetLabel: 'C Example',
        snippet: `#include <stdio.h>

int main(void) {
    int score = 85;
    int *ptr = &score;     // ptr stores the address of score

    printf("%d\\n", *ptr);   // Prints 85
    *ptr = 92;             // Updates score through ptr
    printf("%d\\n", score); // Prints 92
    return 0;
}`,
      },
      keyPoints: [
        '& means "address of" a variable.',
        '* in a declaration (int *ptr) creates a pointer variable.',
        '* before an existing pointer (*ptr) reads or edits the value at that address.',
        'Updating *ptr updates the original variable it points to.',
      ],
      shortRecap:
        'A pointer holds a memory address so you can reach and modify another variable directly instead of copying its value.',
      quizQuestions: [
        {
          question: 'If int x = 10; and int *p = &x;, what does *p give you?',
          options: [
            'The memory address of x',
            'The value 10 stored in x',
            'The number 0',
            'A syntax error',
          ],
          correctIndex: 1,
          explanation:
            'p stores the address of x, and *p follows that address to retrieve the value 10.',
        },
        {
          question: 'Which operator gets the memory address of a variable in C?',
          options: ['*', '%', '&', '#'],
          correctIndex: 2,
          explanation:
            'The ampersand (&) is the address-of operator in C.',
        },
        {
          question: 'What happens to score if *ptr = 92; runs when ptr = &score?',
          options: [
            'score stays 85',
            'score becomes 92',
            'ptr is deleted',
            'A new copy of score is made',
          ],
          correctIndex: 1,
          explanation:
            'Dereferencing ptr edits the exact memory location where score lives, changing score to 92.',
        },
      ],
      nextTopics: [
        'Arrays and Pointers in C',
        'Dynamic Memory Allocation',
        'Call by Reference in C',
      ],
      source: 'sample',
    },
    Intermediate: {
      title: 'Pointers in C',
      subject: 'Computer Science',
      difficulty: 'Intermediate',
      readTimeMinutes: 4,
      simpleDefinition:
        'In C, pointers provide typed indirection over virtual memory addresses, allowing pass-by-reference function calls, pointer arithmetic over contiguous arrays, and dynamic heap memory management.',
      whyItMatters:
        'Understanding indirection, stack frames, and heap allocation prevents memory leaks, dangling pointers, and segmentation faults in C/C++ systems.',
      realLifeAnalogy:
        'Instead of photocopying a 400-page textbook so a classmate can fix a typo on page 40, you give them the library shelf coordinates so both of you work on the exact same book.',
      stepByStep: [
        {
          stepTitle: 'Typed address representation',
          description:
            'Both int* and char* store machine addresses of identical byte width, but the pointee type tells the compiler how many bytes to read or write.',
        },
        {
          stepTitle: 'Scaled pointer arithmetic',
          description:
            'Incrementing ptr + 1 advances the address by sizeof(*ptr) bytes—4 bytes for a 32-bit int versus 1 byte for a char.',
        },
        {
          stepTitle: 'Simulating pass-by-reference',
          description:
            'Because C passes arguments by value, passing &var copies only the address so a callee function can mutate the caller’s stack variable.',
        },
        {
          stepTitle: 'Managing heap lifetimes',
          description:
            'malloc() returns a void* to dynamically allocated heap storage that persists across function returns until released via free().',
        },
      ],
      workedExample: {
        title: 'In-place swap using pointer parameters',
        description:
          'Passing addresses enables swap() to exchange two caller integers without returning a struct.',
        snippetLabel: 'C Pointer Swap',
        snippet: `void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int left = 4, right = 9;
swap(&left, &right); // left = 9, right = 4`,
      },
      keyPoints: [
        'Pointer arithmetic scales automatically by sizeof(*ptr).',
        'Array names decay into pointers to their first element (&arr[0]) in most expressions.',
        'Always initialize pointers (or set to NULL) before dereferencing.',
        'Never return the address of a local stack variable—its frame is destroyed on return.',
      ],
      shortRecap:
        'Pointers bridge stack functions, contiguous arrays, and dynamic heap memory through typed indirection and scaled address arithmetic.',
      quizQuestions: [
        {
          question:
            'If sizeof(int) is 4 bytes and int arr[5] starts at 0x1000, what address is (arr + 3)?',
          options: ['0x1003', '0x1004', '0x100C', '0x1012'],
          correctIndex: 2,
          explanation:
            '3 * 4 bytes = 12 bytes = 0xC in hexadecimal, so arr + 3 equals 0x100C.',
        },
        {
          question: 'What is a dangling pointer?',
          options: [
            'A pointer initialized to NULL',
            'A pointer still holding the address of freed or out-of-scope memory',
            'A pointer to a constant integer',
            'A pointer stored inside a struct',
          ],
          correctIndex: 1,
          explanation:
            'A dangling pointer references memory that has already been deallocated or whose stack frame has popped.',
        },
        {
          question: 'Which expression is equivalent to arr[i] for an array arr?',
          options: ['&(arr + i)', '*(arr + i)', '*arr + i', 'arr * i'],
          correctIndex: 1,
          explanation:
            'Array indexing arr[i] is defined in C as *(arr + i).',
        },
      ],
      nextTopics: [
        'Pointer to Pointer (**)',
        'Function Pointers in C',
        'Memory Leaks and Valgrind',
      ],
      source: 'sample',
    },
    Advanced: {
      title: 'Pointers in C',
      subject: 'Computer Science',
      difficulty: 'Advanced',
      readTimeMinutes: 5,
      simpleDefinition:
        'At the systems and compiler level, C pointers represent typed references into a flat virtual address space governed by alignment requirements, effective-type strict aliasing, pointer provenance, and cv-qualification rules.',
      whyItMatters:
        'Optimizing compilers aggressively rely on aliasing and undefined-behavior invariants to reorder loads, eliminate redundant reads, and emit SIMD instructions.',
      realLifeAnalogy:
        'A pointer behaves like a typed capability token into virtual memory: the MMU maps it to physical RAM pages while the compiler trusts your type and restrict contracts to schedule vector registers.',
      stepByStep: [
        {
          stepTitle: 'Strict aliasing and effective types',
          description:
            'Compilers assume pointers of unrelated types (such as int* and float*) do not alias the same address, except unsigned char* / char* byte views.',
        },
        {
          stepTitle: 'Qualifier placement with const',
          description:
            'const int *p forbids mutating the pointee through p, whereas int *const p makes the stored address immutable.',
        },
        {
          stepTitle: 'The restrict contract (C99)',
          description:
            'Qualifying pointer parameters with restrict guarantees non-overlapping access paths, unlocking loop vectorization without runtime alias checks.',
        },
        {
          stepTitle: 'Pointer provenance & alignment UB',
          description:
            'Out-of-bounds arithmetic beyond one-past-the-end or unaligned struct casts trigger undefined behavior even if the numeric virtual address looks valid.',
        },
      ],
      workedExample: {
        title: 'SIMD-friendly vector addition with restrict',
        description:
          'Marking pointers restrict lets the compiler vectorize reads and stores without worrying that out overlaps a or b.',
        snippetLabel: 'C99 Systems Code',
        snippet: `void vec_add(size_t n,
             const float *restrict a,
             const float *restrict b,
             float *restrict out) {
    for (size_t i = 0; i < n; ++i) {
        out[i] = a[i] + b[i];
    }
}`,
      },
      keyPoints: [
        'Use memcpy rather than pointer type-punning casts to preserve strict aliasing and alignment safety.',
        'Read C declarations inside-out/right-to-left to distinguish const int *p from int *const p.',
        'restrict enables register caching and SIMD auto-vectorization on disjoint buffers.',
        'Pointer provenance means two pointers with identical bit patterns can still differ semantically after object lifetime ends.',
      ],
      shortRecap:
        'Mastering C pointers at scale means honoring strict aliasing, alignment, provenance, and restrict semantics so hardware and compilers optimize safely.',
      quizQuestions: [
        {
          question:
            'Which declaration defines a mutable pointer to a read-only integer?',
          options: [
            'int *const p',
            'const int *p',
            'const int *const p',
            'int const *const p',
          ],
          correctIndex: 1,
          explanation:
            'const int *p declares a mutable pointer to an int that cannot be modified via p.',
        },
        {
          question:
            'Which pointer type is permitted by the C standard to inspect the raw bytes of any object?',
          options: ['void*', 'int*', 'unsigned char*', 'uint32_t*'],
          correctIndex: 2,
          explanation:
            'Character types (char, unsigned char) are exempt from strict aliasing so raw byte representations can be accessed.',
        },
        {
          question: 'What optimization does the C99 restrict keyword primarily enable?',
          options: [
            'Automatic garbage collection',
            'Bounds-checked array indexing',
            'Eliminating alias checks and enabling loop vectorization',
            'Thread-safe atomic writes',
          ],
          correctIndex: 2,
          explanation:
            'restrict tells the compiler no other pointer accesses that memory region in the scope, enabling safe reordering and SIMD vectorization.',
        },
      ],
      nextTopics: [
        'Strict Aliasing and Type Punning',
        'Virtual Memory & Page Tables',
        'Lock-Free Atomics in C11',
      ],
      source: 'sample',
    },
  },

  'Binary Search': {
    Beginner: {
      title: 'Binary Search',
      subject: 'Computer Science',
      difficulty: 'Beginner',
      readTimeMinutes: 3,
      simpleDefinition:
        'Binary Search is a fast method for finding a target item inside an already-sorted list by repeatedly checking the middle item and throwing away the half that cannot contain the answer.',
      whyItMatters:
        'Instead of checking one million items one by one, Binary Search finds any item—or confirms it is missing—in about 20 steps.',
      realLifeAnalogy:
        'When you look up a word in a paper dictionary, you open near the middle instead of starting on page 1. If your word comes later alphabetically, you ignore the entire first half and repeat.',
      stepByStep: [
        {
          stepTitle: 'Start with a sorted list',
          description:
            'Make sure items are arranged in order (smallest to largest or A to Z).',
        },
        {
          stepTitle: 'Check the middle element',
          description:
            'Pick the item halfway between your current start and end positions.',
        },
        {
          stepTitle: 'Discard half the list',
          description:
            'If your target matches the middle, stop! If it is smaller, search only the left half; if larger, search only the right half.',
        },
        {
          stepTitle: 'Repeat until found or empty',
          description:
            'Keep halving the active range until you hit the target or run out of elements.',
        },
      ],
      workedExample: {
        title: 'Finding 42 inside a sorted 7-number list',
        description:
          'It takes just 2 checks instead of scanning through 6 items from left to right.',
        snippetLabel: 'Step Trace',
        snippet: `Sorted List: [4, 9, 15, 23, 31, 42, 58]   Target: 42

Step 1: Middle is index 3 (value 23).
        42 > 23 -> Ignore left half, search [31, 42, 58].

Step 2: Middle of [31, 42, 58] is index 5 (value 42).
        42 == 42 -> Found at index 5!`,
      },
      keyPoints: [
        'Binary Search requires sorted data before it can run.',
        'Every comparison cuts the remaining search space in half.',
        'Much faster than checking items one by one (Linear Search) on large lists.',
        'Stops either when the target is found or when the search range becomes empty.',
      ],
      shortRecap:
        'Binary Search finds items in a sorted list rapidly by checking the middle and halving the search space each step.',
      quizQuestions: [
        {
          question: 'What must be true about a list before using Binary Search?',
          options: [
            'It must contain only even numbers',
            'It must be sorted in order',
            'It must have fewer than 10 items',
            'It must have no negative numbers',
          ],
          correctIndex: 1,
          explanation:
            'Sorting lets Binary Search know with certainty which half can be safely ignored.',
        },
        {
          question:
            'How much of the remaining list does Binary Search eliminate in each comparison?',
          options: ['One item', 'Half of the remaining items', 'A quarter', 'None'],
          correctIndex: 1,
          explanation:
            'Checking the midpoint eliminates roughly 50% of the remaining candidates every step.',
        },
        {
          question:
            'Roughly how many comparisons at most does Binary Search need for 16 sorted items?',
          options: ['16', '10', '4 to 5', '1'],
          correctIndex: 2,
          explanation:
            '16 -> 8 -> 4 -> 2 -> 1 takes at most 5 steps.',
        },
      ],
      nextTopics: [
        'Linear Search vs Binary Search',
        'Merge Sort',
        'Recursion Basics',
      ],
      source: 'sample',
    },
    Intermediate: {
      title: 'Binary Search',
      subject: 'Computer Science',
      difficulty: 'Intermediate',
      readTimeMinutes: 4,
      simpleDefinition:
        'Binary Search is a divide-and-conquer algorithm operating on monotonic ordered data in O(log n) worst-case time and O(1) auxiliary space when implemented iteratively.',
      whyItMatters:
        'Logarithmic scaling underpins database B-tree index lookups, standard library lower_bound queries, and competitive programming optimization problems.',
      realLifeAnalogy:
        'It functions like an optimal guessing strategy over a numbered range: every feedback answer ("too high" or "too low") cuts uncertainty by a factor of two.',
      stepByStep: [
        {
          stepTitle: 'Define inclusive search invariants',
          description:
            'Maintain bounds low = 0 and high = n - 1 representing the active interval [low, high].',
        },
        {
          stepTitle: 'Overflow-safe midpoint calculation',
          description:
            'Calculate mid = low + Math.floor((high - low) / 2) to prevent 32-bit integer overflow when low + high exceeds INT_MAX.',
        },
        {
          stepTitle: 'Narrow bounds strictly past mid',
          description:
            'Set low = mid + 1 or high = mid - 1 so the interval always shrinks by at least one element.',
        },
        {
          stepTitle: 'Terminate cleanly on empty range',
          description:
            'When low > high, the invariant guarantees target does not exist in the array, returning -1.',
        },
      ],
      workedExample: {
        title: 'Iterative TypeScript Binary Search',
        description:
          'Uses overflow-safe midpoint math and O(1) extra memory.',
        snippetLabel: 'TypeScript',
        snippet: `function binarySearch(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      },
      keyPoints: [
        'Worst-case and average-case time complexity: O(log n).',
        'Iterative space complexity: O(1); recursive space complexity: O(log n) stack frames.',
        'Use low + (high - low) / 2 to avoid signed integer overflow.',
        'Always advance past mid (mid + 1 / mid - 1) inside while (low <= high) loops to prevent infinite loops.',
      ],
      shortRecap:
        'Iterative Binary Search runs in O(log n) time and O(1) space by maintaining strict interval invariants and overflow-safe midpoints.',
      quizQuestions: [
        {
          question: 'What is the worst-case time complexity of Binary Search?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctIndex: 1,
          explanation:
            'Halving an n-element array each iteration takes at most log2(n) + 1 steps.',
        },
        {
          question: 'Why do engineers write low + Math.floor((high - low) / 2) instead of (low + high) / 2?',
          options: [
            'It sorts the array automatically',
            'It avoids integer overflow when low + high is very large',
            'It halves the runtime complexity',
            'It allows unsorted inputs',
          ],
          correctIndex: 1,
          explanation:
            'In fixed-width integer languages (C/Java), adding two large indices can overflow before dividing by 2.',
        },
        {
          question: 'What is the auxiliary space complexity of iterative Binary Search?',
          options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'],
          correctIndex: 2,
          explanation:
            'Iterative Binary Search only tracks a constant number of scalar index variables.',
        },
      ],
      nextTopics: [
        'Lower Bound & Upper Bound',
        'Binary Search on Answer',
        'Binary Search Trees',
      ],
      source: 'sample',
    },
    Advanced: {
      title: 'Binary Search',
      subject: 'Computer Science',
      difficulty: 'Advanced',
      readTimeMinutes: 5,
      simpleDefinition:
        'Binary Search generalizes beyond sorted arrays to bisecting any monotonic predicate P(x) over a discrete or continuous domain, using half-open [lo, hi) invariants for boundary convergence and cache-aware layouts in high-throughput systems.',
      whyItMatters:
        'Predicate bisection turns minimax optimization problems into O(log R * cost(P)) decisions, while branchless and Eytzinger memory layouts mitigate L1 cache misses and branch misprediction stalls.',
      realLifeAnalogy:
        'Rather than looking up a word, you are locating the exact phase-transition temperature where water turns to steam by testing a monotonic physical threshold.',
      stepByStep: [
        {
          stepTitle: 'Monotonic predicate abstraction',
          description:
            'Identify a boolean condition P(x) that transitions monotonically (false...false, true...true) across the candidate space.',
        },
        {
          stepTitle: 'Half-open [lo, hi) convergence',
          description:
            'Keep lo as the earliest possible true candidate and hi as an exclusive upper bound so while (lo < hi) converges cleanly to lo === hi.',
        },
        {
          stepTitle: 'Align rounding with bound updates',
          description:
            'When setting hi = mid on true, floor mid toward lo; when setting lo = mid on true, ceil mid toward hi to prevent 2-element stalls.',
        },
        {
          stepTitle: 'Microarchitectural considerations',
          description:
            'Standard binary search exhibits ~50% branch misprediction and strided cache misses; branchless cmov or Eytzinger BFS array layouts improve throughput.',
        },
      ],
      workedExample: {
        title: 'Half-open lower_bound predicate template',
        description:
          'Locates the first index x in [lo, hi) satisfying predicate(x) without off-by-one ambiguity.',
        snippetLabel: 'Predicate Bisection',
        snippet: `function firstTrue(lo: number, hi: number, pred: (x: number) => boolean): number {
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (pred(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
      },
      keyPoints: [
        'Any monotonic decision problem reduces to boundary bisection via P(x).',
        'Half-open [lo, hi) intervals eliminate separate post-loop answer tracking.',
        'Floating-point bisection should iterate a fixed step count (e.g., 80 iterations) rather than epsilon equality.',
        'Branchless conditional moves and cache-oblivious layouts beat textbook binary search on hot arrays.',
      ],
      shortRecap:
        'Generalizing binary search to monotonic predicates over half-open invariants solves boundary optimization cleanly while respecting CPU cache behavior.',
      quizQuestions: [
        {
          question:
            'In [lo, hi) bisection where pred(mid) sets hi = mid, why is floored mid safe from infinite loops?',
          options: [
            'Because mid is strictly less than hi whenever lo < hi, so hi = mid always shrinks the range',
            'Because lo always equals 0',
            'Because pred is monotonic downward',
            'Because hi starts at infinity',
          ],
          correctIndex: 0,
          explanation:
            'When lo < hi, floor((lo + hi)/2) satisfies lo <= mid < hi, guaranteeing strict interval shrinkage in both branches.',
        },
        {
          question: 'Why does standard binary search often stall modern CPUs on large arrays?',
          options: [
            'It uses recursion by default',
            'Unpredictable 50/50 branches cause pipeline flushes and poor spatial cache locality',
            'It requires O(n) extra RAM',
            'It cannot run on 64-bit CPUs',
          ],
          correctIndex: 1,
          explanation:
            'Each comparison is nearly maximally unpredictable (~50% taken), causing branch mispredictions alongside non-sequential memory jumps.',
        },
        {
          question:
            'What is the recommended termination strategy for continuous floating-point binary search?',
          options: [
            'while (lo !== hi)',
            'A fixed number of iterations (e.g., 60–100) for guaranteed precision without precision lock',
            'Checking mid % 2 === 0',
            'Sorting the floats first',
          ],
          correctIndex: 1,
          explanation:
            'IEEE-754 precision limits can make lo + eps === hi fail; fixed iteration loops converge reliably.',
        },
      ],
      nextTopics: [
        'Ternary Search on Unimodal Functions',
        'Fractional Cascading',
        'B-Trees & Page-Aligned Indexing',
      ],
      source: 'sample',
    },
  },

  'DBMS Normalization': {
    Beginner: {
      title: 'DBMS Normalization',
      subject: 'Databases & Systems',
      difficulty: 'Beginner',
      readTimeMinutes: 3,
      simpleDefinition:
        'DBMS Normalization is the process of organizing database tables into smaller, focused tables so data is stored in one clear place instead of being repeated over and over.',
      whyItMatters:
        'Without normalization, changing one phone number or course name requires editing dozens of duplicate rows—and missing even one row leaves messy, conflicting records.',
      realLifeAnalogy:
        'Instead of writing your full home address on every single homework paper all year, you write your address once on your school profile card and simply put your Student ID on each assignment.',
      stepByStep: [
        {
          stepTitle: 'Keep one value per cell (1NF)',
          description:
            'Avoid stuffing comma-separated lists like "Math, Physics" into a single table cell.',
        },
        {
          stepTitle: 'Split mixed topics into separate tables (2NF)',
          description:
            'Give Students, Courses, and Advisors their own dedicated tables instead of mashing them together.',
        },
        {
          stepTitle: 'Remove indirect repeats (3NF)',
          description:
            'If advisor details belong to an advisor, keep them in the Advisors table and link via an ID.',
        },
        {
          stepTitle: 'Connect tables with IDs',
          description:
            'Use unique IDs (Primary Keys and Foreign Keys) so tables stay cleanly linked without duplicating text.',
        },
      ],
      workedExample: {
        title: 'Cleaning up a messy student spreadsheet',
        description:
          'Separating Students and Advisors ensures an advisor’s email only needs to be updated in one place.',
        snippetLabel: 'Table Split',
        snippet: `Before (Messy):
| StudentID | Name | Courses        | AdvisorEmail     |
| 101       | Maya | Math, Physics  | prof@college.edu |

After (Normalized):
Students:    (101, "Maya", AdvisorID: 7)
Advisors:    (7, "prof@college.edu")
Enrollments: (101, "Math"), (101, "Physics")`,
      },
      keyPoints: [
        'Eliminates duplicate copies of the same information.',
        'Prevents update, insertion, and deletion errors.',
        'Stores one single value inside each table cell.',
        'Links separated tables cleanly using unique IDs.',
      ],
      shortRecap:
        'Normalization organizes tables cleanly so every piece of information lives in one place, preventing duplicates and update mistakes.',
      quizQuestions: [
        {
          question: 'What is the main purpose of DBMS Normalization?',
          options: [
            'To put every column into one giant table',
            'To reduce duplicate data and prevent update errors',
            'To delete old database backups',
            'To speed up Wi-Fi downloads',
          ],
          correctIndex: 1,
          explanation:
            'Normalization reduces redundancy and eliminates insertion, update, and deletion anomalies.',
        },
        {
          question: 'Which practice violates First Normal Form (1NF)?',
          options: [
            'Using an integer StudentID column',
            'Storing "Math, Art, Biology" inside a single cell',
            'Creating a separate Courses table',
            'Naming columns clearly',
          ],
          correctIndex: 1,
          explanation:
            '1NF requires atomic (single-valued) cells rather than multi-value lists.',
        },
        {
          question: 'How do normalized tables stay connected to one another?',
          options: [
            'By copying every row twice',
            'By using Primary Keys and Foreign Keys',
            'By storing JSON files in headers',
            'By sorting rows alphabetically',
          ],
          correctIndex: 1,
          explanation:
            'Foreign keys reference primary keys in related tables to connect records cleanly.',
        },
      ],
      nextTopics: [
        'Primary Keys & Foreign Keys',
        'SQL JOIN Operations',
        'Entity-Relationship Diagrams',
      ],
      source: 'sample',
    },
    Intermediate: {
      title: 'DBMS Normalization',
      subject: 'Databases & Systems',
      difficulty: 'Intermediate',
      readTimeMinutes: 4,
      simpleDefinition:
        'Normalization is a systematic schema decomposition technique grounded in functional dependencies (FDs) that eliminates insertion, update, and deletion anomalies while preserving lossless joins.',
      whyItMatters:
        'Well-normalized OLTP schemas enforce data integrity declaratively at the database engine level rather than relying on fragile application-side synchronization.',
      realLifeAnalogy:
        'Think of factoring an algebraic expression: pulling common repeated sub-expressions into separate named definitions keeps every equation consistent when one parameter changes.',
      stepByStep: [
        {
          stepTitle: 'First Normal Form (1NF)',
          description:
            'Ensure every attribute domain is atomic and every relation possesses a well-defined primary key.',
        },
        {
          stepTitle: 'Second Normal Form (2NF)',
          description:
            'Eliminate partial functional dependencies where a non-prime attribute depends on only part of a composite candidate key.',
        },
        {
          stepTitle: 'Third Normal Form (3NF)',
          description:
            'Eliminate transitive dependencies where a non-prime attribute determines another non-prime attribute.',
        },
        {
          stepTitle: 'Verify lossless-join decomposition',
          description:
            'Ensure joining decomposed tables R1 ⋈ R2 on their shared key attribute reconstructs the exact original relation without spurious rows.',
        },
      ],
      workedExample: {
        title: 'Decomposing a 2NF & 3NF violation',
        description:
          'Given OrderItems(OrderID, ProductID, ProductName, CategoryID, CategoryName) with composite key (OrderID, ProductID).',
        snippetLabel: '3NF Decomposition',
        snippet: `Violations:
- ProductID -> ProductName (partial dependency on composite key)
- CategoryID -> CategoryName (transitive dependency)

Normalized 3NF Schema:
OrderItems(OrderID, ProductID, Quantity)
Products(ProductID, ProductName, CategoryID)
Categories(CategoryID, CategoryName)`,
      },
      keyPoints: [
        '1NF enforces atomic scalar attributes and uniqueness.',
        '2NF removes partial dependencies on composite primary keys.',
        '3NF removes transitive dependencies ("the key, the whole key, and nothing but the key").',
        'Always verify decompositions satisfy the lossless-join property.',
      ],
      shortRecap:
        'Normalizing through 1NF, 2NF, and 3NF removes partial and transitive functional dependencies while guaranteeing lossless joins.',
      quizQuestions: [
        {
          question:
            'If StudentID -> DeptID and DeptID -> DeptBuilding in a Students table, which normal form is violated?',
          options: ['1NF', '2NF', '3NF', 'None'],
          correctIndex: 2,
          explanation:
            'DeptBuilding depends transitively on StudentID through non-key attribute DeptID, violating 3NF.',
        },
        {
          question:
            'When is a 1NF table with a single-attribute primary key automatically in 2NF?',
          options: [
            'Never',
            'Always, because a single attribute cannot have a proper subset partial dependency',
            'Only if it has fewer than 5 columns',
            'Only when using PostgreSQL',
          ],
          correctIndex: 1,
          explanation:
            'Partial dependencies require a composite candidate key of 2 or more attributes.',
        },
        {
          question: 'What defines a lossless-join decomposition of R into R1 and R2?',
          options: [
            'R1 and R2 have zero columns in common',
            'Joining R1 and R2 reproduces the exact original rows of R with no spurious tuples',
            'Every table has at least 3 indexes',
            'Null values are converted to zero',
          ],
          correctIndex: 1,
          explanation:
            'A lossless join guarantees R1 ⋈ R2 = R without inventing false combinations.',
        },
      ],
      nextTopics: [
        'Boyce-Codd Normal Form (BCNF)',
        'Functional Dependencies & Closure',
        'Denormalization for Analytics',
      ],
      source: 'sample',
    },
    Advanced: {
      title: 'DBMS Normalization',
      subject: 'Databases & Systems',
      difficulty: 'Advanced',
      readTimeMinutes: 5,
      simpleDefinition:
        'Formal relational schema design uses Armstrong’s axioms over functional dependencies (FDs) and multivalued dependencies (MVDs) to balance BCNF/4NF redundancy elimination against dependency preservation and OLTP/OLAP join overhead.',
      whyItMatters:
        'Understanding when BCNF sacrifices dependency preservation—and when analytical warehouses intentionally denormalize—separates textbook theory from high-scale database engineering.',
      realLifeAnalogy:
        'Relational normalization sits on an architectural trade-off frontier: pushing redundancy to absolute zero can scatter single-write constraints across multi-table joins.',
      stepByStep: [
        {
          stepTitle: 'BCNF invariant and preservation limits',
          description:
            'BCNF requires X to be a superkey for every nontrivial FD X -> Y. Unlike 3NF synthesis, BCNF decomposition cannot always preserve all FDs.',
        },
        {
          stepTitle: '4NF and Multivalued Dependencies',
          description:
            'When one entity owns two independent 1:N sets in the same table (A ->> B and A ->> C), 4NF splits them to prevent Cartesian row explosion.',
        },
        {
          stepTitle: 'Canonical cover & synthesis algorithm',
          description:
            'Computing a minimal canonical cover Fc lets Bernstein’s 3NF synthesis yield both lossless-join and dependency-preserving schemas in polynomial time.',
        },
        {
          stepTitle: 'Controlled OLAP denormalization',
          description:
            'Data warehouses (Star/Snowflake) intentionally re-introduce controlled redundancy to eliminate runtime joins during analytical scans.',
        },
      ],
      workedExample: {
        title: 'Classic non-dependency-preserving BCNF relation',
        description:
          'R(City, Street, Zip) with {(City, Street) -> Zip, Zip -> City} cannot satisfy BCNF while preserving (City, Street) -> Zip in one table.',
        snippetLabel: 'FD Analysis',
        snippet: `F = { (City, Street) -> Zip,  Zip -> City }
Candidate Keys: {City, Street}, {Street, Zip}

BCNF Decomposition:
  R1(Zip, City)
  R2(Zip, Street)

Trade-off: Lossless join holds, but checking (City, Street) -> Zip
requires a join across R1 and R2 on writes; 3NF keeps R intact.`,
      },
      keyPoints: [
        '3NF always supports both lossless-join and dependency-preserving decomposition.',
        'BCNF eliminates all FD-caused redundancy but may forfeit dependency preservation.',
        '4NF addresses multivalued dependencies (MVDs) beyond BCNF.',
        'OLAP systems selectively denormalize normalized OLTP sources for predictable scan throughput.',
      ],
      shortRecap:
        'Advanced schema design weighs 3NF dependency preservation against BCNF/4NF purity and workload-driven denormalization.',
      quizQuestions: [
        {
          question:
            'Which guarantee is always achievable by 3NF synthesis but not always by BCNF decomposition?',
          options: [
            'Lossless-join decomposition',
            'Dependency preservation',
            'Atomic attribute domains',
            'Primary key uniqueness',
          ],
          correctIndex: 1,
          explanation:
            'Lossless joins hold for both, whereas dependency preservation is guaranteed for 3NF but not always for BCNF.',
        },
        {
          question: 'Which anomaly does Fourth Normal Form (4NF) eliminate beyond BCNF?',
          options: [
            'Partial composite-key dependencies',
            'Cartesian redundancy from independent multivalued dependencies (MVDs)',
            'Missing foreign key indexes',
            'Integer overflow in sequences',
          ],
          correctIndex: 1,
          explanation:
            '4NF decomposes independent 1-to-many multivalued dependencies stored together.',
        },
        {
          question: 'Why do analytical data warehouses often denormalize 3NF schemas?',
          options: [
            'SQL does not support joins in warehouses',
            'To reduce expensive multi-table joins across massive read-heavy analytical scans',
            'To enforce stricter write locks',
            'Because 3NF cannot store numbers',
          ],
          correctIndex: 1,
          explanation:
            'Read-heavy OLAP workloads trade storage space and ETL complexity for faster scan performance.',
        },
      ],
      nextTopics: [
        'Armstrong’s Axioms & Canonical Cover',
        '5NF Join Dependencies',
        'OLTP vs OLAP Modeling',
      ],
      source: 'sample',
    },
  },

  'Artificial Intelligence': {
    Beginner: {
      title: 'Artificial Intelligence',
      subject: 'Artificial Intelligence',
      difficulty: 'Beginner',
      readTimeMinutes: 3,
      simpleDefinition:
        'Artificial Intelligence (AI) is computer software designed to perform tasks that usually need human intelligence—such as recognizing photos, understanding speech, translating languages, and making decisions.',
      whyItMatters:
        'AI powers everyday tools from medical scan screening and email spam filters to voice assistants, navigation apps, and personalized study aids.',
      realLifeAnalogy:
        'Traditional coding is like following a strict cooking recipe step by step. Modern AI is more like learning to cook by tasting hundreds of dishes and noticing which ingredients create great flavors.',
      stepByStep: [
        {
          stepTitle: 'Collect real examples (Data)',
          description:
            'Gather thousands of examples—such as labeled photos of cats and dogs, or emails marked as spam.',
        },
        {
          stepTitle: 'Spot hidden patterns (Training)',
          description:
            'An AI model studies those examples over and over to learn clues that separate one category from another.',
        },
        {
          stepTitle: 'Make predictions on new cases',
          description:
            'When shown a brand-new photo or email, the AI uses those learned patterns to make its best guess.',
        },
        {
          stepTitle: 'Test and improve',
          description:
            'Developers check mistakes on test examples and adjust the data or model to make it more accurate.',
        },
      ],
      workedExample: {
        title: 'How an AI email spam filter protects your inbox',
        description:
          'Instead of programmers manually typing every suspicious phrase forever, the AI learns spam clues automatically.',
        snippetLabel: 'AI Pipeline',
        snippet: `1. Training Data:  10,000 emails labeled "Spam" or "Inbox"
2. Pattern Study:  Model learns clues (unusual links, urgent wording)
3. New Email:      Scores 94% chance of being Spam
4. Action:         Automatically moves it out of your main inbox`,
      },
      keyPoints: [
        'Machine Learning lets computers learn patterns from examples instead of fixed rules.',
        'AI excels at narrow tasks like vision, translation, and text summarization.',
        'AI does not have human feelings or consciousness—it calculates probabilities.',
        'Better, fairer training data leads to better AI results.',
      ],
      shortRecap:
        'AI teaches computers to recognize patterns from data so they can assist with language, vision, and decision-making tasks.',
      quizQuestions: [
        {
          question: 'How does Machine Learning differ from traditional programming?',
          options: [
            'It does not run on computers',
            'It learns patterns from example data instead of relying only on hand-written rules',
            'It never needs electricity',
            'It always predicts with 100% accuracy',
          ],
          correctIndex: 1,
          explanation:
            'Machine Learning infers decision patterns from data rather than following only explicit if-else rules.',
        },
        {
          question: 'What is "Narrow AI"?',
          options: [
            'AI that works only on tiny screens',
            'AI trained to do specific tasks well, like chess or translation',
            'Human-level general consciousness',
            'A hardware cable',
          ],
          correctIndex: 1,
          explanation:
            'Current AI systems are Narrow AI—specialized for specific tasks rather than general human reasoning across everything.',
        },
        {
          question: 'Why does training data quality matter so much in AI?',
          options: [
            'AI learns its patterns directly from the examples it sees',
            'It changes monitor brightness',
            'It makes CPUs physically larger',
            'It replaces the internet',
          ],
          correctIndex: 0,
          explanation:
            'If training examples are noisy, incomplete, or biased, the model’s predictions reflect those flaws.',
        },
      ],
      nextTopics: [
        'Machine Learning vs Deep Learning',
        'Neural Networks Explained',
        'AI Ethics and Bias',
      ],
      source: 'sample',
    },
    Intermediate: {
      title: 'Artificial Intelligence',
      subject: 'Artificial Intelligence',
      difficulty: 'Intermediate',
      readTimeMinutes: 4,
      simpleDefinition:
        'Artificial Intelligence combines classical search and logical reasoning with statistical Machine Learning, Deep Neural Networks, and optimization algorithms to build rational agents that map observations to accurate predictions or actions.',
      whyItMatters:
        'Understanding model training, loss functions, and generalization prevents common engineering pitfalls like data leakage and overfitting.',
      realLifeAnalogy:
        'Symbolic AI resembles a chess grandmaster calculating explicit move trees, whereas neural networks resemble practiced visual intuition honed through thousands of labeled examples.',
      stepByStep: [
        {
          stepTitle: 'Choose a learning paradigm',
          description:
            'Supervised learning predicts known labels; unsupervised learning discovers latent clusters; reinforcement learning maximizes cumulative environment rewards.',
        },
        {
          stepTitle: 'Forward pass & loss computation',
          description:
            'A neural network transforms inputs through weighted layers and measures prediction error with a loss function (such as Cross-Entropy or MSE).',
        },
        {
          stepTitle: 'Backpropagation & gradient descent',
          description:
            'Automatic differentiation computes parameter gradients so the optimizer steps weights downhill to reduce loss.',
        },
        {
          stepTitle: 'Validate generalization',
          description:
            'Evaluating on held-out validation and test splits verifies the model learned general features rather than memorizing training noise.',
        },
      ],
      workedExample: {
        title: 'Standard supervised training step',
        description:
          'Every neural network epoch repeats forward inference, loss calculation, backpropagation, and weight update.',
        snippetLabel: 'Training Pseudocode',
        snippet: `y_hat = model(x, weights)                 // 1. Forward pass
loss  = cross_entropy(y_true, y_hat)      // 2. Measure error
grads = backward(loss, weights)           // 3. Backpropagation
weights = weights - lr * grads            // 4. Gradient descent step`,
      },
      keyPoints: [
        'Supervised, unsupervised, and reinforcement learning solve distinct problem structures.',
        'Backpropagation applies the chain rule to compute gradients across layers.',
        'Overfitting occurs when training error drops while validation error rises.',
        'Train/validation/test splits safeguard unbiased evaluation.',
      ],
      shortRecap:
        'Modern AI trains parameterized models via gradient-based loss minimization while guarding generalization with held-out evaluation splits.',
      quizQuestions: [
        {
          question:
            'Which paradigm trains an agent using rewards and penalties from interacting with an environment?',
          options: [
            'Supervised Learning',
            'Reinforcement Learning',
            'K-Means Clustering',
            'Linear Regression',
          ],
          correctIndex: 1,
          explanation:
            'Reinforcement Learning optimizes sequential policies using environment reward signals.',
        },
        {
          question:
            'What does high training accuracy paired with poor test accuracy indicate?',
          options: [
            'Underfitting',
            'Overfitting',
            'Perfect generalization',
            'Zero learning rate',
          ],
          correctIndex: 1,
          explanation:
            'Overfitting means the model memorized training noise instead of generalizable patterns.',
        },
        {
          question: 'What is the role of backpropagation during neural network training?',
          options: [
            'Deleting unused layers',
            'Computing loss gradients with respect to each weight using the chain rule',
            'Compressing JPEG images',
            'Encrypting model weights',
          ],
          correctIndex: 1,
          explanation:
            'Backpropagation computes parameter gradients so gradient descent knows how to adjust each weight.',
        },
      ],
      nextTopics: [
        'Backpropagation & Gradient Descent',
        'Transformer Self-Attention',
        'Bias-Variance Tradeoff',
      ],
      source: 'sample',
    },
    Advanced: {
      title: 'Artificial Intelligence',
      subject: 'Artificial Intelligence',
      difficulty: 'Advanced',
      readTimeMinutes: 5,
      simpleDefinition:
        'Contemporary AI unifies decision-theoretic rational agency with large-scale self-supervised representation learning, Transformer self-attention architectures, and post-training alignment objectives (SFT, RLHF, DPO).',
      whyItMatters:
        'Architecting production AI systems requires balancing representation scaling laws, attention compute complexity, retrieval grounding, and uncertainty calibration.',
      realLifeAnalogy:
        'Pretraining constructs a compressed geometric manifold of human knowledge in high-dimensional vector space, while alignment and inference-time search steer trajectories along useful reasoning paths.',
      stepByStep: [
        {
          stepTitle: 'Scaled Dot-Product Self-Attention',
          description:
            'Transformers compute parallel pairwise token interactions via Attention(Q, K, V) = softmax(QK^T / sqrt(d_k))V without sequential recurrent bottlenecks.',
        },
        {
          stepTitle: 'Self-supervised pretraining',
          description:
            'Autoregressive next-token prediction across massive corpora learns broad syntactic, semantic, and world representations governed by empirical scaling laws.',
        },
        {
          stepTitle: 'Post-training alignment (SFT & RLHF/DPO)',
          description:
            'Supervised fine-tuning and preference optimization align raw conditional likelihood models with instruction-following and safety constraints.',
        },
        {
          stepTitle: 'Grounding & test-time compute',
          description:
            'Retrieval-augmented generation (RAG), tool use, and structured reasoning traces mitigate parametric hallucinations.',
        },
      ],
      workedExample: {
        title: 'Scaled Dot-Product Attention formulation',
        description:
          'Scaling dot products by 1/sqrt(d_k) keeps variance bounded so softmax gradients do not vanish.',
        snippetLabel: 'Transformer Attention',
        snippet: `Q = X * W_q,   K = X * W_k,   V = X * W_v

Scores(Q, K) = (Q * K^T) / sqrt(d_k)
Attention(Q, K, V) = softmax(Scores + CausalMask) * V`,
      },
      keyPoints: [
        'Self-attention trades O(N^2) sequence memory/compute for full parallelizability.',
        'Scaling by sqrt(d_k) stabilizes softmax gradient flow at high dimensions.',
        'Likelihood pretraining alone does not guarantee factual calibration without grounding.',
        'Alignment pairs SFT with preference optimization (RLHF/DPO) and tool verification.',
      ],
      shortRecap:
        'Modern foundation-model AI combines parallel Transformer representation learning with preference alignment and grounded tool/retrieval verification.',
      quizQuestions: [
        {
          question:
            'Why is QK^T divided by sqrt(d_k) inside Scaled Dot-Product Attention?',
          options: [
            'To reduce sequence length by half',
            'To keep dot-product variance near 1 and avoid tiny softmax gradients',
            'To convert tensors into integers',
            'To eliminate positional embeddings',
          ],
          correctIndex: 1,
          explanation:
            'Large dot products push softmax into saturated tails with vanishing gradients; 1/sqrt(d_k) keeps variance normalized.',
        },
        {
          question:
            'What is the time and memory complexity of standard dense self-attention over sequence length N?',
          options: ['O(1)', 'O(N)', 'O(N log N)', 'O(N^2)'],
          correctIndex: 3,
          explanation:
            'Computing pairwise interactions between all N query and N key tokens scales quadratically as O(N^2).',
        },
        {
          question:
            'Why do production LLM systems pair models with Retrieval-Augmented Generation (RAG) or tools?',
          options: [
            'To increase parameter count at runtime',
            'To ground claims in verifiable external facts and reduce parametric hallucinations',
            'To disable tokenization',
            'To skip gradient descent during pretraining',
          ],
          correctIndex: 1,
          explanation:
            'Likelihood training does not inherently verify dynamic or specialized facts; grounding injects authoritative context.',
        },
      ],
      nextTopics: [
        'Transformer Architecture Deep Dive',
        'Reinforcement Learning from Human Feedback',
        'Retrieval-Augmented Generation',
      ],
      source: 'sample',
    },
  },
};

export function findSampleExplanation(
  topic: string,
  difficulty: DifficultyLevel,
): ConceptExplanation | null {
  const normalized = topic.trim().toLowerCase();
  const matchedKey = Object.keys(SAMPLE_EXPLANATIONS).find(
    (key) => key.toLowerCase() === normalized,
  );
  if (!matchedKey) return null;
  return SAMPLE_EXPLANATIONS[matchedKey][difficulty];
}
