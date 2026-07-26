# Установка npm зависимостей
echo "📦 Installing dependencies..."
npm install

# Генерация Prisma Client
echo "⚙️ Generating Prisma Client..."
npm run db:generate

# Миграции базы
echo "🗄 Deploying database migrations..."
npm run db:deploy

# Сборка TypeScript
echo "🏗 Building project..."
npm run build

echo "✅ Setup complete!"

echo "▶️ Starting bot..."
npm start