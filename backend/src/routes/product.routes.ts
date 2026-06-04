import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authenticate } from '../middleware/auth.middleware';
import { uploadImages, uploadImagesByIndex } from '../middleware/upload.middleware';

const router = Router();

// 제품 등록 (제조사 전용, 이미지 최대 3장)
router.post('/', authenticate, uploadImages, productController.createProduct);

// 내 제품 목록
router.get('/', authenticate, productController.getMyProducts);

// 제품 상세
router.get('/:id', authenticate, productController.getProduct);

// 제품 수정 (개별 이미지 교체)
router.put('/:id', authenticate, uploadImagesByIndex, productController.updateProduct);

export { router };
