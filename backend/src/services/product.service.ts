import { query, transaction } from '../database/connection';
import { ApiError } from '../middleware/error.middleware';
import path from 'path';
import fs from 'fs';

const uploadDir = path.join(__dirname, '../../uploads/products');

// 제품 등록 (제조사)
export async function createProduct(data: {
  manufacturerId: number;
  name: string;
  model_number?: string;
  description?: string;
  price?: number;
  material?: string;
  origin_country?: string;
  imageUrls: string[];
}) {
  // 인증 코드 생성 (고유값)
  const certCode = `CERT-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const result = await query(
    `INSERT INTO products
       (manufacturer_id, name, model_number, description, price, material,
        origin_country, certification_code, image_urls, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
     RETURNING *`,
    [
      data.manufacturerId,
      data.name,
      data.model_number || null,
      data.description || null,
      data.price || null,
      data.material || null,
      data.origin_country || '대한민국',
      certCode,
      data.imageUrls,
    ]
  );

  return result.rows[0];
}

// 제품 정보 수정
export async function updateProduct(
  id: number,
  manufacturerId: number,
  data: {
    price?: number | null;
    description?: string | null;
    is_active?: boolean;
    imageReplacements?: { index: number; url: string }[];
    removeExistingImages?: boolean;
  }
) {
  // 제품 소유권 확인
  const existing = await getProductById(id);
  if (existing.manufacturer_id !== manufacturerId) {
    throw new ApiError(403, '이 제품을 수정할 권한이 없습니다.');
  }

  // 개별 이미지 교체 처리
  let finalImageUrls = existing.image_urls ? [...existing.image_urls] : [];
  if (data.imageReplacements) {
    for (const rep of data.imageReplacements) {
      // 교체될 기존 이미지 파일 삭제
      if (rep.index < finalImageUrls.length) {
        const oldUrl = finalImageUrls[rep.index];
        if (oldUrl) {
          const filePath = path.join(uploadDir, path.basename(oldUrl));
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
        finalImageUrls[rep.index] = rep.url;
      } else {
        // 새 인덱스에 추가
        finalImageUrls.push(rep.url);
      }
    }
  }

  // 이미지 전체 제거
  if (data.removeExistingImages) {
    for (const url of finalImageUrls) {
      if (url) {
        const filePath = path.join(uploadDir, path.basename(url));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }
    finalImageUrls = [];
  }

  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (data.price !== undefined) {
    fields.push(`price = $${paramIndex++}`);
    values.push(data.price);
  }
  if (data.description !== undefined) {
    fields.push(`description = $${paramIndex++}`);
    values.push(data.description);
  }
  if (data.is_active !== undefined) {
    fields.push(`is_active = $${paramIndex++}`);
    values.push(data.is_active);
  }
  if (data.imageReplacements || data.removeExistingImages) {
    fields.push(`image_urls = $${paramIndex++}`);
    values.push(finalImageUrls);
  }

  if (fields.length === 0) {
    return existing;
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);

  const result = await query(
    `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    [...values, id]
  );

  return result.rows[0];
}

// 제조사별 제품 목록
export async function getProductsByManufacturer(manufacturerId: number) {
  const result = await query(
    'SELECT * FROM products WHERE manufacturer_id = $1 ORDER BY created_at DESC',
    [manufacturerId]
  );
  return result.rows;
}

// 모든 제품 목록 (관리자용)
export async function getAllProducts(page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const result = await query(
    'SELECT * FROM products ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  const count = await query('SELECT COUNT(*) FROM products');
  return { products: result.rows, total: parseInt(count.rows[0].count, 10) };
}

// 단일 제품 조회
export async function getProductById(id: number) {
  const result = await query('SELECT * FROM products WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new ApiError(404, '제품을 찾을 수 없습니다.');
  }
  return result.rows[0];
}

// 제조사 ID 조회 (user_id로)
export async function getManufacturerIdByUserId(userId: number) {
  const result = await query('SELECT id FROM manufacturers WHERE user_id = $1', [userId]);
  if (result.rows.length === 0) {
    throw new ApiError(404, '제조사 정보를 찾을 수 없습니다.');
  }
  return result.rows[0].id;
}
