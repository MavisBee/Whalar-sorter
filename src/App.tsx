import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import { Trash2, Plus, Clock } from 'lucide-react';

// --- Types ---

type ColumnType = 'now' | 'soon' | 'later';

interface Task {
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

// --- App Component ---

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('wahala-tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Fix NEPA issues', columnId: 'now', createdAt: Date.now() },
      { id: '2', title: 'Client meeting at Lekki', columnId: 'soon', createdAt: Date.now() },
      { id: '3', title: 'Reply to messages', columnId: 'later', createdAt: Date.now() },
    ];
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    localStorage.setItem('wahala-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      title: newTaskTitle.trim(),
      columnId: 'now', // Default to Now
      createdAt: Date.now(),
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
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

    // Filter tasks belonging to the destination column
    const destinationTasks = updatedTasks.filter(t => t.columnId === destination.droppableId);
    
    let insertionIndex;
    if (destination.index < destinationTasks.length) {
      // Find the task currently at the destination index in the destination column
      const targetTask = destinationTasks[destination.index];
      insertionIndex = updatedTasks.indexOf(targetTask);
    } else {
      // Find the last task in the destination column
      if (destinationTasks.length > 0) {
        const lastTask = destinationTasks[destinationTasks.length - 1];
        insertionIndex = updatedTasks.indexOf(lastTask) + 1;
      } else {
        // Destination column is empty, just push or keep at current index (which is now taskIndex)
        // Actually, if it's empty, we can just put it at the end or beginning.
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

      <form className="add-task-form" onSubmit={addTask}>
        <input
          type="text"
          className="add-task-input"
          placeholder="What needs to be sorted?"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
        />
        <button type="submit" className="add-task-btn" disabled={!newTaskTitle.trim()}>
          <Plus size={20} />
          <span>Add Task</span>
        </button>
      </form>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {COLUMNS.map((column) => (
            <div key={column.id} className="column-wrapper">
              <div className="column-header">
                <h2 className="column-title">{column.title}</h2>
                <span className="task-count">
                  {tasks.filter(t => t.columnId === column.id).length}
                </span>
              </div>
              
              <Droppable droppableId={column.id}>
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="column"
                  >
                    <div className="task-list">
                      {tasks
                        .filter(t => t.columnId === column.id)
                        .map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`task-card ${snapshot.isDragging ? 'is-dragging' : ''}`}
                              >
                                <div className="task-card-header">
                                  <span className="task-title">{task.title}</span>
                                  <button 
                                    className="delete-btn"
                                    onClick={() => deleteTask(task.id)}
                                    title="Delete task"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                                
                                <div className="task-footer">
                                  <span className={`task-tag tag-${task.columnId}`}>
                                    {task.columnId}
                                  </span>
                                  <div className="task-time">
                                    <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                    <span>{formatTime(task.createdAt)}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                    </div>
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
