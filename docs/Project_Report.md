# DL-Powered Educational Compiler: Detailed Technical Report

## 1. Project Overview
The DL-Powered Educational Compiler is a full-stack local application conceived to assist Computer Science students in understanding compiler design through AI and Machine Learning. The software bridges the gap between traditional compiler construction (Lexical/Syntax Analysis) and modern AI assistance (NLP-based Code Diagnostics and Chat capabilities).

## 2. System Architecture

### 2.1 Technology Stack
- **Frontend**: React.js with TypeScript, Vite, Tailwind CSS v4, Framer Motion, Monaco Editor.
- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic.
- **AI/ML Logic**: Simulated Deep Learning heuristic pipelines and mock NLP chat routing.

### 2.2 System Modules
The project is strictly separated into a RESTful client-server architecture. The frontend handles code input, syntax highlighting, and visual representations, while the FastAPI backend handles the heavy lifting of parsing, validating, and generating simulated AI telemetry.

## 3. Frontend Implementation Details (`/frontend`)

### 3.1 Advanced UI/UX & Themes (`App.tsx`)
The user interface is built leveraging Tailwind CSS and dynamic states to support three primary aesthetic modes:
1. **Dark Mode**: A modern, sleek glassmorphism design with backdrop-blur effects and soft gradients.
2. **Light Mode**: A high-contrast, clean academic interface tailored for presentation environments.
3. **Cyberpunk Mode**: A brutalist neon-yellow and pitch-black hacking terminal aesthetic.

The application uses state hooks (`useState`) to instantly propagate these theme classes throughout all sub-components without requiring page reloads.

### 3.2 Integrated Code Sandbox
The application implements `@monaco-editor/react` to provide a VS-Code-like editing experience natively in the browser. It supports multi-language syntax highlighting (C, Lex, Python) which automatically toggles when users switch languages from the "Load Demo" dropdown. 

### 3.3 Diagnostic Tab Engine
A responsive center panel visualizes standard compiler outputs via mapped UI components hooked to the `compilerData` JSON state:
- **Tokens**: Renders the stream of lexical signatures line-by-line using stylized tables.
- **Parse Tree**: Visualizes the simulated AST in a structured JSON schema format.
- **Symbol Table**: Extracts and catalogs variable names, types, and scoping contexts.
- **Intermediate Code**: Displays the emitted Three Address Code (TAC).

### 3.4 Interactive AI Assistant Panel
- **Risk Prediction Gauge**: An SVG-based dynamic donut chart that recalculates stroke-offsets based on the algorithmic `risk_percentage` emitted by the backend model.
- **Floating Chat API**: An `AnimatePresence` driven popup window integrated into the bottom corner. It maintains a chat state array, appending user and AI messages and forcing auto-scroll behaviors on state updates via `useRef()`.

## 4. Backend Implementation Details (`/backend`)

### 4.1 Compiler Engine (`compiler.py`)
This custom Python module operates the algorithmic phases of the compilation process without relying on external compiler toolchains:
1. **Lexical Analysis (Lexer)**: Utilizes Python's `re` (Regex) module. We define fundamental token specifications: `('KEYWORD', 'IDENTIFIER', 'SYMBOL', 'WHITESPACE', 'MISMATCH')` and compile them into a master regular expression using Named Capture Groups. `re.finditer()` parses the raw string into an array of strictly typed token dictionaries while intelligently ignoring whitespace tokens.
2. **Parsing & AST Construction**: A mock parser class verifies token flows to generate a conceptual Abstract Syntax Tree (AST) payload showing the hierarchical scope of the code.
3. **Symbol Table Extraction**: Sweeps through `IDENTIFIER` tokens during the analysis phase. It deduplicates and populates a symbol array maintaining attributes like type, contextual scope (`global` vs `local`), and code line.
4. **Intermediate Code Generation (TAC)**: Iterates over assignment operators and mathematical tokens to emit simplified Three Address Code statements mapping standard hardware operations (e.g., `t1 = a + b`).

### 4.2 FastAPI REST Routing (`main.py`)
The server establishes CORS security protocols using `CORSMiddleware` (allowing cross-origin requests from the React dev server) and exposes robust endpoints utilizing robust `Pydantic` models (`CodeRequest`, `ChatRequest`):
- `POST /compile`: Accepts raw source code. Invokes `compiler.py` and returns the multi-phase analysis JSON payloads.
- `POST /explain`: Generates context-aware NLP explanations dynamically tailored specifically to syntax bugs like missing bracket terminals or missing semicolons.
- `POST /predict`: Implements the algorithmic ML model simulation. It evaluates code structure integrity, analyzing bracket balance and termination bugs mathematically to calculate an execution `risk_percentage` out of 100 alongside a pseudo-confidence metric.
- `POST /chat`: Serves the interactive chatbot. Routes incoming user string arrays and utilizes heuristic keyword routing ("error", "optimize", "hi") to simulate a deeply integrated semantic AI agent.

## 5. Educational Value and Execution Strategy
The project comes equipped with embedded demonstration snippets designed to showcase real-time lexical reactions and AI diagnostics across C, Lex, and Python. The strict physical and architectural decoupling of frontend DOM states and backend algorithmic compiler logic ensures this framework operates smoothly, asynchronously, and accurately reflects modern industry-standard application design.
