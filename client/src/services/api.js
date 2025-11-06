const API_BASE = 'http://localhost:5000';

// Общая функция для API запросов
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// API для работы с блоками
export const blocksAPI = {
  // Получить все блоки пользователя
  async getBlocks() {
    // Пока используем mock данные, потом заменим на реальный API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          blocks: [
            {
              id: 1,
              title: 'Работа',
              type: 'list',
              items: [
                { id: 1, title: 'Создать план проекта', type: 'task', completed: true, column: 'done' },
                { id: 2, title: 'Провести встречу с командой', type: 'task', completed: false, column: 'inProgress' }
              ]
            },
            {
              id: 2,
              title: 'Учеба', 
              type: 'kanban',
              items: [
                { id: 3, title: 'Подготовиться к экзамену', type: 'task', completed: false, column: 'todo' }
              ]
            }
          ]
        });
      }, 500); // Имитация задержки сети
    });
  },

  // Создать новый блок
  async createBlock(blockData) {
    console.log('Creating block:', blockData);
    // Пока просто возвращаем данные, потом заменим на реальный API
    return {
      success: true,
      block: {
        ...blockData,
        id: Date.now(),
        items: []
      }
    };
  },

  // Обновить блок
  async updateBlock(blockId, blockData) {
    console.log('Updating block:', blockId, blockData);
    return {
      success: true,
      block: blockData
    };
  },

  // Удалить блок
  async deleteBlock(blockId) {
    console.log('Deleting block:', blockId);
    return { success: true };
  }
};

// API для работы с элементами блоков
export const itemsAPI = {
  // Создать элемент
  async createItem(blockId, itemData) {
    console.log('Creating item:', blockId, itemData);
    return {
      success: true,
      item: {
        ...itemData,
        id: Date.now()
      }
    };
  },

  // Обновить элемент
  async updateItem(itemId, itemData) {
    console.log('Updating item:', itemId, itemData);
    return {
      success: true,
      item: itemData
    };
  },

  // Удалить элемент
  async deleteItem(itemId) {
    console.log('Deleting item:', itemId);
    return { success: true };
  }
};