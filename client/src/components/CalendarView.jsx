import { useState } from 'react';

function CalendarView({ items, onUpdateItems }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDeadlineForm, setShowDeadlineForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [deadlineTime, setDeadlineTime] = useState('12:00');

  // Задачи с дедлайнами только из текущего блока
  const tasksWithDeadlines = items.filter(item => item.deadline);

  // Навигация
  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    if (view === 'month') newDate.setMonth(newDate.getMonth() - 1);
    else if (view === 'week') newDate.setDate(newDate.getDate() - 7);
    else newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (view === 'month') newDate.setMonth(newDate.getMonth() + 1);
    else if (view === 'week') newDate.setDate(newDate.getDate() + 7);
    else newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Получаем задачи на дату
  const getTasksForDate = (date) => {
    return tasksWithDeadlines.filter(task => {
      const taskDate = new Date(task.deadline);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  // Добавление/изменение дедлайна
  const handleAddDeadline = (task, date) => {
    setSelectedTask(task);
    setSelectedDate(date);
    setDeadlineTime('12:00');
    setShowDeadlineForm(true);
  };

  const handleSaveDeadline = () => {
    if (selectedTask && selectedDate) {
      const [hours, minutes] = deadlineTime.split(':');
      const deadline = new Date(selectedDate);
      deadline.setHours(parseInt(hours), parseInt(minutes));
      
      const updatedItems = items.map(item =>
        item.id === selectedTask.id 
          ? { ...item, deadline: deadline.toISOString() }
          : item
      );
      onUpdateItems(updatedItems);
      setShowDeadlineForm(false);
      setSelectedTask(null);
      setSelectedDate(null);
    }
  };

  const handleRemoveDeadline = (taskId) => {
    const updatedItems = items.map(item =>
      item.id === taskId 
        ? { ...item, deadline: null }
        : item
    );
    onUpdateItems(updatedItems);
  };

  // Рендер месяца
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    let startDay = firstDay.getDay();
    if (startDay === 0) startDay = 6;
    else startDay -= 1;

    const days = [];
    
    // Предыдущий месяц
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const date = new Date(year, month - 1, day);
      days.push(
        <div key={`prev-${day}`} className="calendar-day other-month">
          <div className="day-number">{day}</div>
        </div>
      );
    }
    
    // Текущий месяц
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayTasks = getTasksForDate(date);
      const isToday = new Date().toDateString() === date.toDateString();
      const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();
      
      days.push(
        <div 
          key={day} 
          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => setSelectedDate(date)}
        >
          <div className="day-number">{day}</div>
          <div className="day-tasks">
            {dayTasks.map(task => (
              <div 
                key={task.id} 
                className={`calendar-task ${task.completed ? 'completed' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddDeadline(task, date);
                }}
                title={`${task.title} - ${new Date(task.deadline).toLocaleTimeString('ru-RU', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}`}
              >
                {task.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    // Следующий месяц
    const totalCells = 42;
    const nextMonthDays = totalCells - days.length;
    for (let day = 1; day <= nextMonthDays; day++) {
      const date = new Date(year, month + 1, day);
      days.push(
        <div key={`next-${day}`} className="calendar-day other-month">
          <div className="day-number">{day}</div>
        </div>
      );
    }
    
    return days;
  };

  // Рендер недели
  const renderWeekView = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay() + 1);
    
    return (
      <div className="week-view">
        <div className="week-grid">
          {Array.from({ length: 7 }, (_, i) => {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            const dayTasks = getTasksForDate(date);
            const isToday = new Date().toDateString() === date.toDateString();
            const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();
            
            return (
              <div 
                key={i} 
                className={`week-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDate(date)}
              >
                <div className="week-day-header">
                  <div className="day-name">{['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i]}</div>
                  <div className="day-number">{date.getDate()}</div>
                </div>
                <div className="week-day-tasks">
                  {dayTasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`calendar-task ${task.completed ? 'completed' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddDeadline(task, date);
                      }}
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Рендер дня
  const renderDayView = () => {
    const date = selectedDate || currentDate;
    const dayTasks = getTasksForDate(date);
    
    return (
      <div className="day-view">
        <div className="day-header">
          <h4>{date.toLocaleDateString('ru-RU', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</h4>
        </div>
        <div className="day-tasks-list">
          {dayTasks.map(task => (
            <div key={task.id} className="day-task-item">
              <div className="task-time">
                {new Date(task.deadline).toLocaleTimeString('ru-RU', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
              <div className="task-info">
                <div className="task-title">{task.title}</div>
              </div>
              <button 
                className="remove-deadline-btn"
                onClick={() => handleRemoveDeadline(task.id)}
                title="Удалить дедлайн"
              >
                ×
              </button>
            </div>
          ))}
          {dayTasks.length === 0 && (
            <div className="no-tasks">Нет задач на этот день</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <h3>Календарь блока</h3>
        
        <div className="calendar-controls">
          <div className="view-switcher">
            <button className={view === 'month' ? 'active' : ''} onClick={() => setView('month')}>
              Месяц
            </button>
            <button className={view === 'week' ? 'active' : ''} onClick={() => setView('week')}>
              Неделя
            </button>
            <button className={view === 'day' ? 'active' : ''} onClick={() => setView('day')}>
              День
            </button>
          </div>
          
          <div className="navigation">
            <button onClick={goToPrevious}>‹</button>
            <button onClick={goToToday}>Сегодня</button>
            <button onClick={goToNext}>›</button>
          </div>
          
          <div className="current-period">
            {view === 'month' && currentDate.toLocaleDateString('ru-RU', { 
              month: 'long', 
              year: 'numeric' 
            })}
            {view === 'week' && `Неделя ${Math.ceil(currentDate.getDate() / 7)}`}
            {view === 'day' && (selectedDate || currentDate).toLocaleDateString('ru-RU', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long' 
            })}
          </div>
        </div>
      </div>

      <div className="calendar-body">
        {view === 'month' && (
          <div className="month-view">
            <div className="week-days">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => (
                <div key={day} className="week-day-header">{day}</div>
              ))}
            </div>
            <div className="month-grid">
              {renderMonthView()}
            </div>
          </div>
        )}
        
        {view === 'week' && renderWeekView()}
        {view === 'day' && renderDayView()}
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
              <p><strong>Дата:</strong> {selectedDate?.toLocaleDateString('ru-RU')}</p>
              
              <div className="form-group">
                <label>Время:</label>
                <input 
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
                    handleRemoveDeadline(selectedTask.id);
                    setShowDeadlineForm(false);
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
  );
}

export default CalendarView;