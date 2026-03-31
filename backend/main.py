from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="DL-Powered Educational Compiler API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeRequest(BaseModel):
    code: str

from compiler import compile as run_compile
from ai_service import generate_explanation, generate_chat_reply, analyze_ast, autofix_code, optimize_code

@app.post("/compile")
async def compile_code(req: CodeRequest):
    return run_compile(req.code)

@app.post("/explain")
async def explain_error(req: CodeRequest):
    return generate_explanation(req.code)

@app.post("/predict")
async def predict_risk(req: CodeRequest):
    risk, _ = analyze_ast(req.code)
    return {
        "risk_percentage": min(risk, 100),
        "confidence": "High" if len(req.code) > 0 else "Medium"
    }

class ChatRequest(BaseModel):
    message: str
    
@app.post("/chat")
async def chat_with_ai(req: ChatRequest):
    reply = generate_chat_reply(req.message)
    return {"reply": reply}

@app.post("/autofix")
async def autofix(req: CodeRequest):
    return autofix_code(req.code)

@app.post("/optimize")
async def optimize(req: CodeRequest):
    return optimize_code(req.code)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
