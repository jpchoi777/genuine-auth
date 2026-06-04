import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';

// 소비자 회원가입
export async function registerConsumer(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password, phone, birth_date, address, detail_address } = req.body;

    // 필수 필드 검증
    if (!name || !email || !password || !phone || !birth_date || !address) {
      return res.status(400).json({
        success: false,
        error: '모든 필수 항목을 입력해주세요.',
        code: 'MISSING_FIELDS',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: '비밀번호는 6자 이상이어야 합니다.',
        code: 'WEAK_PASSWORD',
      });
    }

    const result = await authService.registerConsumer({ name, email, password, phone, birth_date, address, detail_address });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// 제조사 회원가입
export async function registerManufacturer(req: Request, res: Response, next: NextFunction) {
  try {
    const { company_name, password, business_number, business_address, business_detail_address, business_phone, ceo_name, company_email } = req.body;

    if (!company_name || !password || !business_number || !business_address || !business_phone || !ceo_name || !company_email) {
      return res.status(400).json({
        success: false,
        error: '모든 필수 항목을 입력해주세요.',
        code: 'MISSING_FIELDS',
      });
    }

    const result = await authService.registerManufacturer({
      company_name, password, business_number, business_address, business_detail_address, business_phone, ceo_name, company_email,
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// 로그인
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { login_id, password } = req.body;
    if (!login_id || !password) {
      return res.status(400).json({
        success: false,
        error: '아이디와 비밀번호를 입력해주세요.',
        code: 'MISSING_FIELDS',
      });
    }
    const result = await authService.login(login_id, password);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// 이메일 중복 체크
export async function checkEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: '이메일을 입력해주세요.' });
    }
    const result = await authService.checkEmailExists(email);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// 프로필 조회 (JWT 필요)
export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: '인증이 필요합니다.' });
    }
    const result = await authService.getProfile(userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// 인증번호 발송
export async function sendCode(req: Request, res: Response, next: NextFunction) {
  try {
    const { target, type } = req.body;
    if (!target || !type) {
      return res.status(400).json({ success: false, error: '대상과 유형을 입력해주세요.' });
    }
    const result = await authService.sendVerificationCode(target, type);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// 인증번호 확인
export async function verifyCode(req: Request, res: Response, next: NextFunction) {
  try {
    const { target, code, type } = req.body;
    if (!target || !code || !type) {
      return res.status(400).json({ success: false, error: '필수 항목을 입력해주세요.' });
    }
    const result = await authService.verifyCode(target, code, type);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
