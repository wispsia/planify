import { useState, useEffect } from 'react'

function BlockForm({ block, onSave, onCancel, isOpen }) {
  const [formData, setFormData] = useState({
    title: '',
    type: 'list'
  })

  // Если передан существующий блок - заполняем форму его данными
  useEffect(() => {
    if (block) {
      setFormData({
        title: block.title,
        type: block.type
      })
    } else {
      setFormData({
        title: '',
        type: 'list'
      })
    }
  }, [block])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.title.trim()) {
      onSave({
        ...formData,
        id: block ? block.id : Date.now() // Используем существующий ID или создаем новый
      })
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{block ? 'Редактировать блок' : 'Создать новый блок'}</h3>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Название блока</label>
            <input
              id="title"
              type="text"
              placeholder="Например: Работа, Учеба, Личное..."
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>Тип представления</label>
            <div className="type-options">
              <label className="type-option">
                <input
                  type="radio"
                  value="list"
                  checked={formData.type === 'list'}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                />
                <span className="option-content">
                  <span className="option-icon">📝</span>
                  <span className="option-text">
                    <strong>Список</strong>
                    <small>Простой список задач</small>
                  </span>
                </span>
              </label>

              <label className="type-option">
                <input
                  type="radio"
                  value="kanban"
                  checked={formData.type === 'kanban'}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                />
                <span className="option-content">
                  <span className="option-icon">📋</span>
                  <span className="option-text">
                    <strong>Канбан</strong>
                    <small>Доска с колонками</small>
                  </span>
                </span>
              </label>

              <label className="type-option">
                <input
                  type="radio"
                  value="calendar"
                  checked={formData.type === 'calendar'}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                />
                <span className="option-content">
                  <span className="option-icon">📅</span>
                  <span className="option-text">
                    <strong>Календарь</strong>
                    <small>Планирование по датам</small>
                  </span>
                </span>
              </label>

              <label className="type-option">
                <input
                  type="radio"
                  value="notes"
                  checked={formData.type === 'notes'}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                />
                <span className="option-content">
                  <span className="option-icon">📒</span>
                  <span className="option-text">
                    <strong>Заметки</strong>
                    <small>Текст, ссылки, изображения</small>
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Отмена
            </button>
            <button type="submit" className="btn-primary">
              {block ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BlockForm