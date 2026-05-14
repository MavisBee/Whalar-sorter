import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { TaskCard } from './TaskCard';

interface Task {
  id: string;
  title: string;
  columnId: string;
  createdAt: number;
}

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  formatTime: (timestamp: number) => string;
}

export const Column: React.FC<ColumnProps> = ({ id, title, tasks, onDeleteTask, formatTime }) => {
  return (
    <div className="column-wrapper">
      <div className="column-header">
        <h2 className="column-title">{title}</h2>
        <span className="task-count">{tasks.length}</span>
      </div>
      
      <Droppable droppableId={id}>
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="column"
          >
            <div className="task-list">
              {tasks.map((task, index) => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  index={index} 
                  onDelete={onDeleteTask} 
                  formatTime={formatTime}
                />
              ))}
            </div>
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};
