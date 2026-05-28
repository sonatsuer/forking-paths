# Forking Paths

**Forking Paths** is a browser-based tool for exploring ideas through branching conversations with Gemini. Instead of a single linear chat, every answer can become the root of a new question — growing a tree of interconnected thoughts you can navigate, revisit, and extend at any point.

🔗 **[Try it live](https://sonatsuer.github.io/forking-paths/)**

---

## What it does

You start by asking a question. Gemini answers. You can then:

- **Branch from any answer** — click *+ Ask* on an answer node to add a follow-up question that grows the tree to the right.
- **Ask about a specific passage** — select any text inside an answer and choose *Can you expand on this?* to branch directly from that excerpt.
- **Remove a branch** — click the prune button on any question node to remove that question, its answer, and all descendants. Pruning the first question resets the tree entirely.
- **Retry on error** — if Gemini fails to respond, the error is shown in place of the answer with options to retry or remove the branch.
- **Switch display modes** — the **Tree** mode shows the conversation growing left-to-right; **Document** mode renders the same tree as a top-to-bottom indented outline, like chapters and sections in a book.

The tree is always fully visible. There is no collapsing or pagination — the canvas grows with the conversation and scrolls to accommodate it.

You can also use the app **without an API key** to import, view, and export a previously saved tree. Skip the key prompt on first load and all view and export features remain fully available; question-asking is disabled until a key is provided.

---

## How to use it

1. **Open the app.** You will be prompted for your [Gemini API key](https://aistudio.google.com/app/apikey). Enter it to enable question-asking, or click *Skip* to proceed in view-only mode (useful for importing and exploring a saved tree). See the [Privacy](#privacy) section for how the key is stored.
2. **Type your first question** in the centre of the screen and press *Send* (or Ctrl+Enter).
3. Wait for Gemini's answer to appear, then branch from it using *+ Ask* or by selecting text.
4. Keep branching. The tree grows to the right; scroll to explore it.
5. Use the **Tree / Document** toggle in the toolbar to switch between the spatial tree view and a linear document outline.
6. Use the **Settings** button in the toolbar to switch models, add a system prompt, or replace your API key.

### Toolbar

| Control | Action |
|---|---|
| Tree / Document | Toggles between the spatial tree layout and the indented document outline |
| Export PNG | Downloads the full tree as a PNG image (captures whichever layout is currently active) |
| Export JSON | Downloads the tree as a JSON file for later import |
| Export MD | Downloads the tree as a Markdown file, structured as numbered sections |
| Import JSON | Loads a previously exported tree (warns before overwriting an active session) |
| Settings | Opens the settings panel (model, system prompt, API key) |

---

## Example

![Example tree](docs/forking-paths-example.png)

<details>
<summary>JSON for this example</summary>

```json
{
  "version": "1",
  "exportedAt": "2026-05-26T21:25:44.235Z",
  "tree": {
    "nodes": {
      "4c99724a-bcdb-4e1b-bcaa-fdcdc5493d2a": {
        "id": "4c99724a-bcdb-4e1b-bcaa-fdcdc5493d2a",
        "type": "question",
        "content": "what is a monad in the context of computer science?",
        "children": [
          "59a6ee78-89be-48e5-a5a4-5ab3966a183a"
        ],
        "parentId": null,
        "createdAt": 1779830323797
      },
      "59a6ee78-89be-48e5-a5a4-5ab3966a183a": {
        "id": "59a6ee78-89be-48e5-a5a4-5ab3966a183a",
        "type": "answer",
        "content": "In computer science, a monad is a design pattern that allows for a more structured way to handle computations, especially those that involve side effects or sequential operations. It provides a way to abstract away the \"plumbing\" of these operations, making code cleaner and more predictable. Think of it as a way to chain operations together while managing their context. Monads achieve this through specific functions that define how to combine operations and how to lift values into the monadic context. They are particularly useful in functional programming languages.",
        "children": [
          "fbd19d27-c440-4de4-a11f-16d9f4638ab5",
          "e2fab3ac-5b3f-4387-a4fd-1e6846c50b3b"
        ],
        "parentId": "4c99724a-bcdb-4e1b-bcaa-fdcdc5493d2a",
        "createdAt": 1779830435985
      },
      "fbd19d27-c440-4de4-a11f-16d9f4638ab5": {
        "id": "fbd19d27-c440-4de4-a11f-16d9f4638ab5",
        "type": "question",
        "content": "Can you expand on \"design pattern\"?",
        "children": [
          "7f563f95-1ade-4107-abbd-736a98b104e7"
        ],
        "parentId": "59a6ee78-89be-48e5-a5a4-5ab3966a183a",
        "createdAt": 1779830470868
      },
      "7f563f95-1ade-4107-abbd-736a98b104e7": {
        "id": "7f563f95-1ade-4107-abbd-736a98b104e7",
        "type": "answer",
        "content": "A design pattern is a general, reusable solution to a commonly occurring problem within a given context in software design. It's not a finished program that can be directly turned into code. Instead, it's a template or description of how to solve a problem that can be used in many different situations. Design patterns capture best practices that have been developed over time by experienced software developers. They promote code reusability and maintainability by providing a common vocabulary and framework for solutions.",
        "children": [],
        "parentId": "fbd19d27-c440-4de4-a11f-16d9f4638ab5",
        "createdAt": 1779830472133
      },
      "e2fab3ac-5b3f-4387-a4fd-1e6846c50b3b": {
        "id": "e2fab3ac-5b3f-4387-a4fd-1e6846c50b3b",
        "type": "question",
        "content": "Can you expand on \"side effects\"?",
        "children": [
          "558e163e-0987-4068-a1c4-f31bdf993333"
        ],
        "parentId": "59a6ee78-89be-48e5-a5a4-5ab3966a183a",
        "createdAt": 1779830482157
      },
      "558e163e-0987-4068-a1c4-f31bdf993333": {
        "id": "558e163e-0987-4068-a1c4-f31bdf993333",
        "type": "answer",
        "content": "Side effects in programming are actions that modify a program's state beyond simply returning a value. Examples include changing a global variable, writing to a file, or making a network request. Pure functions, in contrast, always produce the same output for the same input and have no observable side effects. Monads help manage side effects by encapsulating them within a structure, allowing for more predictable and testable code. This separation of pure computation from effectful operations is a core principle in functional programming.",
        "children": [
          "29073898-9d16-4e82-995e-58fff0e3f6e1",
          "05005738-557b-4fdf-aef0-75b9f13b040b"
        ],
        "parentId": "e2fab3ac-5b3f-4387-a4fd-1e6846c50b3b",
        "createdAt": 1779830488416
      },
      "29073898-9d16-4e82-995e-58fff0e3f6e1": {
        "id": "29073898-9d16-4e82-995e-58fff0e3f6e1",
        "type": "question",
        "content": "can you give a short concrete example?",
        "children": [
          "5c583040-ebf3-48ee-ac19-c6703ed9bf1f"
        ],
        "parentId": "558e163e-0987-4068-a1c4-f31bdf993333",
        "createdAt": 1779830564358
      },
      "5c583040-ebf3-48ee-ac19-c6703ed9bf1f": {
        "id": "5c583040-ebf3-48ee-ac19-c6703ed9bf1f",
        "type": "answer",
        "content": "Imagine a function that fetches data from a database. This is a side effect because it interacts with an external system and its result isn't solely determined by its inputs.\n\nUsing a monad like `IO` in Haskell, you can represent this action:\n\n```haskell\nfetchUserData :: UserId -> IO User\nfetchUserData userId = -- ... actual database call ...\n```\n\nThen, you can chain other `IO` actions, like logging the fetched user's name:\n\n```haskell\nmain :: IO ()\nmain = do\n  user <- fetchUserData 123\n  putStrLn (userName user)\n```\n\nThe `do` notation here is syntactic sugar for monadic binding, showing how the `IO` actions are sequenced and their results (the `user`) are passed along.",
        "children": [
          "19afc442-5ff3-48a7-a642-30dd10beae0f"
        ],
        "parentId": "29073898-9d16-4e82-995e-58fff0e3f6e1",
        "createdAt": 1779830566483
      },
      "19afc442-5ff3-48a7-a642-30dd10beae0f": {
        "id": "19afc442-5ff3-48a7-a642-30dd10beae0f",
        "type": "question",
        "content": "Can you expand on \"monadic binding\"?",
        "children": [
          "62c4cbab-de0d-4f43-8aec-3d59219796a1"
        ],
        "parentId": "5c583040-ebf3-48ee-ac19-c6703ed9bf1f",
        "createdAt": 1779830595335
      },
      "62c4cbab-de0d-4f43-8aec-3d59219796a1": {
        "id": "62c4cbab-de0d-4f43-8aec-3d59219796a1",
        "type": "answer",
        "content": "Monadic binding, often represented by the `>>=` (bind) operator or its syntactic sugar like `do` notation, is the core mechanism for sequencing operations within a monad. It takes a monadic value (a computation with context) and a function that produces a new monadic value, and combines them. Essentially, it unwraps the result of the first monadic computation, passes it to the function, and returns the new monadic computation. This allows you to chain effectful operations together in a way that respects the monad's rules for managing context and side effects.",
        "children": [],
        "parentId": "19afc442-5ff3-48a7-a642-30dd10beae0f",
        "createdAt": 1779830596244
      },
      "05005738-557b-4fdf-aef0-75b9f13b040b": {
        "id": "05005738-557b-4fdf-aef0-75b9f13b040b",
        "type": "question",
        "content": "Can you expand on \"separation of pure computation from effectful operations\"?",
        "children": [
          "da7c67c3-082e-494a-a227-c44542068c09"
        ],
        "parentId": "558e163e-0987-4068-a1c4-f31bdf993333",
        "createdAt": 1779830618428
      },
      "da7c67c3-082e-494a-a227-c44542068c09": {
        "id": "da7c67c3-082e-494a-a227-c44542068c09",
        "type": "answer",
        "content": "Separating pure computation from effectful operations means keeping the parts of your code that are predictable and have no external impact distinct from those that interact with the outside world or change program state. Pure functions are like mathematical functions – reliable and easy to reason about. Effectful operations, on the other hand, are where the program \"does things\" like I/O. Monads provide a structured way to \"contain\" these effectful operations, allowing them to be composed and managed without contaminating the pure parts of the program. This leads to code that is more modular, easier to test, and less prone to bugs.",
        "children": [],
        "parentId": "05005738-557b-4fdf-aef0-75b9f13b040b",
        "createdAt": 1779830692220
      }
    },
    "rootId": "4c99724a-bcdb-4e1b-bcaa-fdcdc5493d2a"
  }
}
```

</details>

---

## Privacy

Your API key is kept in your browser's **session storage** — it is cleared automatically when you close the tab and is never written to a server, a database, or any analytics service. The only external service the app communicates with is the [Gemini API](https://ai.google.dev/), using your key, to generate responses.

The app runs entirely in your browser. There is no backend.

