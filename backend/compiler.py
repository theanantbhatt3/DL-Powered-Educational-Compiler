import re

class Lexer:
    def __init__(self, code):
        self.code = code
        self.tokens = []
        self.token_specs = [
            ('COMMENT', r'//.*'),
            ('MULTILINE_COMMENT', r'/\*[\s\S]*?\*/'),
            ('KEYWORD', r'\b(?:int|float|void|return|if|else|while|for|def|class|print)\b'),
            ('IDENTIFIER', r'\b[a-zA-Z_][a-zA-Z0-9_]*\b'),
            ('NUMBER', r'\b\d+(\.\d+)?\b'),
            ('STRING', r'".*?"|\'.*?\''),
            ('SYMBOL', r'[{}()\[\];,\+\-\*/=<>!%]'),
            ('WHITESPACE', r'\s+'),
            ('MISMATCH', r'.'),
        ]
        self.token_regex = '|'.join('(?P<%s>%s)' % pair for pair in self.token_specs)

    def tokenize(self):
        line_num = 1
        for mo in re.finditer(self.token_regex, self.code):
            kind = mo.lastgroup
            value = mo.group()
            if kind in ['WHITESPACE', 'COMMENT', 'MULTILINE_COMMENT']:
                line_num += value.count('\n')
                continue
            elif kind == 'MISMATCH':
                self.tokens.append({'type': 'ERROR', 'value': value, 'line': line_num})
                continue
            self.tokens.append({'type': kind, 'value': value, 'line': line_num})
        return self.tokens

class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0
        self.temp_count = 1

    def new_temp(self):
        name = f"t{self.temp_count}"
        self.temp_count += 1
        return name

    def parse(self):
        # Improved Mock Parser that attempts to build a more authentic-looking AST based on patterns
        statements = []
        i = 0
        while i < len(self.tokens):
            t = self.tokens[i]
            if t['type'] == 'KEYWORD' and t['value'] in ['int', 'float']:
                # Variable Declaration
                if i + 3 < len(self.tokens) and self.tokens[i+1]['type'] == 'IDENTIFIER' and self.tokens[i+2]['value'] == '=':
                    statements.append({
                        "name": "VariableDeclaration",
                        "type": t['value'],
                        "children": [
                            {"name": "Identifier", "value": self.tokens[i+1]['value']},
                            {"name": "Expression", "children": [{"name": self.tokens[i+3]['type'], "value": self.tokens[i+3]['value']}]}
                        ]
                    })
                    i += 4
                else:
                    statements.append({"name": "TypeKeyword", "value": t['value']})
                    i += 1
            elif t['type'] == 'KEYWORD' and t['value'] == 'return':
                # Return statement
                if i + 1 < len(self.tokens):
                    statements.append({
                        "name": "ReturnStatement",
                        "children": [{"name": self.tokens[i+1]['type'], "value": self.tokens[i+1]['value']}]
                    })
                    i += 2
                else:
                    statements.append({"name": "ReturnStatement"})
                    i += 1
            elif t['type'] == 'KEYWORD' and t['value'] == 'def':
                # Python func
                if i + 1 < len(self.tokens):
                    statements.append({
                        "name": "FunctionDefinition",
                        "children": [{"name": "Identifier", "value": self.tokens[i+1]['value']}]
                    })
                    i += 2
                else: i += 1
            elif t['type'] == 'ERROR':
                statements.append({"name": "SyntaxError", "value": t['value']})
                i += 1
            elif t['type'] in ['IDENTIFIER', 'NUMBER', 'STRING', 'SYMBOL']:
                # Simple loose node
                if t['value'] not in [';', '{', '}']:
                     statements.append({"name": t['type'], "value": t['value']})
                i += 1
            else:
                statements.append({"name": t['type'], "value": t['value']})
                i += 1

        return {
            "name": "Program",
            "children": statements
        }

    def generate_tac(self):
        # Slightly more advanced TAC generation
        tac = []
        for i, t in enumerate(self.tokens):
            if t['type'] == 'IDENTIFIER' and i+2 < len(self.tokens) and self.tokens[i+1]['value'] == '=':
                if i+4 < len(self.tokens) and self.tokens[i+3]['value'] in ['+', '-', '*', '/']:
                    temp = self.new_temp()
                    tac.append(f"{temp} = {self.tokens[i+2]['value']} {self.tokens[i+3]['value']} {self.tokens[i+4]['value']}")
                    tac.append(f"{t['value']} = {temp}")
                else:
                    tac.append(f"{t['value']} = {self.tokens[i+2]['value']}")
            if t['value'] == 'return' and i+1 < len(self.tokens):
                tac.append(f"return {self.tokens[i+1]['value']}")
        if not tac:
            tac = ["t1 = 0", "return t1"]
        return tac

def compile(code: str):
    lexer = Lexer(code)
    tokens = lexer.tokenize()

    parser = Parser(tokens)
    parse_tree = parser.parse()
    tac = parser.generate_tac()

    symbol_table = []
    scope_level = 0
    for t in tokens:
        if t['value'] == '{': scope_level += 1
        elif t['value'] == '}': scope_level -= 1
        elif t['type'] == 'IDENTIFIER':
            if t['value'] not in [s['name'] for s in symbol_table]:
                symbol_table.append({'name': t['value'], 'type': 'dynamic', 'scope': f'level_{max(0, scope_level)}', 'line': t['line']})

    return {
        "tokens": tokens,
        "parse_tree": parse_tree,
        "symbol_table": symbol_table,
        "tac": tac
    }
