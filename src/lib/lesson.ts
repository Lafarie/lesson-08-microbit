export type HwId =
  | "leds"
  | "btna"
  | "btnb"
  | "processor"
  | "usb"
  | "pins"
  | "accel"
  | "compass"
  | "mic"
  | "speaker"
  | "touchlogo";

export interface HwInfo {
  id: HwId;
  number: number;
  title: string;
  short: string;
  side: "front" | "back";
  v2: boolean;
  loc: string;
  desc: string;
  ex: string;
}

export interface StepMeta {
  index: number;
  short: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  minutes: number;
  speech: string;
  callouts?: string[];
}

export const STEPS: StepMeta[] = [
  {
    index: 1,
    short: "Welcome",
    eyebrow: "Module 2 · Physical Computing",
    title: "Meet the micro:bit",
    subtitle: "Your first pocket-sized programmable computer.",
    minutes: 5,
    speech:
      "Welcome to Lesson 8, Meet the micro:bit. Today you will explore a real pocket computer, program 25 LED lights, and build your Digital Greeting Card.",
  },
  {
    index: 2,
    short: "Scratch Recap",
    eyebrow: "Warm-up",
    title: "Remember your Scratch superpowers",
    subtitle: "Match each coding concept to what it does before moving to real hardware.",
    minutes: 5,
    speech:
      "You already know how to give instructions to a computer in Scratch. Match each coding concept to its meaning.",
  },
  {
    index: 3,
    short: "What is micro:bit",
    eyebrow: "Concept",
    title: "What is a micro:bit?",
    subtitle: "Half the size of a credit card, packed with lights, buttons, and sensors.",
    minutes: 5,
    speech:
      "The BBC micro:bit is a small programmable computer. Physical computing means using code to control real-world electronic devices.",
  },
  {
    index: 4,
    short: "Input to Output",
    eyebrow: "How computers work",
    title: "Input → Processing → Output",
    subtitle: "Sort each micro:bit example into the right stage.",
    minutes: 5,
    speech:
      "Every computer works in three simple steps: input, processing, and output. Sort each example into the right stage.",
  },
  {
    index: 5,
    short: "Hardware Map",
    eyebrow: "Inspect in 3D",
    title: "Explore the micro:bit hardware",
    subtitle: "Select any part to rotate the 3D board and highlight where it lives.",
    minutes: 15,
    speech:
      "Click any component to inspect it on the 3D board. Both V1 and V2 have the LED display, buttons A and B, processor, USB port, pins, accelerometer, and compass. V2 adds a microphone, speaker, and touch-sensitive logo.",
  },
  {
    index: 6,
    short: "5×5 LED Lab",
    eyebrow: "Hands-on lab",
    title: "The magic 5×5 LED display",
    subtitle: "Click directly on the 3D LED lights or try a preset pattern.",
    minutes: 8,
    speech:
      "An LED is a tiny light emitting diode. Click the squares right on the 3D board to turn each of the 25 lights on or off, or try a preset shape.",
  },
  {
    index: 7,
    short: "MakeCode",
    eyebrow: "Editor tour",
    title: "Meet Microsoft MakeCode",
    subtitle: "Identify the Simulator, Blocks Toolbox, and Workspace.",
    minutes: 10,
    speech:
      "Microsoft MakeCode is the free block-based editor for micro:bit. Click each zone on the diagram to answer the three quick checks.",
  },
  {
    index: 8,
    short: "Show a Heart",
    eyebrow: "First program",
    title: "Make your micro:bit show a heart",
    subtitle: "Snap show icon inside on start and watch it light up.",
    minutes: 6,
    speech:
      "Open MakeCode, create a new project named My First micro:bit, and snap show icon Heart inside the blue on start block.",
  },
  {
    index: 9,
    short: "Smile Challenge",
    eyebrow: "Swap icons",
    title: "Make your micro:bit smile",
    subtitle: "Same block structure, new output. Heart first, Happy second.",
    minutes: 5,
    speech:
      "Switch the dropdown inside show icon from Heart to Happy. Test Heart first, then Smiley Face on the 3D board.",
  },
  {
    index: 10,
    short: "Say Hello",
    eyebrow: "Scrolling text",
    title: "Make your micro:bit say hello",
    subtitle: "Scroll any short word across the 5×5 LED grid one letter at a time.",
    minutes: 6,
    speech:
      "Use the show string block to scroll letters across the 5 by 5 display. Type a word up to 10 letters and press Scroll Message.",
  },
  {
    index: 11,
    short: "Greeting Card",
    eyebrow: "Main project",
    title: "Digital Greeting Card",
    subtitle: "Combine two icons, 1000 ms pauses, and your scrolling greeting.",
    minutes: 12,
    speech:
      "Combine show icon, pause for 1000 milliseconds, a second icon, another pause, and show string to build your Digital Greeting Card.",
  },
  {
    index: 12,
    short: "Download .hex",
    eyebrow: "Real hardware",
    title: "Download and test your program",
    subtitle: "Connect a USB data cable and copy the .hex file onto the MICROBIT drive.",
    minutes: 5,
    speech:
      "Connect your micro:bit with a data-capable USB cable, click Download in MakeCode, and copy the hex file onto the MICROBIT drive.",
  },
  {
    index: 13,
    short: "Quiz & Reflect",
    eyebrow: "Check understanding",
    title: "Test your knowledge and reflect",
    subtitle: "Answer all 10 questions and jot down your inventor notes.",
    minutes: 8,
    speech:
      "Answer all 10 questions to check your score, then record your reflection notes.",
  },
  {
    index: 14,
    short: "Complete",
    eyebrow: "Mission complete",
    title: "Congratulations, young inventor",
    subtitle: "Review your badges and print your Lesson 08 certificate.",
    minutes: 5,
    speech:
      "Congratulations! You completed Lesson 8, Meet the micro:bit. Check your unlocked badges and print your certificate.",
  },
];

