import { useState } from 'react'

function ListView({ items, onUpdateItems }) {
  const [newItemText, setNewItemText] = useState('')
  const [showDeadlineForm, setShowDeadlineForm] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [deadlineDate, setDeadlineDate] = useState('')
  const [deadlineTime, setDeadlineTime] = useState('12:00')

  const addItem = () => {
  if (newItemText.trim()) {
    const newItem = {
      id: Date.now(),
      title: newItemText,
      type: 'task',
      completed: false,
      column: 'todo', // Автоматически добавляем в колонку "Сделать"
      createdAt: new Date()
    }
    onUpdateItems([...items, newItem])
    setNewItemText('')
  }
}

  const toggleItem = (itemId) => {
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    )
    onUpdateItems(updatedItems)
  }

  const deleteItem = (itemId) => {
    const updatedItems = items.filter(item => item.id !== itemId)
    onUpdateItems(updatedItems)
  }

  const handleSetDeadline = (task) => {
    setSelectedTask(task)
    // Устанавливаем текущую дату по умолчанию
    const today = new Date().toISOString().split('T')[0]
    setDeadlineDate(today)
    setDeadlineTime('12:00')
    setShowDeadlineForm(true)
  }

  const handleSaveDeadline = () => {
    if (selectedTask && deadlineDate) {
      const [hours, minutes] = deadlineTime.split(':')
      const deadline = new Date(deadlineDate)
      deadline.setHours(parseInt(hours), parseInt(minutes))
      
      const updatedItems = items.map(item =>
        item.id === selectedTask.id 
          ? { ...item, deadline: deadline.toISOString() }
          : item
      )
      onUpdateItems(updatedItems)
      setShowDeadlineForm(false)
      setSelectedTask(null)
    }
  }

  const handleRemoveDeadline = (itemId) => {
    const updatedItems = items.map(item =>
      item.id === itemId 
        ? { ...item, deadline: null }
        : item
    )
    onUpdateItems(updatedItems)
  }

  const formatDeadline = (deadline) => {
    const date = new Date(deadline)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    
    if (isToday) {
      return `Сегодня, ${date.toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`
    } else {
      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  return (
    <div className="list-view">
      <div className="list-header">
        <h3>Список задач</h3>
        <div className="add-item-form">
          <input
            type="text"
            placeholder="Добавить новую задачу..."
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
          />
          <button onClick={addItem}>+</button>
        </div>
      </div>

      <div className="items-list">
        {items.map(item => (
          <div key={item.id} className={`list-item ${item.completed ? 'completed' : ''}`}>
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => toggleItem(item.id)}
            />
            <span className="item-text">{item.title}</span>
            
            {/* Показываем дедлайн если есть */}
            {item.deadline && (
              <span 
                className="item-deadline"
                title={new Date(item.deadline).toLocaleString('ru-RU')}
              >
                {formatDeadline(item.deadline)}
                <button 
                  className="remove-deadline-small"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemoveDeadline(item.id)
                  }}
                  title="Удалить дедлайн"
                >
                  ×
                </button>
              </span>
            )}
            
            {/* Кнопка установки дедлайна */}
            <button 
              className={`deadline-btn ${item.deadline ? 'has-deadline' : ''}`}
              onClick={() => handleSetDeadline(item)}
              title={item.deadline ? 'Изменить дедлайн' : 'Установить дедлайн'}
            >
              {item.deadline ? '📅' : '⏰'}
            </button>
            
            <button 
              className="delete-btn"
              onClick={() => deleteItem(item.id)}
            >
              ×
            </button>
          </div>
        ))}
        
        {items.length === 0 && (
          <div className="empty-state">
            <p>Пока нет задач. Добавьте первую!</p>
          </div>
        )}
      </div>

      {/* Форма установки дедлайна */}
      {showDeadlineForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{selectedTask?.deadline ? 'Изменить дедлайн' : 'Установить дедлайн'}</h3>
              <button className="close-btn" onClick={() => setShowDeadlineForm(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <p><strong>Задача:</strong> {selectedTask?.title}</p>
              
              <div className="form-group">
                <label htmlFor="deadline-date">Дата:</label>
                <input 
                  id="deadline-date"
                  type="date" 
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="deadline-time">Время:</label>
                <input 
                  id="deadline-time"
                  type="time" 
                  value={deadlineTime}
                  onChange={(e) => setDeadlineTime(e.target.value)}
                />
              </div>
            </div>
            
            <div className="modal-actions">
              {selectedTask?.deadline && (
                <button 
                  className="btn-danger"
                  onClick={() => {
                    handleRemoveDeadline(selectedTask.id)
                    setShowDeadlineForm(false)
                  }}
                >
                  Удалить дедлайн
                </button>
              )}
              <button className="btn-secondary" onClick={() => setShowDeadlineForm(false)}>
                Отмена
              </button>
              <button className="btn-primary" onClick={handleSaveDeadline}>
                {selectedTask?.deadline ? 'Обновить' : 'Установить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ListView