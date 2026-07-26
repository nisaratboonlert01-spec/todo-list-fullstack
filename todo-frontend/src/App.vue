<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Todo {
  id: number
  title: string
  is_completed: boolean
}

const todos = ref<Todo[]>([])
const newTodo = ref('')

// URL ของ Backend ที่เราทำไว้
const API_URL = 'http://localhost:3333/todos'

// (R - Read) ดึงข้อมูลทั้งหมดจากฐานข้อมูลมาแสดง
const fetchTodos = async () => {
  try {
    const res = await fetch(API_URL)
    const data = await res.json()
    todos.value = data
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการดึงข้อมูล:', error)
  }
}

// (C - Create) ส่งข้อความใหม่ไปบันทึกลงฐานข้อมูล
const addTodo = async () => {
  if (!newTodo.value.trim()) return 
  
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTodo.value }) // is_completed จะเป็น false อัตโนมัติจากฝั่ง Backend
    })
    
    if (res.ok) {
      await fetchTodos() // รีเฟรชข้อมูลใหม่หลังจากเพิ่มเสร็จ
      newTodo.value = '' // ล้างช่องข้อความ
    }
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการเพิ่มข้อมูล:', error)
  }
}

// (U - Update) อัปเดตสถานะ (ติ๊กถูก/เอาออก)
const toggleTodo = async (todo: Todo) => {
  try {
    await fetch(`${API_URL}/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_completed: !todo.is_completed }) // ส่งสถานะตรงข้ามไปอัปเดต
    })
    
    await fetchTodos() // รีเฟรชข้อมูลเพื่ออัปเดตหน้าจอ
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการอัปเดตข้อมูล:', error)
  }
}

// (D - Delete) ลบข้อมูลตาม ID
const deleteTodo = async (id: number) => {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    })
    
    await fetchTodos() // รีเฟรชข้อมูลเพื่อลบรายการออกจากหน้าจอ
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการลบข้อมูล:', error)
  }
}

onMounted(() => {
  fetchTodos()
})
</script>

<template>
  <div class="todo-app">
    <h1>📝 My Todo List</h1>

    <div class="input-section">
      <input 
        v-model="newTodo" 
        @keyup.enter="addTodo" 
        type="text" 
        placeholder="เพิ่มงานที่ต้องทำ..." 
      />
      <button @click="addTodo" class="add-btn">เพิ่ม</button>
    </div>

    <ul class="todo-list">
      <!-- วนลูป (v-for) นำข้อมูลจากฐานข้อมูลมาสร้างเป็นรายการทีละบรรทัด -->
      <li v-for="todo in todos" :key="todo.id" class="todo-item">
        <label class="todo-left">
          <input 
            type="checkbox" 
            :checked="todo.is_completed"
            @change="toggleTodo(todo)"
          />
          <!-- ถ้า is_completed เป็น true ให้ขีดฆ่าข้อความ -->
          <span :style="{ textDecoration: todo.is_completed ? 'line-through' : 'none' }">
            {{ todo.title }}
          </span>
        </label>
        <button @click="deleteTodo(todo.id)" class="delete-btn">ลบ</button>
      </li>
    </ul>
    
    <!-- แจ้งเตือนกรณีไม่มีข้อมูล -->
    <p v-if="todos.length === 0" style="text-align: center; color: #888;">
      ยังไม่มีรายการ ค้นหาอะไรทำหน่อยไหม?
    </p>
  </div>
</template>

<style scoped>
.todo-app {
  max-width: 500px;
  margin: 40px auto;
  padding: 20px;
  font-family: sans-serif;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

h1 {
  text-align: center;
  color: #333;
  margin-bottom: 20px;
}

.input-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

input[type="text"] {
  flex: 1;
  padding: 10px 15px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 16px;
}

button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
}

.add-btn {
  background-color: #4CAF50;
  color: white;
}

.add-btn:hover {
  background-color: #45a049;
}

.todo-list {
  list-style: none;
  padding: 0;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  background: #f9f9f9;
  margin-bottom: 10px;
  border-radius: 6px;
  border: 1px solid #eee;
}

.todo-left {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.delete-btn {
  background-color: #ff4d4f;
  color: white;
  padding: 6px 12px;
  font-size: 14px;
}

.delete-btn:hover {
  background-color: #d9363e;
}
</style>