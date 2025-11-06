import { useState, useEffect } from 'react';
import { blocksAPI, itemsAPI } from '../services/api';

export function useBlocks() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Загружаем блоки при монтировании
  useEffect(() => {
    loadBlocks();
  }, []);

  const loadBlocks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await blocksAPI.getBlocks();
      
      if (response.success) {
        setBlocks(response.blocks);
      } else {
        throw new Error('Failed to load blocks');
      }
    } catch (err) {
      setError(err.message);
      console.error('Error loading blocks:', err);
    } finally {
      setLoading(false);
    }
  };

  const createBlock = async (blockData) => {
    try {
      const response = await blocksAPI.createBlock(blockData);
      
      if (response.success) {
        setBlocks(prev => [...prev, response.block]);
        return response.block;
      } else {
        throw new Error('Failed to create block');
      }
    } catch (err) {
      console.error('Error creating block:', err);
      throw err;
    }
  };

  const updateBlock = async (blockId, blockData) => {
    try {
      const response = await blocksAPI.updateBlock(blockId, blockData);
      
      if (response.success) {
        setBlocks(prev => prev.map(block => 
          block.id === blockId ? response.block : block
        ));
      } else {
        throw new Error('Failed to update block');
      }
    } catch (err) {
      console.error('Error updating block:', err);
      throw err;
    }
  };

  const deleteBlock = async (blockId) => {
    try {
      const response = await blocksAPI.deleteBlock(blockId);
      
      if (response.success) {
        setBlocks(prev => prev.filter(block => block.id !== blockId));
      } else {
        throw new Error('Failed to delete block');
      }
    } catch (err) {
      console.error('Error deleting block:', err);
      throw err;
    }
  };

  const updateBlockItems = async (blockId, items) => {
    try {
      // Обновляем локальное состояние сразу для мгновенного отклика UI
      setBlocks(prev => prev.map(block =>
        block.id === blockId ? { ...block, items } : block
      ));

      // Здесь потом добавим вызов API для сохранения на сервере
      console.log('Updating block items:', blockId, items);
      
    } catch (err) {
      console.error('Error updating block items:', err);
      // В случае ошибки можно откатить изменения
      throw err;
    }
  };

  return {
    blocks,
    loading,
    error,
    createBlock,
    updateBlock,
    deleteBlock,
    updateBlockItems,
    refetch: loadBlocks
  };
}