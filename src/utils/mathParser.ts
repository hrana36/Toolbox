/**
 * Safe recursive-descent math expression evaluator (replaces dynamic Function/eval).
 * Supports +, -, *, /, %, ^, parentheses, constants (π, PI, e, ANS),
 * and scientific functions (sin, cos, tan, asin, acos, atan, sqrt, cbrt, abs, log, ln, exp, fact).
 */
export function evaluateMathExpression(
  rawExpression: string,
  previousAns?: string,
  angleMode: 'DEG' | 'RAD' = 'RAD'
): number {
  const ansValue = previousAns && !Number.isNaN(Number(previousAns)) ? String(Number(previousAns)) : '0';
  const expr = rawExpression
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\bPI\b/gi, `(${Math.PI})`)
    .replace(/\bANS\b/gi, `(${ansValue})`)
    .replace(/\be\b/g, `(${Math.E})`);

  let pos = 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const skipWhitespace = () => {
    while (pos < expr.length && /\s/.test(expr[pos])) pos++;
  };

  const peek = () => {
    skipWhitespace();
    return expr[pos] || '';
  };

  const factorial = (n: number): number => {
    if (n < 0 || !Number.isInteger(n) || n > 170) {
      throw new Error('Invalid factorial input');
    }
    let acc = 1;
    for (let i = 2; i <= n; i++) acc *= i;
    return acc;
  };

  const FUNCTIONS: Record<string, (x: number) => number> = {
    sin: (x) => (angleMode === 'DEG' ? Math.sin(toRad(x)) : Math.sin(x)),
    cos: (x) => (angleMode === 'DEG' ? Math.cos(toRad(x)) : Math.cos(x)),
    tan: (x) => (angleMode === 'DEG' ? Math.tan(toRad(x)) : Math.tan(x)),
    asin: (x) => (angleMode === 'DEG' ? toDeg(Math.asin(x)) : Math.asin(x)),
    acos: (x) => (angleMode === 'DEG' ? toDeg(Math.acos(x)) : Math.acos(x)),
    atan: (x) => (angleMode === 'DEG' ? toDeg(Math.atan(x)) : Math.atan(x)),
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    log: Math.log10,
    ln: Math.log,
    exp: Math.exp,
    fact: factorial
  };

  const parseExpression = (): number => parseAddSub();

  const parseAddSub = (): number => {
    let val = parseMulDiv();
    while (true) {
      const ch = peek();
      if (ch === '+') {
        pos++;
        val += parseMulDiv();
      } else if (ch === '-') {
        pos++;
        val -= parseMulDiv();
      } else {
        break;
      }
    }
    return val;
  };

  const parseMulDiv = (): number => {
    let val = parsePower();
    while (true) {
      const ch = peek();
      if (ch === '*') {
        pos++;
        val *= parsePower();
      } else if (ch === '/') {
        pos++;
        const rhs = parsePower();
        val /= rhs;
      } else if (ch === '%') {
        pos++;
        val %= parsePower();
      } else {
        break;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek() === '^') {
      pos++;
      return Math.pow(base, parsePower());
    }
    return base;
  };

  const parseUnary = (): number => {
    const ch = peek();
    if (ch === '+') {
      pos++;
      return parseUnary();
    }
    if (ch === '-') {
      pos++;
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    const ch = peek();
    if (ch === '(') {
      pos++;
      const val = parseExpression();
      if (peek() !== ')') throw new Error('Mismatched parenthesis');
      pos++;
      return val;
    }

    // Function identifier
    if (/[a-zA-Z]/.test(ch)) {
      const start = pos;
      while (pos < expr.length && /[a-zA-Z0-9]/.test(expr[pos])) pos++;
      const name = expr.slice(start, pos).toLowerCase();
      const fn = FUNCTIONS[name];
      if (!fn) throw new Error(`Unknown function: ${name}`);
      if (peek() !== '(') throw new Error(`Expected '(' after ${name}`);
      pos++;
      const arg = parseExpression();
      if (peek() !== ')') throw new Error('Mismatched function parenthesis');
      pos++;
      return fn(arg);
    }

    // Numeric literal (including optional scientific notation like 1e-5)
    const remaining = expr.slice(pos);
    const numMatch = remaining.match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (!numMatch) {
      throw new Error('Expected number');
    }
    pos += numMatch[0].length;
    const parsed = Number(numMatch[0]);
    if (!Number.isFinite(parsed)) throw new Error('Invalid number');
    return parsed;
  };

  const result = parseExpression();
  skipWhitespace();
  if (pos < expr.length) {
    throw new Error('Unexpected trailing input');
  }
  return result;
}
