import Todo from '../model/Todo.js';
import mongoose from 'mongoose';
const validTitle = title => typeof title === 'string' && title.trim().length > 0;
export async function getTodos(req, res) {
  res.json(await Todo.find().sort({ createdAt: -1, _id: -1 }));
}
export async function createTodo(req, res) {
  const { title } = req.body ?? {};
  if (!validTitle(title)) return res.status(400).json({ message: 'Title is required' });
  res.status(201).json(await Todo.create({ title }));
}
export async function updateTodo(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
  const { title, completed } = req.body ?? {};
  const changes = {};
  if (title !== undefined) {
    if (!validTitle(title)) return res.status(400).json({ message: 'Title is required' });
    changes.title = title;
  }
  if (completed !== undefined) {
    if (typeof completed !== 'boolean') return res.status(400).json({ message: 'Completed must be boolean' });
    changes.completed = completed;
  }
  if (!Object.keys(changes).length) return res.status(400).json({ message: 'No changes supplied' });
  const todo = await Todo.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true });
  if (!todo) return res.status(404).json({ message: 'Task not found' });
  res.json(todo);
}
export async function deleteTodo(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
}
