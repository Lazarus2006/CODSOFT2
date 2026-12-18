# Tic-Tac-Toe AI (Rust + WebAssembly)

An unbeatable browser-based Tic-Tac-Toe game built for **CodSoft Internship (Task 2)** with the game engine and AI written in **Rust**, compiled to **WebAssembly (Wasm)**, and wired to a lightweight web frontend via `wasm-bindgen`.

[**Play Live Demo**](https://lazarus2006.github.io/CODSOFT2/)

---

## Quick Overview

* **Core Engine:** Rust (`Minimax` algorithm + game state logic).
* **Bridge:** `wasm-bindgen` + `wasm-pack` compiling Rust to WebAssembly.
* **Frontend:** Lightweight HTML/CSS/JS consuming the compiled Wasm module.
* **Hosting:** 100% client-side on GitHub Pages (zero backend server).

---

## Architecture & Build Process

### 1. Rust Core Engine
All game rules, board state, win/draw detection, and the **Minimax** AI live inside the Rust crate rather than in JavaScript.
* Keeping the search tree in Rust avoids JS runtime overhead and provides deterministic, zero-latency AI moves directly in the browser.
* The internal board state and move validation are exposed only through clean public functions/structs so the frontend never duplicates game logic.

### 2. The Wasm Bridge (`wasm-bindgen`)
To let JavaScript call compiled Rust functions directly, `wasm-bindgen` generates the glue layer between WebAssembly linear memory and the browser's JS runtime:
* Public Rust structs and methods are annotated with `#[wasm_bindgen]`.
* Compiling with `wasm-pack build --target web` outputs the `.wasm` binary alongside an ES module JavaScript wrapper (`pkg/`).
* The wrapper handles marshaling values (board state, cell indices, move results, game status) seamlessly between JS and Rust.

### 3. Wiring Rust/Wasm to the Frontend
* The frontend imports the generated ES module and initializes the Wasm binary asynchronously (`await init()`) before accepting user input.
* On each player interaction, JS simply forwards the move index to the exported Rust function, receives the updated state and AI counter-move from the Wasm bridge, and updates the UI to match.
* No game rules or Minimax calculations run in JavaScript—the frontend acts strictly as a thin view layer.

### 4. Repository Setup & GitHub Pages Deployment
* The compiled `pkg/` artifacts needed for the browser are served directly as static files.
* Heavy intermediate Rust build directories (`target/`) are excluded via `.gitignore` so the repository stays lean and indexes quickly on GitHub.
* Hosted statically on **GitHub Pages** over HTTPS: `https://lazarus2006.github.io/CODSOFT2/`

---

## Local Build & Run

```bash
# 1. Clone the repository
git clone https://github.com/Lazarus2006/CODSOFT2.git
cd CODSOFT2

# 2. Build the Rust -> Wasm package (requires wasm-pack)
wasm-pack build --target web

# 3. Serve locally (ES modules + .wasm require HTTP, not file://)
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

---

## Internship Context
Completed as **Task 2: Tic-Tac-Toe AI** for the **CodSoft** Internship.