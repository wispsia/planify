import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState, useRef, useEffect } from 'react';

// Компонент для сортируемой карточки
function SortableKanbanCard({ item, onEditItem, onDeleteItem }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(item.title);
  const inputRef = useRef(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Фокусируемся на инпуте при начале редактирования
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editText.trim() && editText !== item.title) {
      onEditItem(item.id, editText);
    } else {
      setEditText(item.title);
    }
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditText(item.title);
      setIsEditing(false);
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (window.confirm('Вы уверены, что хотите удалить эту карточку?')) {
      onDeleteItem(item.id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="kanban-card"
    >
      {/* Область для перетаскивания - только иконка */}
      <div className="drag-handle" {...attributes} {...listeners} title="Перетащить">
        ⋮⋮
      </div>
      
      <div className="card-content">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyPress}
            className="card-edit-input"
          />
        ) : (
          <>
            <span className="card-title">{item.title}</span>
            <div className="card-actions">
              <button 
                className="edit-card-btn"
                onClick={handleEditClick}
                title="Редактировать название"
              >
                ✏️
              </button>
              <button 
                className="delete-card-btn"
                onClick={handleDeleteClick}
                title="Удалить карточку"
              >
                🗑️
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Компонент для сортируемой колонки
function SortableKanbanColumn({ column, items, allItems, onUpdateItems, onEditItem, onDeleteItem }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleQuickAdd = () => {
    const newItem = {
      id: Date.now(),
      title: 'Новая задача',
      type: 'task', 
      completed: false,
      column: column.id
    };
    onUpdateItems([...allItems, newItem]);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`kanban-column ${isDragging ? 'dragging' : ''}`}
    >
      <div className="column-header">
        <div className="column-title" {...attributes} {...listeners}>
          <h4>{column.title}</h4>
          <span className="items-count">{items.length}</span>
        </div>
      </div>
      
      <div className="column-content">
        <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
          {items.map(item => (
            <SortableKanbanCard 
              key={item.id} 
              item={item} 
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
            />
          ))}
        </SortableContext>
        
        {/* Кнопка добавления ВСЕГДА внизу колонки */}
        <div className="column-footer">
          <button 
            className="quick-add-btn"
            onClick={handleQuickAdd}
          >
            + Добавить карточку
          </button>
        </div>
      </div>
    </div>
  );
}

function KanbanView({ items, onUpdateItems }) {
  const [activeId, setActiveId] = useState(null);
  
  const columns = [
    { id: 'todo', title: 'Сделать', color: '#D86A6A' },
    { id: 'inProgress', title: 'В процессе', color: '#4FA9A7' },
    { id: 'done', title: 'Готово', color: '#666' }
  ];

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Функция для редактирования названия карточки
  const handleEditItem = (itemId, newTitle) => {
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, title: newTitle } : item
    );
    onUpdateItems(updatedItems);
  };

  // Функция для удаления карточки
  const handleDeleteItem = (itemId) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    onUpdateItems(updatedItems);
  };

  const getItemsByColumn = (columnId) => {
    return items.filter(item => item.column === columnId);
  };

  const findItemColumn = (itemId) => {
    const item = items.find(item => item.id === itemId);
    return item ? item.column : null;
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Находим колонки для active и over элементов
    const activeColumn = findItemColumn(activeId);
    const overColumn = findItemColumn(overId) || overId;

    // Если перетаскиваем между колонками
    if (activeColumn && overColumn && activeColumn !== overColumn) {
      const updatedItems = items.map(item =>
        item.id === activeId ? { ...item, column: overColumn } : item
      );
      onUpdateItems(updatedItems);
      return;
    }

    // Если перетаскиваем внутри одной колонки (меняем порядок)
    if (activeColumn && overColumn && activeColumn === overColumn) {
      const activeItem = items.find(item => item.id === activeId);
      const columnItems = items.filter(item => item.column === activeColumn);
      
      const oldIndex = columnItems.findIndex(item => item.id === activeId);
      const newIndex = columnItems.findIndex(item => item.id === overId);

      if (oldIndex !== newIndex && newIndex >= 0) {
        // Правильно обновляем порядок ВСЕХ items
        const newColumnItems = arrayMove(columnItems, oldIndex, newIndex);
        const otherItems = items.filter(item => item.column !== activeColumn);
        const updatedItems = [...otherItems, ...newColumnItems];
        onUpdateItems(updatedItems);
      }
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeColumn = findItemColumn(activeId);
    const overColumn = findItemColumn(overId) || overId;

    // Если над другой колонкой - меняем колонку
    if (activeColumn && overColumn && activeColumn !== overColumn) {
      const updatedItems = items.map(item =>
        item.id === activeId ? { ...item, column: overColumn } : item
      );
      onUpdateItems(updatedItems);
    }
  };

  const activeItem = activeId ? items.find(item => item.id === activeId) : null;

  return (
    <div className="kanban-view">
      <div className="kanban-header">
        <h3>Канбан доска</h3>
        <div className="kanban-hint">
          💡 Перетаскивайте за значок ⋮⋮. Нажмите ✏️ для редактирования, 🗑️ для удаления.
        </div>
      </div>
      
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <div className="kanban-board">
          <SortableContext items={columns.map(col => col.id)}>
            {columns.map(column => (
              <SortableKanbanColumn
                key={column.id}
                column={column}
                items={getItemsByColumn(column.id)}
                allItems={items}
                onUpdateItems={onUpdateItems}
                onEditItem={handleEditItem}
                onDeleteItem={handleDeleteItem}
              />
            ))}
          </SortableContext>
        </div>

        <DragOverlay>
          {activeItem ? (
            <div className="kanban-card dragging-overlay">
              <div className="drag-handle">⋮⋮</div>
              <div className="card-content">
                <span className="card-title">{activeItem.title}</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

export default KanbanView;