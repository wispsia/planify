const express = require('express');
const { PrismaClient } = require('@prisma/client');

const app = express();
const port = 5000;

// Создаем клиент Prisma
const prisma = new PrismaClient();

app.use(express.json());

// Простейший маршрут - проверяем что сервер работает
app.get('/', (req, res) => {
  res.json({ 
    message: '✅ Сервер работает!',
    timestamp: new Date().toISOString()
  });
});

// Простая проверка базы данных
app.get('/test-db', async (req, res) => {
  try {
    console.log('Проверяем подключение к базе...');
    
    // Простой запрос к базе
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    
    res.json({ 
      success: true,
      message: '✅ База данных подключена!',
      result: result
    });
  } catch (error) {
    console.error('Ошибка базы данных:', error);
    res.json({ 
      success: false,
      error: '❌ Ошибка базы данных: ' + error.message
    });
  }
});

// Создаем тестового пользователя
app.get('/create-test-user', async (req, res) => {
  try {
    console.log('Создаем тестового пользователя...');
    
    const user = await prisma.user.create({
      data: {
        email: `test${Date.now()}@example.com`,
        password: 'test123',
        name: 'Тестовый пользователь'
      }
    });
    
    res.json({ 
      success: true,
      message: '✅ Пользователь создан!',
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Ошибка создания пользователя:', error);
    res.json({ 
      success: false,
      error: '❌ Ошибка создания пользователя: ' + error.message
    });
  }
});

// Получаем всех пользователей
app.get('/users', async (req, res) => {
  try {
    console.log('Получаем пользователей...');
    
    const users = await prisma.user.findMany();
    
    res.json({ 
      success: true,
      users: users,
      count: users.length
    });
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.json({ 
      success: false,
      error: '❌ Ошибка получения пользователей: ' + error.message
    });
  }
});

// Запускаем сервер
app.listen(port, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${port}`);
  console.log(`📊 Prisma Studio: http://localhost:5555`);
});

// Обработка graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});