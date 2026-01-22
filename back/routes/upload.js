import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const __dirname = path.resolve();
const uploadDir = path.join(__dirname, 'uploads');
console.log('__dirname:', __dirname);
console.log('Uploads directory:', uploadDir);

const router = express.Router();

// 确保上传目录存在
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 设置文件存储和上传规则
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);  // 设置文件存储路径为 uploads 文件夹
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));  // 文件名为时间戳+扩展名
  }
});

const upload = multer({ storage: storage });

router.post('/api/upload', upload.array('files'), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).send('No files were uploaded.');
  }

  // 返回文件上传路径
  const fileUrls = req.files.map(file => `http://localhost:3000/uploads/${file.filename}`);
  console.log("Uploaded file URLs:", fileUrls);
  res.json({ success: true, fileUrls });
});

router.use('/uploads', express.static(uploadDir));

router.get('/uploads/:filename', (req, res) => {
  const filePath = path.join(uploadDir, req.params.filename);
  console.log('Requested file:', filePath);

  // 确保文件存在
  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
    return res.status(404).send('File not found.');
  }

  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('Error serving file:', err);
      res.status(500).send('Internal Server Error');
    }
  });
});

export default router;
