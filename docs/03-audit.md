# 🛡️ Code Audit: Wahala Sorter

Listen closely. Building a tool that works is the first step. Building a tool that is **resilient**, **efficient**, and **scalable** is what separates a coder from an engineer. I have audited the codebase, and while the foundation is solid, there are cracks that will fail you as the "chaos" grows.

Here is what you must fix, and why.

---

## 1. Vulnerability: The "Fragile Identity" Problem
**The Offense:** 
```typescript
id: Math.random().toString(36).substring(2, 9)
```
**The Lesson:** `Math.random()` is not truly random; it is pseudo-random. In a high-concurrency environment or over long periods, you risk "ID collisions"—two tasks getting the same ID. This would break your drag-and-drop logic and your deletion logic.
**The Fix:** Use `crypto.randomUUID()` for cryptographically strong, unique identifiers.

---

## 2. Performance: The "Repeating Homework" Issue
**The Offense:** 
```tsx
{COLUMNS.map((column) => (
  ...
  {tasks.filter(t => t.columnId === column.id).map(...)}
))}
```
**The Lesson:** You are filtering the *entire* task list for every single column. If you have 3 columns and 1,000 tasks, you are checking 3,000 items every time the screen updates. This is inefficient. 
**The Fix:** Group your tasks by `columnId` once before rendering. This is called "pre-processing."

---

## 3. Performance: The "Nervous Re-render"
**The Offense:** The state `newTaskTitle` lives in the same component as the entire Task Board.
**The Lesson:** Every time the user types a single letter in the input box, the **entire** board, all columns, and all task cards are re-evaluated by React. This makes the UI feel "heavy" as the board grows.
**The Fix:** Move the input logic into a separate `TaskInput` component. Let it manage its own local state.

---

## 4. Principle Violation: The "God Component" (SRP)
**The Offense:** `App.tsx` is over 200 lines long. It is a "God Component"—it knows too much and does too much.
**The Lesson:** The **Single Responsibility Principle** dictates that a component should do one thing. `App` is currently:
1. Managing state.
2. Handling persistence.
3. Defining business logic for dragging.
4. Defining business logic for formatting.
5. Rendering the Header.
6. Rendering the Form.
7. Rendering the Columns.
8. Rendering the Cards.
**The Fix:** Decompose. Create `TaskCard`, `Column`, and `TaskInput` components.

---

## 5. Resilience: The "Silent Crash" (Error Handling)
**The Offense:** 
```typescript
const saved = localStorage.getItem('wahala-tasks');
return saved ? JSON.parse(saved) : [...]
```
**The Lesson:** You are trusting external data. If a user (or another script) puts bad data in `localStorage`, `JSON.parse` will throw an error and your entire app will go white (crash).
**The Fix:** Wrap the parsing in a `try...catch` block and validate the data shape.

---

# 📝 THE COMMANDS

I demand the following changes to be implemented immediately to move this project from "prototype" to "production-grade."

1. **Modularize**: Break the UI into sub-components.
2. **Optimize**: Group tasks by column before the render phase.
3. **Harden**: Use `crypto` for IDs and add error boundaries to data parsing.
4. **Isolate**: Decouple the input state from the board state.
