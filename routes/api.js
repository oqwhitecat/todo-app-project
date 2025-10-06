// routes/api.js

const express = require('express');
const axios = require('axios');
const router = express.Router();

const API_KEY = process.env.API_KEY;
const API_BASE_URL = process.env.API_BASE_URL;

// --- Mock Database (จำลองฐานข้อมูล) ---
let posts = [];
let postIdCounter = 1;

// ข้อมูลนักศึกษาจำลอง (เพิ่มเข้ามาใหม่)
const mockUsers = [
    { id: 1, name: "สมชาย ใจดี", studentId: "68xxxxxxxx", entryYear: 68 },
    { id: 2, name: "สมหญิง รักเรียน", studentId: "68xxxxxxxx", entryYear: 68 },
    { id: 3, name: "มานะ บากบั่น", studentId: "67xxxxxxxx", entryYear: 67 },
];
// ------------------------------------

/**
 * ฟังก์ชันที่ 1: ล็อกอินเข้าสู่ระบบ
 */
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    try {
        const response = await axios.post(`${API_BASE_URL}/signin`, 
            { email, password },
            { headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY } }
        );
        res.json(response.data);
    } catch (error) {
        console.error('Login error:', error.response ? error.response.data : error.message);
        res.status(error.response ? error.response.status : 500).json({ 
            error: 'Login failed', 
            details: error.response ? error.response.data : 'An unexpected error occurred' 
        });
    }
});

/**
 * ฟังก์ชันที่ 2: ดูสมาชิกในชั้นปี (เพิ่มเข้ามาใหม่)
 */
router.get('/users/year/:year', (req, res) => {
    const year = parseInt(req.params.year, 10);
    const usersInYear = mockUsers.filter(user => user.entryYear === year);
    res.json(usersInYear);
});


// Middleware สำหรับตรวจสอบ Token (ข้ามไปก่อน)
const authenticateToken = (req, res, next) => {
    console.log("Token authentication middleware (skipped for now)");
    next();
};

/**
 * ฟังก์ชันที่ 3: โพสต์สถานะ
 */
router.post('/posts', authenticateToken, (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ error: 'Message content is required' });
    }
    const newPost = {
        id: postIdCounter++,
        message: message,
        author: "Anonymous",
        createdAt: new Date(),
        likes: [], // เปลี่ยนเป็น Array เพื่อเก็บ userId
        comments: []
    };
    posts.unshift(newPost);
    res.status(201).json(newPost);
});

// Endpoint สำหรับดึงโพสต์ทั้งหมด
router.get('/posts', (req, res) => {
    res.json(posts);
});

/**
 * ฟังก์ชันที่ 4: คอมเมนต์สถานะ
 */
router.post('/posts/:postId/comments', authenticateToken, (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.postId));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Comment text is required' });

    const newComment = { id: post.comments.length + 1, text, author: "Anonymous", createdAt: new Date() };
    post.comments.push(newComment);
    res.status(201).json(newComment);
});

/**
 * ฟังก์ชันที่ 5: Like สถานะ
 */
router.post('/posts/:postId/like', authenticateToken, (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.postId));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    
    // จำลองว่ามี userId จาก token
    const userId = "user123"; 
    if (!post.likes.includes(userId)) {
        post.likes.push(userId);
    }
    res.json({ message: 'Post liked successfully', likes: post.likes.length });
});

/**
 * ฟังก์ชันที่ 5: Unlike สถานะ
 */
router.post('/posts/:postId/unlike', authenticateToken, (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.postId));
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const userId = "user123";
    const userIndex = post.likes.indexOf(userId);
    if (userIndex > -1) {
        post.likes.splice(userIndex, 1);
    }
    res.json({ message: 'Post unliked successfully', likes: post.likes.length });
});

module.exports = router;