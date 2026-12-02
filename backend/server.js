import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import todoRoutes from './routes/todoRoutes.js';
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.json({ message: 'Todo API is running' }));
app.use('/api/todos', todoRoutes);
app.use((err, req, res, next) => {
  console.error(err.message);
  const status = err.status === 400 || err.name === 'ValidationError' ? 400 : 500;
  res.status(status).json({ message: status === 400 ? 'Invalid request' : 'Server error' });
});
await connectDB();
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
