import React, { useState, useEffect, useMemo } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { TaskInput } from './components/TaskInput';
import { Column } from './components/Column';

// --- Types ---

export type ColumnType = 'now' | 'soon' | 'later';

export interface Task {
  id: string;
  title: string;
  columnId: ColumnType;
  createdAt: number;
}

interface ColumnData {
  id: ColumnType;
  title: string;
}

const COLUMNS: ColumnData[] = [
  { id: 'now', title: 'Now' },
  { id: 'soon', title: 'Soon' },
  { id: 'later', title: 'Later' },
];

// --- Helper Functions ---

const formatTime = (timestamp: number) => {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp);
};

const getInitialTasks = (): Task[] => {
  try {
    const saved = localStorage.getItem('wahala-tasks');
    if (!saved) return [
      { id: '1', title: 'Fix NEPA issues', columnId: 'now', createdAt: Date.now() },
      { id: '2', title: 'Client meeting at Lekki', columnId: 'soon', createdAt: Date.now() },
      { id: '3', title: 'Reply to messages', columnId: 'later', createdAt: Date.now() },
    ];
    
    const parsed = JSON.parse(saved);
    // Simple validation: check if it's an array
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to parse tasks from localStorage:', error);
    return [];
  }
};

// --- App Component ---

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(getInitialTasks);

  useEffect(() => {
    localStorage.setItem('wahala-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Performance Fix: Group tasks once per render using useMemo
  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {
      now: [],
      soon: [],
      later: []
    };
    tasks.forEach(task => {
      if (groups[task.columnId]) {
        groups[task.columnId].push(task);
      }
    });
    return groups;
  }, [tasks]);

  const addTask = (title: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(), // Vulnerability Fix: Strong unique IDs
      title,
      columnId: 'now',
      createdAt: Date.now(),
    };

    setTasks([newTask, ...tasks]);
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const updatedTasks = [...tasks];
    const taskIndex = updatedTasks.findIndex(t => t.id === draggableId);
    if (taskIndex === -1) return;

    const [movedTask] = updatedTasks.splice(taskIndex, 1);
    movedTask.columnId = destination.droppableId as ColumnType;

    const destinationTasks = updatedTasks.filter(t => t.columnId === destination.droppableId);
    
    let insertionIndex;
    if (destination.index < destinationTasks.length) {
      const targetTask = destinationTasks[destination.index];
      insertionIndex = updatedTasks.indexOf(targetTask);
    } else {
      if (destinationTasks.length > 0) {
        const lastTask = destinationTasks[destinationTasks.length - 1];
        insertionIndex = updatedTasks.indexOf(lastTask) + 1;
      } else {
        insertionIndex = updatedTasks.length; 
      }
    }

    updatedTasks.splice(insertionIndex, 0, movedTask);
    setTasks(updatedTasks);
  };

  return (
    <div className="container">
      <header>
        <h1>Wahala Sorter</h1>
        <p className="subtitle">Sort the chaos, win the day.</p>
      </header>

      {/* Performance Fix: Isolated input component */}
      <TaskInput onAddTask={addTask} />

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {COLUMNS.map((column) => (
            <Column 
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={groupedTasks[column.id]}
              onDeleteTask={deleteTask}
              formatTime={formatTime}
            />
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
