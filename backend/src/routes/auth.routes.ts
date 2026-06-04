import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// 소비자 회원가입
router.post('/register/consumer', authController.registerConsumer);

// 제조사 회원가입
router.post('/register/manufacturer', authController.registerManufacturer);

// 로그인 (소비자: 휴대폰, 제조사: 이메일)
router.post('/login', authController.login);

// 이메일 중복 체크
router.post('/check-email', authController.checkEmail);

// 인증번호 발송 (휴대폰 / 이메일)
router.post('/send-code', authController.sendCode);

// 인증번호 확인
router.post('/verify-code', authController.verifyCode);

// 프로필 조회 (JWT 인증 필요)
router.get('/profile', authenticate, authController.getProfile);

export { router };
