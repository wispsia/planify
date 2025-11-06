import { useState } from 'react';

function NotesView({ items, onUpdateItems }) {
  const [newNoteText, setNewNoteText] = useState('');

  const addNote = () => {
    if (newNoteText.trim()) {
      const newNote = {
        id: Date.now(),
        title: newNoteText.length > 30 ? newNoteText.substring(0, 30) + '...' : newNoteText,
        content: newNoteText,
        type: 'note',
        createdAt: new Date()
      };
      onUpdateItems([...items, newNote]);
      setNewNoteText('');
    }
  };

  const addLink = () => {
    const url = prompt('Введите URL:');
    if (url) {
      const title = prompt('Введите название ссылки:') || url;
      const newLink = {
        id: Date.now(),
        title: title,
        content: url,
        type: 'link',
        createdAt: new Date()
      };
      onUpdateItems([...items, newLink]);
    }
  };

  const deleteItem = (itemId) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    onUpdateItems(updatedItems);
  };

  const openLink = (url) => {
    window.open(url, '_blank');
  };

  return (
    <div className="notes-view">
      <div className="notes-header">
        <h3>Заметки и ссылки</h3>
        
        <div className="notes-actions">
          <div className="add-note-form">
            <input
              type="text"
              placeholder="Добавить новую заметку..."
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addNote()}
            />
            <button onClick={addNote}>+ Заметка</button>
          </div>
          
          <button className="add-link-btn" onClick={addLink}>
            + Ссылка
          </button>
        </div>
      </div>

      <div className="notes-grid">
        {items.map(item => (
          <div key={item.id} className={`note-item ${item.type}`}>
            {item.type === 'note' && (
              <>
                <div className="note-content">
                  <div className="note-title">{item.title}</div>
                  <div className="note-text">{item.content}</div>
                </div>
                <div className="note-actions">
                  <span className="note-date">
                    {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                  </span>
                  <button 
                    className="delete-btn"
                    onClick={() => deleteItem(item.id)}
                  >
                    ×
                  </button>
                </div>
              </>
            )}
            
            {item.type === 'link' && (
              <>
                <div className="link-content" onClick={() => openLink(item.content)}>
                  <div className="link-icon">🔗</div>
                  <div className="link-info">
                    <div className="link-title">{item.title}</div>
                    <div className="link-url">{item.content}</div>
                  </div>
                </div>
                <div className="note-actions">
                  <button 
                    className="delete-btn"
                    onClick={() => deleteItem(item.id)}
                  >
                    ×
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
        
        {items.length === 0 && (
          <div className="empty-notes">
            <p>Пока нет заметок или ссылок</p>
            <p>Добавьте первую заметку или ссылку чтобы начать</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default NotesView;