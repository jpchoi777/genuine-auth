import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as productService from '../services/product.service';

// 제품 등록
export async function createProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: '인증이 필요합니다.' });
    }

    const { name, model_number, description, price, material, origin_country } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: '제품명은 필수입니다.' });
    }

    // 제조사 ID 조회
    const manufacturerId = await productService.getManufacturerIdByUserId(userId);

    // 업로드된 이미지 처리
    const files: any[] = (req as any).files || [];
    const imageUrls = files.map((f: any) => `/uploads/products/${f.filename}`);

    const product = await productService.createProduct({
      manufacturerId,
      name,
      model_number,
      description,
      price: price ? parseFloat(price) : undefined,
      material,
      origin_country,
      imageUrls,
    });

    res.status(201).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
}

// 내 제품 목록
export async function getMyProducts(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: '인증이 필요합니다.' });
    }

    const manufacturerId = await productService.getManufacturerIdByUserId(userId);
    const products = await productService.getProductsByManufacturer(manufacturerId);

    res.json({ success: true, data: { products } });
  } catch (error) {
    next(error);
  }
}

// 제품 정보 수정
// (multipart: price, description, is_active + image_0, image_1, image_2 개별 파일)
export async function updateProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    const id = parseInt(req.params.id, 10);
    if (!userId) {
      return res.status(401).json({ success: false, error: '인증이 필요합니다.' });
    }

    const manufacturerId = await productService.getManufacturerIdByUserId(userId);
    const { price, description, is_active } = req.body;

    // 개별 이미지 처리: 각 인덱스별로 파일이 있으면 교체
    const files = (req as any).files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const imageReplacements: { index: number; url: string }[] = [];

    if (files) {
      for (let i = 0; i < 3; i++) {
        const fieldFiles = files[`image_${i}`];
        if (fieldFiles && fieldFiles.length > 0) {
          imageReplacements.push({ index: i, url: `/uploads/products/${fieldFiles[0].filename}` });
        }
      }
    }

    const updated = await productService.updateProduct(id, manufacturerId, {
      price: price !== undefined ? (price === '' ? null : parseFloat(price)) : undefined,
      description: description !== undefined ? description : undefined,
      is_active: is_active !== undefined ? is_active === 'true' : undefined,
      imageReplacements: imageReplacements.length > 0 ? imageReplacements : undefined,
    });

    res.json({ success: true, data: { product: updated } });
  } catch (error) {
    next(error);
  }
}

// 제품 상세 조회
export async function getProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const product = await productService.getProductById(id);
    res.json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
}
