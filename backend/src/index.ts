import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { connectDatabase } from './database/connection';
import { errorHandler } from './middleware/error.middleware';
import { requestLogger } from './middleware/logger.middleware';
import { rateLimiter } from './middleware/rateLimiter.middleware';
import { router as authRouter } from './routes/auth.routes';
import { router as productRouter } from './routes/product.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const API_PREFIX = process.env.API_PREFIX || '/api/v1';
const isDev = process.env.NODE_ENV !== 'production';

// 미들웨어
const corsOrigins = isDev
  ? [/^http:\/\/localhost:\d+$/, /^http:\/\/192\.168\./, /^http:\/\/10\./, /^http:\/\/172\./]
  : (process.env.CORS_ORIGIN || '*');

app.use(cors({
  origin: corsOrigins,
  credentials: true,
}));
app.use(express.json());
app.use(requestLogger);
app.use(rateLimiter);

// 상태 확인
app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'healthy', timestamp: new Date().toISOString() } });
});

// 정적 파일 (업로드된 이미지)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ====== 프론트 정적 파일 서빙 (빌드된 결과물) ======
const frontendDist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  console.log(`📦 프론트 빌드 파일 서빙: ${frontendDist}`);
} else {
  console.warn('⚠️  프론트 빌드 파일이 없습니다. frontend/dist 폴더를 확인하세요.');
  console.warn(`   (찾은 경로: ${frontendDist})`);
}

// API 라우트 (JSON 응답 우선)
app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/products`, productRouter);

// SPA fallback: API가 아닌 경로는 index.html 반환
const indexPath = path.join(frontendDist, 'index.html');
app.get('*', (req, res) => {
  // API 경로는 404 JSON
  if (req.path.startsWith(API_PREFIX) || req.path === '/health') {
    return res.status(404).json({ success: false, error: '요청하신 경로를 찾을 수 없습니다.' });
  }
  // 프론트 라우트는 index.html 반환 (SPA)
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ success: false, error: '프론트엔드가 빌드되지 않았습니다.' });
  }
});

// 에러 핸들러
app.use(errorHandler);

// 서버 시작
async function start() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      const interfaces = require('os').networkInterfaces();
      const addresses: string[] = [];
      Object.keys(interfaces).forEach((ifname) => {
        interfaces[ifname]?.forEach((iface: any) => {
          if (!iface.internal && iface.family === 'IPv4') {
            addresses.push(iface.address);
          }
        });
      });
      console.log(`🚀 서버 실행 중: http://localhost:${PORT}`);
      addresses.forEach(addr => console.log(`🌐 네트워크 접속: http://${addr}:${PORT}`));
      console.log(`📡 API 경로: ${API_PREFIX}`);
      console.log(`📱 모바일에서 위 네트워크 주소로 접속하세요!`);
    });
  } catch (error) {
    console.error('❌ 서버 시작 실패:', error);
    process.exit(1);
  }
}

start();
