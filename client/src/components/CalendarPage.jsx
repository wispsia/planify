import { useState } from 'react';

function CalendarPage({ blocks }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [selectedDate, setSelectedDate] = useState(null);

  // Собираем ВСЕ задачи из ВСЕХ блоков с дедлайнами
  const allTasksWithDeadlines = blocks.flatMap(block => 
    (block.items || []).filter(item => item.deadline).map(item => ({
      ...item,
      blockTitle: block.title,
      blockId: block.id
    }))
  );

  // Навигация по календарю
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

  const goToToday = () => setCurrentDate(new Date());

  // Получаем задачи на конкретную дату
  const getTasksForDate = (date) => {
    return allTasksWithDeadlines.filter(task => {
      const taskDate = new Date(task.deadline);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  // Рендер месяца с корректными датами
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Корректное начало недели (понедельник)
    let startDay = firstDay.getDay();
    if (startDay === 0) startDay = 6; // Воскресенье -> последний день
    else startDay -= 1; // Сдвигаем к понедельнику

    const days = [];
    
    // Дни предыдущего месяца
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
    
    // Дни текущего месяца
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
                title={`${task.title} (${task.blockTitle})`}
              >
                {task.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    // Дни следующего месяца
    const totalCells = 42; // 6 недель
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
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay() + 1); // Начало с понедельника
    
    const weekDays = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dayTasks = getTasksForDate(date);
      const isToday = new Date().toDateString() === date.toDateString();
      const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();
      
      weekDays.push(
        <div 
          key={i} 
          className={`week-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => setSelectedDate(date)}
        >
          <div className="week-day-header">
            <div className="day-name">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i]}
            </div>
            <div className="day-number">{date.getDate()}</div>
          </div>
          <div className="week-day-tasks">
            {dayTasks.map(task => (
              <div 
                key={task.id} 
                className={`calendar-task ${task.completed ? 'completed' : ''}`}
              >
                <span className="task-block">[{task.blockTitle}]</span> {task.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    return weekDays;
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
                <div className="task-block">Блок: {task.blockTitle}</div>
              </div>
              <div className={`task-status ${task.completed ? 'completed' : 'pending'}`}>
                {task.completed ? '✓' : '○'}
              </div>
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
    <div className="calendar-page">
      <div className="calendar-header">
        <h3>📅 Общий календарь</h3>
        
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
            {view === 'day' && currentDate.toLocaleDateString('ru-RU', { 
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
        
        {view === 'week' && (
          <div className="week-view">
            <div className="week-grid">
              {renderWeekView()}
            </div>
          </div>
        )}
        
        {view === 'day' && renderDayView()}
      </div>

      <div className="calendar-sidebar">
        <h4>📋 Ближайшие дедлайны</h4>
        <div className="upcoming-tasks">
          {allTasksWithDeadlines
            .filter(task => new Date(task.deadline) >= new Date())
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .slice(0, 8)
            .map(task => (
              <div key={task.id} className="upcoming-task">
                <div className="task-title">{task.title}</div>
                <div className="task-block">[{task.blockTitle}]</div>
                <div className="task-deadline">
                  {new Date(task.deadline).toLocaleDateString('ru-RU')}
                </div>
              </div>
            ))
          }
          {allTasksWithDeadlines.filter(task => new Date(task.deadline) >= new Date()).length === 0 && (
            <p className="no-tasks">Нет предстоящих задач</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CalendarPage;