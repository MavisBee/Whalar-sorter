# Software Engineering Principles in Wahala Sorter

Building robust applications isn't just about making them work; it's about structuring the code so it's easy to read, maintain, and scale. Here are the core software engineering principles applied in our codebase.

---

## 1. Immutability
**In plain words:** Instead of modifying existing data directly (like changing a word on a piece of paper), you make a brand new copy of the data, apply your changes to the copy, and replace the old data entirely. This prevents unpredictable bugs where data changes when you don't expect it to.

**Where it appears:** 
Every time we update the `tasks` state, we use immutability.
- **Line 66 (Adding a task):** `setTasks([newTask, ...tasks]);` 
  Instead of using `tasks.push(newTask)`, we create a brand new array with the new task at the front, followed by all the old tasks.
- **Line 71 (Deleting a task):** `setTasks(tasks.filter(t => t.id !== id));`
  The `.filter()` method doesn't touch the original array; it returns a completely new array without the deleted task.
- **Line 86 (Dragging a task):** `const updatedTasks = [...tasks];`
  Before we figure out where the dragged task should land, we make a shallow copy of the entire tasks array so we don't accidentally mutate the state directly.

---

## 2. Single Responsibility Principle (SRP)
**In plain words:** A function, component, or module should do exactly one thing. It should have only one "reason to change." If a function is doing math, formatting text, and fetching data all at once, it's doing too much.

**Where it appears:**
- **Lines 30-35:** 
  ```typescript
  const formatTime = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(timestamp);
  };
  ```
  This helper function has one job: taking a raw number (timestamp) and turning it into a human-readable string (like "20:44"). It doesn't care about tasks, states, or UI.

---

## 3. Separation of Concerns
**In plain words:** Organizing your code into distinct sections, where each section handles a separate aspect of the application. Business logic shouldn't be tangled up with display logic, and data storage shouldn't be tangled up with user inputs.

**Where it appears:**
- **Lines 51-53 (Side Effects & Storage):**
  ```typescript
  useEffect(() => {
    localStorage.setItem('wahala-tasks', JSON.stringify(tasks));
  }, [tasks]);
  ```
  The logic for saving data to the browser's local storage is completely isolated into its own `useEffect` block. The functions that add or delete tasks (`addTask`, `deleteTask`) don't need to know *how* or *where* data is saved; they just update the state, and this separate concern handles the persistence.
- **Styles vs Logic:** The visual appearance is separated into `src/index.css` rather than using messy inline styles inside the React component.

---

## 4. Composition (Component Composition)
**In plain words:** Building complex structures by plugging smaller, simpler building blocks (components) into each other, much like building with Lego bricks.

**Where it appears:**
- **Lines 138-200:**
  The entire drag-and-drop architecture is built using composition from the `@hello-pangea/dnd` library.
  ```tsx
  <DragDropContext onDragEnd={onDragEnd}>
    ...
      <Droppable droppableId={column.id}>
        ...
          <Draggable key={task.id} draggableId={task.id} index={index}>
            ...
          </Draggable>
      </Droppable>
  </DragDropContext>
  ```
  Instead of writing one massive, complex component that handles mouse tracking, collision detection, and animation, we compose the UI by wrapping our visual elements inside `DragDropContext` (the overarching manager), `Droppable` (the landing zones), and `Draggable` (the moving items).

---

## 5. Declarative Programming
**In plain words:** Telling the computer *what* you want the final result to look like, instead of giving it step-by-step, manual instructions on *how* to draw it. 

**Where it appears:**
- **Lines 140 & 157 (Rendering Arrays):**
  ```tsx
  {COLUMNS.map((column) => ( ... ))}
  // and
  {tasks.filter(t => t.columnId === column.id).map((task, index) => ( ... ))}
  ```
  Instead of writing a `for` loop that manually creates DOM elements one by one (`document.createElement('div')`), we declare: *"For every column in the COLUMNS array, render this block of UI. For every task in that column, render a Draggable card."* React figures out the step-by-step DOM manipulations under the hood.

---

## 6. Type Safety (Static Typing)
**In plain words:** Defining the exact shape and rules for your data before the code runs. If you tell the system a box is meant for "numbers", it will throw an error before the app even starts if you try to put a "word" inside it.

**Where it appears:**
- **Lines 8-20 (TypeScript Interfaces):**
  ```typescript
  type ColumnType = 'now' | 'soon' | 'later';

  interface Task {
    id: string;
    title: string;
    columnId: ColumnType;
    createdAt: number;
  }
  ```
  By explicitly defining `ColumnType`, we guarantee that a task can never accidentally be assigned to a column named "maybe" or "tomorrow". The compiler will instantly catch it, preventing runtime crashes.
