/**
 * Interactive Calculator
 * Pure vanilla JavaScript — no eval(), safe arithmetic,
 * full keyboard support, visual press states, and history.
 */

document.addEventListener("DOMContentLoaded", () => {
  const displayEl = document.getElementById("display");
  const expressionEl = document.getElementById("expression");
  const keypadEl = document.getElementById("keypad");
  const historyListEl = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistory");
  const themeToggleBtn = document.getElementById("themeToggle");
  const operatorButtons = document.querySelectorAll("[data-operator]");

  const STORAGE_THEME = "calc-theme";
  const STORAGE_HISTORY = "calc-history";
  const MAX_DIGITS = 14;
  const MAX_HISTORY = 12;

  const SYMBOL_MAP = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
  };

  let state = {
    current: "0",
    previous: null,
    operator: null,
    overwrite: false,
    error: false,
  };

  let history = loadHistory();

  /* ---------------- Arithmetic Engine ---------------- */

  function compute(a, b, operator) {
    let result;
    switch (operator) {
      case "+":
        result = a + b;
        break;
      case "-":
        result = a - b;
        break;
      case "*":
        result = a * b;
        break;
      case "/":
        if (b === 0) {
          return { error: "Cannot divide by 0" };
        }
        result = a / b;
        break;
      default:
        return { value: b };
    }

    if (!Number.isFinite(result)) {
      return { error: "Overflow" };
    }

    // Avoid floating-point drift such as 0.1 + 0.2 = 0.30000000000000004
    const normalized = Number(result.toPrecision(12));
    return { value: normalized };
  }

  function formatNumber(raw) {
    if (raw === "Cannot divide by 0" || raw === "Overflow") return raw;
    if (raw === "" || raw === "-") return raw || "0";

    const isNegative = raw.startsWith("-");
    const unsigned = isNegative ? raw.slice(1) : raw;
    const [intPart, decPart] = unsigned.split(".");

    const formattedInt = intPart
      ? Number(intPart).toLocaleString("en-US")
      : "0";

    const sign = isNegative ? "-" : "";
    return decPart !== undefined
      ? `${sign}${formattedInt}.${decPart}`
      : `${sign}${formattedInt}`;
  }

  /* ---------------- State Transitions ---------------- */

  function appendDigit(digit) {
    if (state.error) {
      state = {
        current: digit,
        previous: null,
        operator: null,
        overwrite: false,
        error: false,
      };
      render();
      return;
    }

    if (state.overwrite) {
      state.current = digit;
      state.overwrite = false;
      render();
      return;
    }

    const digitsOnly = state.current.replace("-", "").replace(".", "");
    if (digitsOnly.length >= MAX_DIGITS) return;

    state.current = state.current === "0" ? digit : state.current + digit;
    render();
  }

  function appendDecimal() {
    if (state.error) {
      clearAll();
    }

    if (state.overwrite) {
      state.current = "0.";
      state.overwrite = false;
      render();
      return;
    }

    if (!state.current.includes(".")) {
      state.current += ".";
      render();
    }
  }

  function chooseOperator(nextOp) {
    if (state.error) {
      clearAll();
      return;
    }

    const currentValue = parseFloat(state.current);

    if (state.previous !== null && state.operator && !state.overwrite) {
      const outcome = compute(state.previous, currentValue, state.operator);
      if (outcome.error) {
        setError(outcome.error);
        return;
      }
      state.previous = outcome.value;
      state.current = String(outcome.value);
    } else {
      state.previous = currentValue;
    }

    state.operator = nextOp;
    state.overwrite = true;
    render();
  }

  function evaluate() {
    if (state.error || state.previous === null || !state.operator) {
      return;
    }

    const rightValue = parseFloat(state.current);
    const exprText = `${formatNumber(String(state.previous))} ${SYMBOL_MAP[state.operator]} ${formatNumber(String(rightValue))}`;
    const outcome = compute(state.previous, rightValue, state.operator);

    if (outcome.error) {
      setError(outcome.error);
      return;
    }

    const resultStr = String(outcome.value);
    addHistoryItem(exprText, resultStr);

    expressionEl.textContent = `${exprText} =`;
    state = {
      current: resultStr,
      previous: null,
      operator: null,
      overwrite: true,
      error: false,
    };
    render(true);
  }

  function applyPercent() {
    if (state.error) return;
    const value = parseFloat(state.current);
    const percentValue = Number((value / 100).toPrecision(12));
    state.current = String(percentValue);
    render();
  }

  function deleteLast() {
    if (state.error) {
      clearAll();
      return;
    }

    if (state.overwrite) {
      state.current = "0";
      state.overwrite = false;
      render();
      return;
    }

    if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith("-"))) {
      state.current = "0";
    } else {
      state.current = state.current.slice(0, -1);
    }
    render();
  }

  function clearAll() {
    state = {
      current: "0",
      previous: null,
      operator: null,
      overwrite: false,
      error: false,
    };
    expressionEl.innerHTML = "&nbsp;";
    render(true);
  }

  function setError(message) {
    state = {
      current: message,
      previous: null,
      operator: null,
      overwrite: true,
      error: true,
    };
    expressionEl.innerHTML = "&nbsp;";
    render(true);
  }

  /* ---------------- Rendering ---------------- */

  function render(keepExpression = false) {
    displayEl.textContent = state.error ? state.current : formatNumber(state.current);
    displayEl.classList.toggle("is-error", state.error);

    if (!keepExpression) {
      if (state.previous !== null && state.operator) {
        expressionEl.textContent = `${formatNumber(String(state.previous))} ${SYMBOL_MAP[state.operator]}`;
      } else {
        expressionEl.innerHTML = "&nbsp;";
      }
    }

    operatorButtons.forEach((btn) => {
      const isActive =
        !state.error &&
        state.overwrite &&
        state.operator === btn.getAttribute("data-operator");
      btn.classList.toggle("is-active", isActive);
    });
  }

  /* ---------------- History Persistence ---------------- */

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }

  function addHistoryItem(expr, result) {
    history.unshift({ expr, result });
    if (history.length > MAX_HISTORY) {
      history = history.slice(0, MAX_HISTORY);
    }
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    historyListEl.innerHTML = "";
    if (!history.length) {
      const empty = document.createElement("li");
      empty.className = "history-empty";
      empty.textContent = "Your calculations will appear here.";
      historyListEl.appendChild(empty);
      return;
    }

    history.forEach((item) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";
      btn.innerHTML = "";

      const exprSpan = document.createElement("span");
      exprSpan.className = "history-expr";
      exprSpan.textContent = `${item.expr} =`;

      const resSpan = document.createElement("span");
      resSpan.className = "history-result";
      resSpan.textContent = formatNumber(item.result);

      btn.appendChild(exprSpan);
      btn.appendChild(resSpan);
      btn.addEventListener("click", () => {
        state = {
          current: item.result,
          previous: null,
          operator: null,
          overwrite: false,
          error: false,
        };
        expressionEl.textContent = `${item.expr} =`;
        render(true);
      });

      li.appendChild(btn);
      historyListEl.appendChild(li);
    });
  }

  clearHistoryBtn.addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
  });

  /* ---------------- Visual Key Flash Feedback ---------------- */

  function flashButton(selector) {
    const btn = keypadEl.querySelector(selector);
    if (!btn) return;
    btn.classList.add("is-pressed");
    window.setTimeout(() => btn.classList.remove("is-pressed"), 120);
  }

  /* ---------------- Event Delegation (Clicks) ---------------- */

  keypadEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;

    const digit = btn.getAttribute("data-digit");
    const operator = btn.getAttribute("data-operator");
    const action = btn.getAttribute("data-action");

    if (digit !== null) appendDigit(digit);
    else if (operator !== null) chooseOperator(operator);
    else if (action === "decimal") appendDecimal();
    else if (action === "equals") evaluate();
    else if (action === "delete") deleteLast();
    else if (action === "clear") clearAll();
    else if (action === "percent") applyPercent();
  });

  /* ---------------- Keyboard Input ---------------- */

  document.addEventListener("keydown", (event) => {
    const { key } = event;

    if (/^[0-9]$/.test(key)) {
      appendDigit(key);
      flashButton(`[data-key="${key}"]`);
    } else if (key === ".") {
      appendDecimal();
      flashButton('[data-key="."]');
    } else if (["+", "-", "*", "/"].includes(key)) {
      event.preventDefault();
      chooseOperator(key);
      flashButton(`[data-key="${key}"]`);
    } else if (key === "%") {
      applyPercent();
      flashButton('[data-key="%"]');
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      evaluate();
      flashButton('[data-key="Enter"]');
    } else if (key === "Backspace") {
      event.preventDefault();
      deleteLast();
      flashButton('[data-key="Backspace"]');
    } else if (key === "Escape" || key.toLowerCase() === "c") {
      clearAll();
      flashButton('[data-key="Escape"]');
    }
  });

  /* ---------------- Theme Persistence ---------------- */

  try {
    if (localStorage.getItem(STORAGE_THEME) === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggleBtn.setAttribute("aria-pressed", "true");
    }
  } catch {
    // Ignore storage access errors
  }

  themeToggleBtn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      themeToggleBtn.setAttribute("aria-pressed", "false");
      try {
        localStorage.setItem(STORAGE_THEME, "light");
      } catch {
        // Ignore
      }
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggleBtn.setAttribute("aria-pressed", "true");
      try {
        localStorage.setItem(STORAGE_THEME, "dark");
      } catch {
        // Ignore
      }
    }
  });

  // Initial draw
  renderHistory();
  render(true);
});
