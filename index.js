// index.js (เวอร์ชันอัปเดต)
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve ไฟล์ static จากโฟลเดอร์ public
app.use(express.static(path.join(__dirname, 'public')));

// Import routes
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// Route สำหรับหน้า Login
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Route หลักสำหรับหน้า Feed (index.html)
// ถ้าผู้ใช้เข้าหน้าแรก ให้ส่งไปหน้า login ก่อน
app.get('/', (req, res) => {
    // ในระบบจริงควรมีการเช็ค token ก่อน แต่ในที่นี้จะส่งไปหน้า Feed เลย
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:3000`);
});