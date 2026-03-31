# DL-Powered Educational Compiler

An intelligent educational compiler system that combines traditional compiler design with AI/ML and NLP capabilities. Built for BTech CSE 3rd year PBL evaluation.

## Tech Stack
- **Frontend**: React + TypeScript + Vite, Tailwind CSS, Monaco Editor, Framer Motion
- **Backend**: Python (FastAPI, Uvicorn, Pydantic)
- **AI/ML Layer**: NLP intent recognition and ML predictions (heuristic rule-based for realistic demonstration)

## Features
- **Lexical & Syntax Analysis**: Generates tokens and mock parse tree structures.
- **Symbol Table & TAC**: Extracts variable metadata and pseudo Three Address Code.
- **AI Diagnostics**: Provides clear conversational explanations for syntax validation and hypothetical errors.
- **ML Predictions**: Evaluates error risk probabilistically using a custom algorithm reflecting standard code complexity metrics.
- **Dynamic Dashboard**: Modern glassmorphism UI with real-time feedback and dynamic gauges.

## Folder Structure
```text
dl_compiler/
├── ai_module/     # Placeholders for future extended ML model bins
├── backend/       # Python FastAPI source code and compiler logic
├── data/          # Test data placeholders
├── docs/          # Project documentation schemas
└── frontend/      # React Vite progressive web app source
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### 1. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
```

Run the FastAPI server:
```bash
python main.py
```
The backend API will run on `http://localhost:8000`.

### 2. Frontend Setup
Navigate to the frontend directory:
```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The frontend will run on `http://localhost:5173`.

### 3. Usage & Testing
- Open the application in your browser (`http://localhost:5173`).
- Write or paste C-like code into the editor. Try omitting semicolons to see the ML risk prediction adapt dynamically.
- Click **Run Analysis** to generate tokens, parse tree, symbol table, and TAC.
- Click **Explain Errors** to get an AI-generated explanation of the syntax status.
