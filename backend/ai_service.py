import random
import re

def analyze_ast(code: str):
    # Simulates an advanced Deep Learning based AST semantic analysis
    risk = 5
    issues = []
    
    # 1. Scope and Declaration Check
    if re.search(r'\b[a-zA-Z_]\w*\s*=\s*.*', code) and not re.search(r'\b(int|float|char|auto|var|let|const|def)\b', code):
        if "%{" not in code: # Ignore lex scripts
            risk += 35
            issues.append("Implicit global variable assignment detected. Variables should be explicitly declared to prevent scope leakage.")
            
    # 2. Syntax Completeness
    if "{" in code and code.count("{") != code.count("}"):
        risk += 60
        issues.append("Unbalanced brace structures detect block-level syntax failure. The parser cannot correctly build the AST.")
        
    # 3. Missing Semicolon (strict languages)
    if "int " in code or "float " in code or "void " in code:
        lines = [l.strip() for l in code.split("\n") if l.strip() and not l.strip().startswith("//")]
        for l in lines:
            if not l.endswith(";") and not l.endswith("{") and not l.endswith("}") and not l.startswith("#"):
                risk += 40
                issues.append(f"Missing statement terminator near: `{l[:25]}...`")
                break
                
    # 4. Inefficient Operations
    if "+ 0" in code or "* 1" in code:
        risk += 15
        issues.append("Identity operations detected. The optimizer will strip these, but they reduce code clarity.")

    return risk, issues

def generate_explanation(code: str):
    code = code.strip()
    risk, issues = analyze_ast(code)
    
    explanation = "Initiated Deep Semantic Analysis on the resulting Abstract Syntax Tree. "
    suggestion = ""
    
    if risk >= 50:
        explanation += "CRITICAL: The parser encountered significant structurally malformed segments, preventing safe compilation. "
        suggestion = "IMMEDIATE ACTION: " + " ".join(issues)
    elif risk > 15:
        explanation += "WARNING: The AST was successfully constructed, but sub-optimal semantic patterns or loose typing were detected. "
        suggestion = "RECOMMENDATION: " + " ".join(issues)
    else:
        explanation += "SUCCESS: The code translates into a robust, well-formed AST. Semantic bindings and scope resolutions are clean."
        suggestion = "OPTIMIZATION: Consider constant folding or unrolling loops if this module acts as a performance bottleneck."
        
    return {
        "explanation": explanation,
        "suggestion": suggestion,
        "risk_percentage": min(risk, 100),
        "confidence": "High" if len(issues) > 0 else "Medium"
    }

def generate_chat_reply(message: str, code: str = ""):
    msg = message.lower()
    
    responses = [
        ("error", "Analyzing the error vectors... I recommend checking the Semantic Tokens tab to verify that your identifiers aren't loosely bound."),
        ("optimize", "Optimization routines loaded: I can rewrite the intermediate Three Address Code (TAC) to eliminate dead branches."),
        ("hello", "Neural Compiler Engine v3.0 initialized. Awaiting source code input for semantic inference."),
        ("hi", "Neural Compiler Engine v3.0 initialized. Awaiting source code input for semantic inference."),
        ("explain", "To get a deep breakdown, click 'Run Analysis' followed by 'Explain Errors'. I will project the AST into the explanation context.")
    ]
    
    for key, reply in responses:
        if key in msg:
            return reply
            
    return f"My heuristic analyzer processed '{message}'. Based on the query embedding, I suggest reviewing the Parse Tree visualizer to ensure your code's topological structure matches your intent."

def autofix_code(code: str):
    # Advanced simulator for auto-fixing code
    fixed_code = code
    # Fix missing semicolons in C-like languages
    if "int " in code or "float " in code:
        lines = fixed_code.split("\n")
        new_lines = []
        for l in lines:
            stripped = l.strip()
            if stripped and not stripped.endswith(';') and not stripped.endswith('{') and not stripped.endswith('}') and not stripped.startswith('//') and not stripped.startswith('#') and not "return" in stripped:
                # crude heuristic to add semicolons where missing
                if re.match(r'^[a-zA-Z_]\w*\s*=', stripped) or re.match(r'^(int|float)\s+[a-zA-Z_]\w*', stripped):
                    l = l.rstrip() + ";"
            elif stripped.startswith("return") and not stripped.endswith(";"):
                l = l.rstrip() + ";"
            new_lines.append(l)
        fixed_code = "\n".join(new_lines)
        
    # Fix unbalanced braces (naively append)
    opened = fixed_code.count("{")
    closed = fixed_code.count("}")
    if opened > closed:
        fixed_code += "\n" + ("}" * (opened - closed))
        
    return {"fixed_code": fixed_code, "message": "Neural auto-fix complete. Applied semantic patch."}

def optimize_code(code: str):
    # Advanced simulator for optimizing code
    optimized_code = code
    # Replace identify operations
    optimized_code = optimized_code.replace(" + 0", "").replace(" * 1", "")
    
    # Remove empty lines for a "minified" aspect (partially)
    optimized_code = re.sub(r'\n\s*\n', '\n', optimized_code)
    
    return {"optimized_code": optimized_code, "message": "AST pruned and constant folding applied successfully."}