export const TOTAL_MINUTES = STEPS.reduce((sum, s) => sum + s.minutes, 0);

export const PATTERNS = {
  heart: [
    0, 1, 0, 1, 0,
    1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
    0, 1, 1, 1, 0,
    0, 0, 1, 0, 0,
  ],
  happy: [
    0, 1, 0, 1, 0,
    0, 1, 0, 1, 0,
    0, 0, 0, 0, 0,
    1, 0, 0, 0, 1,
    0, 1, 1, 1, 0,
  ],
  arrow: [
    0, 0, 1, 0, 0,
    0, 1, 1, 1, 0,
    1, 0, 1, 0, 1,
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
  ],
  letterA: [
    0, 1, 1, 1, 0,
    1, 0, 0, 0, 1,
    1, 1, 1, 1, 1,
    1, 0, 0, 0, 1,
    1, 0, 0, 0, 1,
  ],
  star: [
    0, 0, 1, 0, 0,
    1, 1, 1, 1, 1,
    0, 1, 1, 1, 0,
    1, 1, 0, 1, 1,
    0, 0, 0, 0, 0,
  ],
} as const;

export type PatternKey = keyof typeof PATTERNS;

export const FONT5: Record<string, number[]> = {
  A: [0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1],
  B: [1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0],
  C: [0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1],
  D: [1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0],
  E: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1],
  F: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0],
  G: [0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1],
  H: [1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1],
  I: [1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1],
  J: [0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0],
  K: [1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
  L: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1],
  M: [1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1],
  N: [1, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1],
  O: [0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0],
  P: [1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0],
  Q: [0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1],
  R: [1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1],
  S: [0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0],
  T: [1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
  U: [1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0],
  V: [1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0],
  W: [1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1],
  X: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1],
  Y: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
  Z: [1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1],
  "!": [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
  " ": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

export function buildScrollColumns(text: string): number[][] {
  const padded = (text.trim() || "HELLO") + " ";
  const cols: number[][] = [];
  for (const ch of padded.toUpperCase()) {
    const g = FONT5[ch] ?? FONT5[" "];
    for (let c = 0; c < 5; c++) {
      cols.push([g[c], g[5 + c], g[10 + c], g[15 + c], g[20 + c]]);
    }
    cols.push([0, 0, 0, 0, 0]);
  }
  return cols;
}

export const HW_LIST: HwInfo[] = [
  {
    id: "leds",
    number: 1,
    title: "5 × 5 LED Display",
    short: "LED Display",
    side: "front",
    v2: false,
    loc: "Right in the centre of the front of the micro:bit.",
    desc: "25 tiny red lights (LEDs) arranged in 5 rows and 5 columns that display pictures, numbers, and scrolling words.",
    ex: "Showing a glowing heart or greeting message!",
  },
  {
    id: "btna",
    number: 2,
    title: "Button A",
    short: "Button A",
    side: "front",
    v2: false,
    loc: "On the left side of the front of the micro:bit.",
    desc: "A push button that acts as an input when pressed by your finger.",
    ex: "Pressing Button A to start a message or select an option.",
  },
  {
    id: "btnb",
    number: 3,
    title: "Button B",
    short: "Button B",
    side: "front",
    v2: false,
    loc: "On the right side of the front of the micro:bit.",
    desc: "A second push button that gives your programs another input option.",
    ex: "Pressing Button B to switch to a different picture.",
  },
  {
    id: "processor",
    number: 4,
    title: "Processor",
    short: "Processor",
    side: "back",
    v2: false,
    loc: "On the back of the micro:bit.",
    desc: "The tiny brain of the micro:bit that reads and runs your MakeCode instructions.",
    ex: "Running your Digital Greeting Card steps in order.",
  },
  {
    id: "usb",
    number: 5,
    title: "USB Connection",
    short: "USB Port",
    side: "back",
    v2: false,
    loc: "At the top edge on the back of the micro:bit.",
    desc: "Connects the micro:bit to your computer with a USB data cable to transfer programs and supply power.",
    ex: "Copying your downloaded .hex file onto the micro:bit.",
  },
  {
    id: "pins",
    number: 6,
    title: "Edge Connector Pins",
    short: "Edge Pins",
    side: "front",
    v2: false,
    loc: "The gold strip along the bottom edge (0, 1, 2, 3V, GND).",
    desc: "Metal connectors used to attach wires, crocodile clips, lights, buzzers, or motors.",
    ex: "Connecting headphones or an external LED light.",
  },
  {
    id: "accel",
    number: 7,
    title: "Accelerometer",
    short: "Accelerometer",
    side: "back",
    v2: false,
    loc: "On the back of the micro:bit.",
    desc: "A motion sensor that detects shaking, tilting, and movement.",
    ex: "Detecting when you shake the micro:bit like a dice.",
  },
  {
    id: "compass",
    number: 8,
    title: "Compass",
    short: "Compass",
    side: "back",
    v2: false,
    loc: "On the back of the micro:bit.",
    desc: "A magnetic sensor that detects Earth's magnetic field to find North.",
    ex: "Building a pocket digital compass.",
  },
  {
    id: "mic",
    number: 9,
    title: "Microphone",
    short: "Microphone",
    side: "front",
    v2: true,
    loc: "Near the top of the front on micro:bit V2 boards.",
    desc: "Listens to sound levels around the micro:bit (available on V2 only).",
    ex: "Lighting up LEDs when you clap your hands!",
  },
  {
    id: "speaker",
    number: 10,
    title: "Speaker",
    short: "Speaker",
    side: "back",
    v2: true,
    loc: "On the back of micro:bit V2 boards.",
    desc: "Plays beeps, melodies, and sound effects directly from the board (available on V2 only).",
    ex: "Playing a happy chime when your greeting card starts.",
  },
  {
    id: "touchlogo",
    number: 11,
    title: "Touch-Sensitive Logo",
    short: "Touch Logo",
    side: "front",
    v2: true,
    loc: "The gold micro:bit logo at the top front on V2 boards.",
    desc: "Acts like an extra touch button when you tap it with your finger (available on V2 only).",
    ex: "Tapping the gold logo to replay a greeting.",
  },
];

export const HW_MAP: Record<HwId, HwInfo> = Object.fromEntries(
  HW_LIST.map((h) => [h.id, h])
) as Record<HwId, HwInfo>;

export const SCRATCH_MATCH_ITEMS = [
  { concept: "Event", ans: "Starts an action" },
  { concept: "Loop", ans: "Repeats instructions" },
  { concept: "Condition", ans: "Makes a decision" },
  { concept: "Variable", ans: "Stores information" },
  { concept: "Sequence", ans: "Instructions in order" },
];

export const SCRATCH_MEANINGS = [
  "Starts an action",
  "Repeats instructions",
  "Makes a decision",
  "Stores information",
  "Instructions in order",
];

export const IPO_ITEMS = [
  { label: "Pressing Button A", ans: "Input" },
  { label: "The computer following code instructions", ans: "Processing" },
  { label: "Showing a heart on the LED screen", ans: "Output" },
];

export const MC_TARGETS = [
  {
    key: "sim" as const,
    prompt: "Check 1 of 3: Click the zone where your virtual micro:bit tests your program.",
  },
  {
    key: "tool" as const,
    prompt: "Check 2 of 3: Click the zone holding coloured block categories (Basic, Input, LED).",
  },
  {
    key: "work" as const,
    prompt: "Check 3 of 3: Click the big area where you drag and snap blocks together.",
  },
];

export const QUIZ_DATA = [
  {
    q: "1. Which three features were added to micro:bit V2 that are NOT on micro:bit V1?",
    opts: [
      "Microphone, speaker, and touch-sensitive gold logo",
      "5×5 LED display, Button A, and Button B",
      "Micro-USB port, reset button, and battery socket",
      "Accelerometer, compass, and edge connector pins",
    ],
    ans: 0,
    fb: "Both V1 and V2 share LEDs, buttons, pins, USB, accelerometer, and compass. V2 adds the microphone, speaker, and touch-sensitive logo.",
  },
  {
    q: "2. You press Button A, the processor follows your blocks, and a Heart appears on the LEDs. Which order is that?",
    opts: [
      "Output → Processing → Input",
      "Input → Processing → Output",
      "Processing → Input → Output",
      "Input → Output → Processing",
    ],
    ans: 1,
    fb: "Pressing a button is the Input, running your code is Processing, and lighting up the LED Heart is the Output.",
  },
  {
    q: "3. Which built-in sensor detects shaking or tilting (for example, in a step counter or dice project)?",
    opts: [
      "Compass",
      "Edge connector pins",
      "Accelerometer",
      "Microphone",
    ],
    ans: 2,
    fb: "The accelerometer detects motion, tilt, and shaking. The compass detects magnetic direction (North).",
  },
  {
    q: "4. In Microsoft MakeCode, what is the main difference between the Blocks Toolbox and the Workspace?",
    opts: [
      "The Toolbox runs your code; the Workspace holds your saved files",
      "The Toolbox stores coloured block categories; the Workspace is where you snap blocks together",
      "The Toolbox connects to USB; the Workspace shows the virtual micro:bit",
      "They are two names for the same virtual micro:bit screen",
    ],
    ans: 1,
    fb: "You pick blocks from categories (like Basic) in the Toolbox, snap them in the Workspace, and test them in the Simulator.",
  },
  {
    q: '5. What happens if you drag a "show icon" block into the Workspace, OUTSIDE of the "on start" block?',
    opts: [
      "It runs twice as fast when the micro:bit turns on",
      "It automatically moves to the top of the program",
      "It will not run when the micro:bit starts until snapped inside an event block",
      "It scrolls across the screen instead of showing a picture",
    ],
    ans: 2,
    fb: 'Code only runs when placed inside an event block like "on start". Loose blocks in the Workspace are skipped.',
  },
  {
    q: '6. How does "show icon" differ from "show string" inside the blue Basic category?',
    opts: [
      '"show icon" displays one fixed 5×5 picture; "show string" scrolls text one letter at a time',
      '"show icon" only works on V2; "show string" works on V1 and V2',
      '"show icon" pauses for 1 second automatically; "show string" loops forever',
      '"show icon" plays a sound; "show string" flashes the back LED',
    ],
    ans: 0,
    fb: 'A 5×5 grid fits one icon at once, so "show string" scrolls letters across the 25 LEDs one after another.',
  },
  {
    q: '7. In your Digital Greeting Card (Heart → pause (ms) 1000 → Happy), what does 1000 do?',
    opts: [
      "Repeats the Heart icon 1,000 times",
      "Waits 1 second before showing the Happy icon",
      "Sets the LED brightness to 1,000",
      "Waits 10 seconds before scrolling HELLO",
    ],
    ans: 1,
    fb: "Milliseconds (ms) are thousandths of a second, so 1000 ms equals exactly 1 second.",
  },
  {
    q: "8. Why must you use a specific type of micro-USB cable to transfer a .hex file from a computer?",
    opts: [
      "It must be a data-capable USB cable, not a charge-only cable",
      "It must be plugged into the gold 3V and GND pins",
      "Only cables longer than 2 metres carry .hex files",
      "The cable has to be unplugged while clicking Download",
    ],
    ans: 0,
    fb: "Some charging cables only carry power wires, so the computer will not show the MICROBIT drive unless the cable carries data.",
  },
  {
    q: "9. What are the five large gold edge connector pads along the bottom of the micro:bit used for?",
    opts: [
      "Resetting the board when your program freezes",
      "Attaching wires, crocodile clips, external LEDs, buzzers, or motors",
      "Cooling down the processor chip",
      "Storing your downloaded .hex file permanently",
    ],
    ans: 1,
    fb: "The gold pads labeled 0, 1, 2, 3V, and GND let you connect external circuits and components.",
  },
  {
    q: "10. Your updated Greeting Card works in the MakeCode simulator, but the physical micro:bit still shows your old message. What should you do?",
    opts: [
      "Flip the micro:bit upside down so the compass resets",
      "Wait 10 minutes for the old program to erase itself",
      "Download the newest .hex file and copy it onto the MICROBIT drive again",
      "Change your pause (ms) block from 1000 to 5000",
    ],
    ans: 2,
    fb: "The micro:bit only updates after you download the latest .hex file and transfer it onto the MICROBIT drive.",
  },
];

export const INSTRUCTOR_CHECKLIST = [
  "Can explain what a micro:bit is",
  "Can explain physical computing in simple words",
  "Can identify key hardware components (and V1 vs V2 differences)",
  "Can navigate MakeCode Simulator, Toolbox, and Workspace",
  "Can build a program with on start, show icon, pause, and show string",
  "Completed the Digital Greeting Card project",
];

export const SCHEDULE_ROWS = [
  ["Welcome and Scratch recap", "10 min"],
  ["Introduction to micro:bit", "10 min"],
  ["Hardware exploration", "15 min"],
  ["MakeCode introduction", "15 min"],
  ["First programs", "15 min"],
  ["Digital Greeting Card project", "15 min"],
  ["Quiz and reflection", "10 min"],
];

export const TROUBLESHOOT_ROWS = [
  [
    "Device not detected",
    "Unplug and reconnect the USB cable firmly, or try a different USB port on the computer.",
  ],
  [
    "Incorrect USB cable",
    "Swap to a USB cable known to transfer data. Power-only charging cables cannot connect to the MICROBIT drive.",
  ],
  [
    "Downloaded file not transferred",
    "Open your computer's Downloads folder and drag the .hex file onto the MICROBIT drive.",
  ],
  [
    "Program not starting",
    "Press the small Reset button on the back of the micro:bit or check that your blocks are snapped inside on start.",
  ],
  [
    "Simulator works, device does not",
    "Re-download the newest .hex file after your latest edit and wait until copying finishes before unplugging.",
  ],
];
