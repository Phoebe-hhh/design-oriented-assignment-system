import express from 'express';
import { refreshAccessToken } from '../controllers/tokenController.js'; // 引入刷新 token 的控制器

const router = express.Router();

// 刷新 Token 路由
router.post('/refresh-token', refreshAccessToken);

export default router;
