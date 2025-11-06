import { useState } from 'react'
import './App.css'
import BlockView from './components/BlockView'
import BlockForm from './components/BlockForm'
import CalendarPage from './components/CalendarPage'
import { useBlocks } from './hooks/useBlocks'

function App() {
  const [activeBlock, setActiveBlock] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingBlock, setEditingBlock] = useState(null)
  const [currentView, setCurrentView] = useState('blocks') // 'blocks' или 'calendar'
  
  const {
    blocks,
    loading,
    error,
    createBlock,
    updateBlock,
    deleteBlock,
    updateBlockItems
  } = useBlocks()

  const handleCreateBlock = () => {
    setEditingBlock(null)
    setIsFormOpen(true)
  }

  const handleEditBlock = (block) => {
    setEditingBlock(block)
    setIsFormOpen(true)
  }

  const handleSaveBlock = async (blockData) => {
    try {
      if (editingBlock) {
        // Редактируем существующий блок
        await updateBlock(editingBlock.id, blockData)
      } else {
        // Создаем новый блок
        const newBlock = await createBlock(blockData)
        setActiveBlock(newBlock.id)
      }
      setIsFormOpen(false)
      setEditingBlock(null)
    } catch (error) {
      console.error('Error saving block:', error)
      alert('Ошибка при сохранении блока')
    }
  }

  const handleDeleteBlock = async (blockId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот блок?')) {
      try {
        await deleteBlock(blockId)
        
        // Если удалили активный блок, переключаемся на первый доступный
        if (activeBlock === blockId) {
          setActiveBlock(blocks[0]?.id || null)
        }
      } catch (error) {
        console.error('Error deleting block:', error)
        alert('Ошибка при удалении блока')
      }
    }
  }

  const handleUpdateBlock = async (updatedBlock) => {
    try {
      await updateBlockItems(updatedBlock.id, updatedBlock.items)
    } catch (error) {
      console.error('Error updating block items:', error)
    }
  }

  const currentBlock = blocks.find(block => block.id === activeBlock) || blocks[0]

  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Загружаем ваши блоки...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="app">
        <div className="error-screen">
          <h2>Ошибка загрузки</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Попробовать снова
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>Planify</h1>
          <p>Твой умный планировщик</p>
        </div>
        <div className="header-right">
          <div className="header-nav">
            <button 
              className={`nav-btn ${currentView === 'blocks' ? 'active' : ''}`}
              onClick={() => setCurrentView('blocks')}
            >
              📋 Мои блоки
            </button>
            <button 
              className={`nav-btn ${currentView === 'calendar' ? 'active' : ''}`}
              onClick={() => setCurrentView('calendar')}
            >
              📅 Общий календарь
            </button>
          </div>
          <button className="user-menu">
            👤 Профиль
          </button>
        </div>
      </header>

      <div className="app-content">
        {currentView === 'blocks' ? (
          <>
            <aside className="sidebar">
              <div className="sidebar-header">
                <h3>Мои блоки</h3>
                <button className="add-block-btn" onClick={handleCreateBlock}>
                  + Новый блок
                </button>
              </div>
              
              <nav className="blocks-list">
                {blocks.map(block => (
                  <div 
                    key={block.id}
                    className={`block-item ${activeBlock === block.id ? 'active' : ''}`}
                    onClick={() => setActiveBlock(block.id)}
                    onDoubleClick={() => handleEditBlock(block)}
                  >
                    <span className="block-icon">
                      {block.type === 'kanban' ? '📋' : 
                       block.type === 'calendar' ? '📅' :
                       block.type === 'notes' ? '📒' : '📝'}
                    </span>
                    <span className="block-title">{block.title}</span>
                    <button 
                      className="block-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteBlock(block.id)
                      }}
                      title="Удалить блок"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </nav>
            </aside>

            <main className="workspace">
              {currentBlock ? (
                <BlockView 
                  block={currentBlock} 
                  onUpdateBlock={handleUpdateBlock}
                />
              ) : (
                <div className="welcome-card">
                  <h2>Добро пожаловать в Planify! 🚀</h2>
                  <p>Создайте свой первый блок чтобы начать работу</p>
                  <button onClick={handleCreateBlock}>
                    + Создать первый блок
                  </button>
                </div>
              )}
            </main>
          </>
        ) : (
          <main className="workspace full-width">
            <CalendarPage blocks={blocks} />
          </main>
        )}
      </div>

      <BlockForm
        block={editingBlock}
        onSave={handleSaveBlock}
        onCancel={() => {
          setIsFormOpen(false)
          setEditingBlock(null)
        }}
        isOpen={isFormOpen}
      />
    </div>
  )
}

export default App