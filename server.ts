import express, { Request, Response } from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
app.use(cors());
app.use(express.json());

// ตั้งค่าเชื่อมต่อฐานข้อมูล XAMPP (รหัสผ่านเริ่มต้นเป็นค่าว่าง)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'todo_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// GET: ดึงรายการ Todo ทั้งหมด
app.get('/todos', async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query('SELECT * FROM todos ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// POST: เพิ่มรายการ Todo ใหม่
app.post('/todos', async (req: Request, res: Response) => {
  try {
    const { title } = req.body;
    const [result] = await pool.query('INSERT INTO todos (title) VALUES (?)', [title]);
    res.status(201).json({ id: (result as any).insertId, title, is_completed: 0 });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// PUT: อัปเดตสถานะ Todo
app.put('/todos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { is_completed } = req.body;
    await pool.query('UPDATE todos SET is_completed = ? WHERE id = ?', [is_completed, id]);
    res.json({ message: 'Updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE: ลบรายการ Todo
app.delete('/todos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM todos WHERE id = ?', [id]);
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// เปิด Server ที่พอร์ต 3333
const PORT = 3333;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});