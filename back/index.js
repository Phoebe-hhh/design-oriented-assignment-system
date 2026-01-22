import dotenv from "dotenv";
console.log("👉 before dotenv, OPENAI:", process.env.OPENAI_API_KEY);
dotenv.config();
console.log("👉 after dotenv, OPENAI:", process.env.OPENAI_API_KEY);
import express from 'express';
import cors from 'cors';



import { login } from './controllers/authController.js'; // 导入认证控制器
import register from './routes/regiester.js';
import courseStatsRouter from './routes/courseStats.js';
import authRoutes from './controllers/authRouter.js';
import coursesRouter from './routes/courses.js';
import assignmentsDetails from './routes/assignmentsDetails.js';
import assigmentsInsert from './routes/assigmentsInsert.js';

//获取提交数据
import submission from './routes/submissions.js';
import submissionsStu from './routes/submissions-stu.js';
import getScores from './routes/getscore.js';
import getTotalScore from './routes/getTotalScore.js';


//获取评价的数据
import getCriteria from './routes/criteria/getCriteria.js';
import getDetailCriteria from './routes/criteria/getDetailCriteria.js';
import insertCriteria from './routes/criteria/insertCriteria.js';
import updateCriteria from './routes/criteria/updateCriteria.js';
import deleteCriteria from './routes/criteria/deleteCriteria.js';
import insertCriteriaGroup from './routes/criteria/insertCriteriaGroup.js';
import deleteCriteriaGroup from './routes/criteria/deleteCriteriaGroup.js';
import updateCriteriaGroup from './routes/criteria/updateCriteriaGroup.js';



//过滤未提交的作业
import getAssignmentStatus from './routes/getAssignmentStatus.js';
//上传
import submitAssignment from './routes/submitAssignment.js';
import submitGrade from './routes/submitGrade.js';


import gradingProgress from './routes/gradingProgress.js';
import changePwd from './routes/changePwd.js';
import { sendSystemNotifications } from './routes/autoNotify.js';
import { createCustomNotification } from './routes/createNotification.js';
import getNotification from './routes/getNotification.js';
import uploadRouter from './routes/upload.js'; 

//日志相关
import postLogAction from './routes/logAction/postLogAction.js';
import autoLogAction from './routes/logAction/autoLogAction.js';
import getLogAction from './routes/logAction/getLogAction.js';

import getUserDetail from './routes/getUserDetail.js';


//review
import reviewRouter from './routes/review.js';
import behaviorRouter from './routes/behavior.js';
import reviewFlagRouter from './routes/reviewFlag.js';
import getEngagementMetrics from './routes/riskCheck/getEngagementMetrics.js';
import getRiskScore from './routes/riskCheck/getRiskScore.js';

import getScoreDistribution from './routes/riskCheck/getScoreDistribution.js';


//ai
import aiRiskAdviceRouter from "./routes/ai/aiRiskAdvice.js";

import cron from 'node-cron';
import multer from 'multer';
import path from 'path';
import fs from 'fs';


// 创建 express 实例
const app = express();
const port = process.env.PORT || 3000;


app.use(cors());
app.use(express.json()); // 解析请求体中的 JSON 数据

// 登录接口
app.post('/login', login); // 使用 authController 中的登录方法

// 注册接口
app.use('/', register);

// 课程计算接口
app.use('/api', courseStatsRouter);

// 课程信息接口
app.use('/api', coursesRouter);

// 作业信息接口
app.use('/api', assignmentsDetails);

// 作业插入接口
app.use('/api', assigmentsInsert);
app.use('/api',submissionsStu);

// 作业提交接口
app.use('/api', submission);

// 评分提交
app.use('/api', submitGrade);

// 查询批改进度
app.use('/api', gradingProgress);

// 修改密码
app.use('/api', changePwd);

// 发布自定义通知
app.post('/create', createCustomNotification);

// 发送系统通知（提前24小时提醒）
app.post('/send-system', sendSystemNotifications);

// 获取通知
app.use('/api', getNotification);

// 上传文件
app.use(uploadRouter);  // 绑定 upload.js 中的路由

//手动日志上传
app.use('/api',postLogAction);

//获取日志信息
app.use('/api',getLogAction);
//自动插入日志
app.use('/api',autoLogAction);

//获取用户信息
app.use(getUserDetail);

//提交作业
app.use('/api',submitAssignment);

//过滤未提交的作业
app.use('/api',getAssignmentStatus);

//获取评价标准
app.use('/api',getCriteria);
app.use('/api',getDetailCriteria);
app.use('/api',insertCriteria);
app.use('/api',updateCriteria);
app.use('/api',deleteCriteria);
app.use('/api',insertCriteriaGroup);
app.use('/api',deleteCriteriaGroup);

app.use('/api',updateCriteriaGroup);

//获取总分
app.use('/api',getTotalScore);

app.use('/api',getScores);

//review
app.use('/api/review', reviewRouter);
app.use('/api/behavior', behaviorRouter);
app.use('/api/review-flag', reviewFlagRouter);

//get risk check data
app.use('/api',getEngagementMetrics);
app.use('/api',getRiskScore);
app.use('/api',getScoreDistribution);

//ai
app.use("/api", aiRiskAdviceRouter);


// 启动服务器
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
