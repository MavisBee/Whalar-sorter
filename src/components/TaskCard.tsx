import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Trash2, Clock } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  columnId: string;
  createdAt: number;
}

interface TaskCardProps {
  task: Task;
  index: number;
  onDelete: (id: string) => void;
  formatTime: (timestamp: number) => string;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, index, onDelete, formatTime }) => {
  return (
    <Draggable draggableId={task.id} index={index}>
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
              onClick={() => onDelete(task.id)}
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
  );
};
