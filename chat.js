// ── On page load, bot says hi ────────────────────────────────
window.addEventListener('load', function () {
  addMsg('bot', "Hey! I'm ChatBot 👋\nAsk me anything — What can i help you with.");
});

// ── Enter key support ────────────────────────────────────────
document.getElementById('userInput').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') sendMessage();
});

// ── Send a message ───────────────────────────────────────────
function sendMessage() {
  var input = document.getElementById('userInput');
  var text = input.value.trim();
  if (!text) return;
  addMsg('user', text);
  input.value = '';
  setTimeout(function () { addMsg('bot', getReply(text)); }, 400);
}

// ── Add a chat bubble ─────────────────────────────────────────
function addMsg(who, text) {
  var box = document.getElementById('messages');
  var div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// ── Main reply logic ──────────────────────────────────────────
function getReply(raw) {
  var msg = raw.toLowerCase().trim();

  // Small talk
  if (/how are you|how are u|how you doing/.test(msg))
    return "I'm doing great, thanks! 😄 What can i help you with?";
  if (/^(hi|hey|hello|yo|sup)/.test(msg))
    return "Hey! 👋 Ask me any question or just chat.";
  if (/thank|thanks|thx/.test(msg))
    return "No problem! 😊 Got another one?";
  if (/bye|goodbye|later/.test(msg))
    return "Later! 👋 Come back when you need numbers crunched.";
  if (/what can you do|help/.test(msg))
    return "I can Help with:\n• simple works\n• assignment\n• mathematics\n\nJust type naturally!";

  // Pythagoras
  var pyth = tryPythagoras(msg);
  if (pyth) return pyth;

  // Simultaneous equations
  var sim = trySimultaneous(msg);
  if (sim) return sim;

  // Word-based maths
  var word = tryWordMath(msg);
  if (word) return word;

  // Symbol-based maths
  var sym = trySymbolMath(msg);
  if (sym) return sym;

  return "Hmm, I didn't get that 🤔\nTry: asking me mathematical questions ";
}

// ── Pythagoras ────────────────────────────────────────────────
function tryPythagoras(msg) {
  if (!/pythag|hypotenuse/.test(msg)) return null;
  var a = getLabel(msg, 'a'), b = getLabel(msg, 'b'), c = getLabel(msg, 'c');

  if (a !== null && b !== null)
    return "Pythagoras: a² + b² = c²\na=" + a + ", b=" + b + "\nc (hypotenuse) = " + r(Math.sqrt(a*a + b*b));
  if (a !== null && c !== null)
    return "Pythagoras: b² = c² - a²\na=" + a + ", c=" + c + "\nb = " + r(Math.sqrt(c*c - a*a));
  if (b !== null && c !== null)
    return "Pythagoras: a² = c² - b²\nb=" + b + ", c=" + c + "\na = " + r(Math.sqrt(c*c - b*b));

  return "Give me two sides. E.g: Pythagoras a=3 b=4";
}

function getLabel(msg, letter) {
  var m = msg.match(new RegExp('\\b' + letter + '\\s*[=:]\\s*([\\d.]+)'));
  return m ? parseFloat(m[1]) : null;
}

// ── Simultaneous equations ────────────────────────────────────
function trySimultaneous(msg) {
  if (!/solve|simultaneous/.test(msg)) return null;
  var parts = msg.replace(/solve\s*/g, '').split(/\band\b|;/);
  if (parts.length < 2) return null;

  var e1 = parseEq(parts[0]), e2 = parseEq(parts[1]);
  if (!e1 || !e2) return "Format: solve 2x + y = 10 and x - y = 2";

  var det = e1.a * e2.b - e2.a * e1.b;
  if (det === 0) return "No unique solution — the lines are parallel.";

  var x = (e1.c * e2.b - e2.c * e1.b) / det;
  var y = (e1.a * e2.c - e2.a * e1.c) / det;
  return "x = " + r(x) + "\ny = " + r(y);
}

function parseEq(str) {
  str = str.toLowerCase().replace(/\s+/g, '');
  var m = str.match(/^([+-]?\d*\.?\d*)x([+-]\d*\.?\d*)y=([+-]?\d+\.?\d*)$/);
  if (!m) return null;
  return { a: coeff(m[1]), b: coeff(m[2]), c: parseFloat(m[3]) };
}

function coeff(s) {
  if (s === '' || s === '+') return 1;
  if (s === '-') return -1;
  return parseFloat(s);
}

// ── Word maths ────────────────────────────────────────────────
var wordNums = {
  zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,
  nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,
  sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,
  thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90
};

function wordToNum(str) {
  str = str.trim();
  if (/^-?\d+(\.\d+)?$/.test(str)) return parseFloat(str);
  var total = 0;
  str.split(/\s+/).forEach(function(w) { total += (wordNums[w] || 0); });
  return total || NaN;
}

function tryWordMath(msg) {
  // Square root
  var sr = msg.match(/square root of (\d+\.?\d*)/);
  if (sr) return "√" + sr[1] + " = " + r(Math.sqrt(parseFloat(sr[1])));

  // Squared / cubed
  var sq = msg.match(/(\d+\.?\d*)\s+squared/);
  if (sq) return sq[1] + " squared = " + r(Math.pow(parseFloat(sq[1]), 2));
  var cu = msg.match(/(\d+\.?\d*)\s+cubed/);
  if (cu) return cu[1] + " cubed = " + r(Math.pow(parseFloat(cu[1]), 3));

  // Binary operators
  var ops = [
    { words: ['plus', 'added to', 'add'],            sym: '+' },
    { words: ['minus', 'subtract', 'take away'],      sym: '-' },
    { words: ['multiplied by', 'times', 'multiply by'], sym: '*' },
    { words: ['divided by', 'divide by', 'over'],     sym: '/' },
    { words: ['to the power of', 'raised to'],        sym: '^' }
  ];

  for (var i = 0; i < ops.length; i++) {
    for (var j = 0; j < ops[i].words.length; j++) {
      var kw = ops[i].words[j];
      var idx = msg.indexOf(kw);
      if (idx === -1) continue;
      var left  = wordToNum(msg.slice(0, idx).replace(/what is|the|calculate/g, '').trim());
      var right = wordToNum(msg.slice(idx + kw.length).trim());
      if (!isNaN(left) && !isNaN(right)) return calc(left, right, ops[i].sym);
    }
  }
  return null;
}

// ── Symbol maths ──────────────────────────────────────────────
function trySymbolMath(msg) {
  var clean = msg.replace(/what is|calculate|compute/gi, '').trim();
  var m = clean.match(/^(-?\d+\.?\d*)\s*([+\-*/^x×÷])\s*(-?\d+\.?\d*)$/);
  if (m) {
    var op = m[2];
    if (op === 'x' || op === '×') op = '*';
    if (op === '÷') op = '/';
    return calc(parseFloat(m[1]), parseFloat(m[3]), op);
  }
  // Try safe eval for chained expressions like (3+4)*2
  var safe = clean.replace(/[^0-9+\-*/().]/g, '').replace(/\^/g, '**');
  if (safe.length > 0) {
    try {
      var res = Function('"use strict";return(' + safe + ')')();
      if (isFinite(res)) return clean + " = " + r(res);
    } catch(e) {}
  }
  return null;
}

// ── Arithmetic ────────────────────────────────────────────────
function calc(a, b, op) {
  var res, label;
  if (op === '+')  { res = a + b; label = 'plus'; }
  if (op === '-')  { res = a - b; label = 'minus'; }
  if (op === '*')  { res = a * b; label = 'times'; }
  if (op === '^')  { res = Math.pow(a, b); label = 'to the power of'; }
  if (op === '/') {
    if (b === 0) return "Can't divide by zero! 🚫";
    res = a / b; label = 'divided by';
  }
  return a + " " + label + " " + b + " = " + r(res);
}

// ── Round to avoid floating-point weirdness ────────────────────
function r(n) { return parseFloat(n.toPrecision(8)); }