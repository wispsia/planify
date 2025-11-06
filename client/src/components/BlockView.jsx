import { useState } from 'react'
import ListView from './ListView'
import KanbanView from './KanbanView'
import CalendarView from './CalendarView'
import NotesView from './NotesView'

function BlockView({ block, onUpdateBlock }) {
  const [activeView, setActiveView] = useState(block.type || 'list')

  const handleUpdateItems = (updatedItems) => {
    onUpdateBlock({
      ...block,
      items: updatedItems
    })
  }

  const renderView = () => {
    switch (activeView) {
      case 'list':
        return <ListView items={block.items || []} onUpdateItems={handleUpdateItems} />
      case 'kanban':
        return <KanbanView items={block.items || []} onUpdateItems={handleUpdateItems} />
      case 'calendar':
        return <CalendarView items={block.items || []} onUpdateItems={handleUpdateItems} />
      case 'notes':
        return <NotesView items={block.items || []} onUpdateItems={handleUpdateItems} />
      default:
        return <ListView items={block.items || []} onUpdateItems={handleUpdateItems} />
    }
  }

  return (
    <div className="block-view">
      <div className="block-header">
        <h2>{block.title}</h2>
        
        <div className="view-switcher">
          <button 
            className={activeView === 'list' ? 'active' : ''}
            onClick={() => setActiveView('list')}
          >
            📝 Список
          </button>
          <button 
            className={activeView === 'kanban' ? 'active' : ''}
            onClick={() => setActiveView('kanban')}
          >
            📋 Канбан
          </button>
          <button 
            className={activeView === 'calendar' ? 'active' : ''}
            onClick={() => setActiveView('calendar')}
          >
            📅 Календарь
          </button>
          <button 
            className={activeView === 'notes' ? 'active' : ''}
            onClick={() => setActiveView('notes')}
          >
            📒 Заметки
          </button>
        </div>
      </div>

      <div className="block-content">
        {renderView()}
      </div>
    </div>
  )
}

export default BlockView