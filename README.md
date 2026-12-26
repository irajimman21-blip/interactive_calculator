# Interactive Calculator

A clean, responsive standard calculator built with **HTML5**, **CSS3**, and **vanilla JavaScript**. Performs addition, subtraction, multiplication, division, and percentage operations with decimal validation, All Clear (`AC`), backspace delete, calculation history, full keyboard input, and tactile button feedback.

## Features

- **Standard Arithmetic (`+`, `−`, `×`, `÷`, `%`)**: Safe pure-function evaluation without `eval()`, supporting chained calculations and floating-point precision cleanup (e.g., `0.1 + 0.2 = 0.3`).
- **Decimal & Input Handling**: Prevents multiple decimals in a single number, formats thousands with commas, and catches division-by-zero cleanly.
- **Clear (`AC`) & Backspace**: Instantly reset state or remove the last entered digit.
- **Full Keyboard Support**: Type numbers, operators, `Enter`/`=`, `Backspace`, or `Esc`/`C` with synchronized visual button press states.
- **Recent History**: Saves recent calculations in `localStorage`; click any entry to reuse its result.
- **Responsive Light / Dark Theme**: Works smoothly on desktop and mobile screens with `prefers-reduced-motion` support.

## Folder Structure

```text
interactive-calculator/
├── index.html   # Semantic HTML5 layout & accessible keypad
├── style.css    # Responsive grid, CSS variables & press states
├── script.js    # Arithmetic engine, keyboard handler & history
└── README.md    # Documentation & GitHub Pages instructions
```

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `0–9` | Enter digits |
| `.` | Insert decimal point |
| `+`, `-`, `*`, `/` | Arithmetic operators |
| `%` | Convert current value to percentage |
| `Enter` or `=` | Calculate result |
| `Backspace` | Delete last digit |
| `Escape` or `C` | All Clear (`AC`) |

## Skills Learned

- **JavaScript Functions** (modular `compute()`, `formatNumber()`, state updaters)
- **Operators** (arithmetic, chained calculations, floating-point normalization)
- **Event Handling** (click delegation, `keydown` shortcuts, focus/active states)
- **DOM Manipulation** (display updates, class toggling, dynamic history rendering, `localStorage`)

## Run Locally or Deploy on GitHub Pages

1. Open `index.html` in any modern browser (no build tools required).
2. To host live, upload these four files to a public GitHub repository, then enable **Settings → Pages → Branch: `main` / `(root)` → Save**.
