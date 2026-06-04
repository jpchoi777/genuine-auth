import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

interface ProductData {
  id: number;
  name: string;
  model_number?: string;
  description?: string;
  price?: number;
  material?: string;
  origin_country: string;
  certification_code: string;
  image_urls: string[];
  is_active: boolean;
  created_at: string;
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  // 편집 폼 상태
  const [editPrice, setEditPrice] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  // 개별 이미지 교체: 각 인덱스별 File 또는 null (변경 없음)
  const [editedFiles, setEditedFiles] = useState<(File | null)[]>([]);
  const [removedSlots, setRemovedSlots] = useState<boolean[]>([]);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([null, null, null]);

  useEffect(() => {
    if (!id) return;
    loadProduct(parseInt(id));
  }, [id]);

  const loadProduct = async (productId: number) => {
    try {
      const res = await api.getProduct(productId);
      if (res.success && res.data?.product) {
        const p = res.data.product;
        setProduct(p);
        setEditPrice(p.price?.toString() || '');
        setEditDescription(p.description || '');
        setEditIsActive(p.is_active);
      }
    } catch {
      navigate('/manufacturer');
    } finally {
      setLoading(false);
    }
  };

  const startEditing = () => {
    if (!product) return;
    setEditPrice(product.price?.toString() || '');
    setEditDescription(product.description || '');
    setEditIsActive(product.is_active);
    setEditedFiles([]);
    setRemovedSlots(product.image_urls?.map(() => false) || []);
    setSelectedImage(0);
    setError('');
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditedFiles([]);
    setRemovedSlots([]);
    setError('');
    setEditing(false);
  };

  // 특정 인덱스의 이미지 변경
  const handleChangeImage = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  const handleFileSelected = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newEdited = [...editedFiles];
      newEdited[index] = file;
      setEditedFiles(newEdited);
      // 제거 취소
      const newRemoved = [...removedSlots];
      newRemoved[index] = false;
      setRemovedSlots(newRemoved);
    }
    // input 초기화 (같은 파일 다시 선택 가능하게)
    e.target.value = '';
  };

  // 특정 인덱스의 이미지 제거
  const handleRemoveImage = (index: number) => {
    const newRemoved = [...removedSlots];
    newRemoved[index] = true;
    setRemovedSlots(newRemoved);
  };

  // 제거 취소
  const handleRestoreImage = (index: number) => {
    const newRemoved = [...removedSlots];
    newRemoved[index] = false;
    setRemovedSlots(newRemoved);
  };

  const handleSave = async () => {
    if (!product || !id) return;
    setError('');
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('price', editPrice);
      formData.append('description', editDescription);
      formData.append('is_active', editIsActive.toString());

      // 각 인덱스별 이미지 파일 전송
      for (let i = 0; i < 3; i++) {
        if (editedFiles[i]) {
          formData.append(`image_${i}`, editedFiles[i]!);
        }
      }

      const res = await api.updateProduct(parseInt(id), formData);
      if (res.success) {
        setProduct(res.data.product);
        setEditing(false);
        setEditedFiles([]);
        setRemovedSlots([]);
      } else {
        setError(res.error || '저장 실패');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-center">
      <p className="text-gray-400">로딩 중...</p>
    </div>
  );

  if (!product) return null;

  const images = product.image_urls || [];
  const formatPrice = (price?: number) => {
    if (price === undefined || price === null) return '-';
    return new Intl.NumberFormat('ko-KR').format(price) + '원';
  };

  // 편집 모드에서 표시할 이미지 목록 (최대 3슬롯)
  const imageSlots = editing
    ? Array.from({ length: Math.max(images.length, 1) }, (_, i) => {
        if (removedSlots[i]) return null; // 제거됨
        if (editedFiles[i]) return { type: 'file' as const, src: URL.createObjectURL(editedFiles[i]!) };
        if (i < images.length) return { type: 'url' as const, src: images[i] };
        return null; // 빈 슬롯
      })
    : images.map(url => ({ type: 'url' as const, src: url }));

  const displayImageSrc = () => {
    if (!editing) return images[selectedImage] || null;
    // 편집 모드
    if (removedSlots[selectedImage]) return null;
    if (editedFiles[selectedImage]) return URL.createObjectURL(editedFiles[selectedImage]!);
    if (selectedImage < images.length) return images[selectedImage];
    return null;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* 뒤로 가기 & 수정 버튼 */}
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => navigate('/manufacturer')}
          className="flex items-center gap-1 text-gray-500 hover:text-gray-700 transition-colors">
          <span>←</span>
          <span className="text-sm font-medium">제품 목록으로</span>
        </button>
        {!editing && (
          <button onClick={startEditing}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors">
            ✏️ 수정하기
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* ─── 대표 이미지 ─── */}
        <div className="p-6 pb-3">
          <div className="w-full aspect-video max-h-96 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
            {displayImageSrc() ? (
              <img src={displayImageSrc()!} alt={product.name}
                className="w-full h-full object-contain" />
            ) : (
              <span className="text-5xl">📦</span>
            )}
          </div>
        </div>

        {/* ─── 썸네일 목록 ─── */}
        <div className="px-6 pb-6">
          <div className="flex gap-4 flex-wrap">
            {editing ? (
              /* 편집 모드 썸네일 */
              imageSlots.map((slot, i) => {
                const isEmptySlot = !slot && i >= images.length && !editedFiles[i];
                if (isEmptySlot) return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-300 text-2xl">
                      +
                    </div>
                  </div>
                );
                if (slot === null) return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-20 h-20 rounded-lg border-2 border-red-300 bg-red-50 flex items-center justify-center text-red-300 text-sm text-center leading-tight">
                      삭제됨
                    </div>
                    <button onClick={() => handleRestoreImage(i)}
                      className="text-xs text-blue-600 hover:underline">복원</button>
                  </div>
                );
                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <button onClick={() => setSelectedImage(i)}
                      className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImage === i
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-400'
                      }`}>
                      <img src={slot.src} alt={`${product.name}-${i+1}`} className="w-full h-full object-cover" />
                    </button>
                    <div className="flex gap-1">
                      <button onClick={() => handleChangeImage(i)}
                        className="text-[11px] bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-0.5 rounded transition-colors">
                        변경
                      </button>
                      <button onClick={() => handleRemoveImage(i)}
                        className="text-[11px] bg-red-50 hover:bg-red-100 text-red-500 px-2 py-0.5 rounded transition-colors">
                        삭제
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              /* 보기 모드 썸네일 */
              images.map((url, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-400'
                  }`}>
                  <img src={url} alt={`${product.name}-${i+1}`} className="w-full h-full object-cover" />
                </button>
              ))
            )}
          </div>

          {/* 숨겨진 파일 input */}
          {editing && [0, 1, 2].map(i => (
            <input key={i} ref={el => fileInputRefs.current[i] = el}
              type="file" accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={(e) => handleFileSelected(i, e)} className="hidden" />
          ))}
        </div>

        {/* ─── 제품 정보 ─── */}
        <div className="px-6 pb-6 border-t border-gray-100">
          <div className="flex justify-between items-start mb-6 pt-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>
              {product.model_number && (
                <p className="text-gray-500 text-sm mt-1">모델 번호: {product.model_number}</p>
              )}
            </div>

            {!editing && (
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                product.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
              }`}>
                {product.is_active ? '✅ 등록 가능' : '❌ 등록 불가'}
              </span>
            )}
          </div>

          {editing ? (
            /* ──── 편집 모드 ──── */
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">가격</label>
                <input type="number" value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">제품 설명</label>
                <textarea value={editDescription} rows={4}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              {/* 등록 가능 토글 */}
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-700">제품 상태</label>
                <button type="button"
                  onClick={() => setEditIsActive(!editIsActive)}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                    editIsActive ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    editIsActive ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
                <span className={`text-sm font-medium ${editIsActive ? 'text-green-600' : 'text-red-500'}`}>
                  {editIsActive ? '등록 가능' : '등록 불가'}
                </span>
              </div>

              {/* 저장/취소 */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button onClick={handleSave} disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold disabled:opacity-50 transition-colors">
                  {saving ? '저장 중...' : '💾 저장'}
                </button>
                <button onClick={cancelEditing}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-8 py-3 rounded-xl font-semibold transition-colors">
                  취소
                </button>
              </div>
            </div>
          ) : (
            /* ──── 보기 모드 ──── */
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-500">가격</label>
                    <p className="text-gray-800 font-medium">{formatPrice(product.price)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">소재</label>
                    <p className="text-gray-800 font-medium">{product.material || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">원산지</label>
                    <p className="text-gray-800 font-medium">{product.origin_country}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-500">인증 코드</label>
                    <p className="text-blue-600 font-mono font-medium text-sm break-all">{product.certification_code}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">등록일</label>
                    <p className="text-gray-800 font-medium">{new Date(product.created_at).toLocaleDateString('ko-KR')}</p>
                  </div>
                </div>
              </div>
              {product.description && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <label className="text-sm text-gray-500 mb-2 block">제품 설명</label>
                  <p className="text-gray-700 whitespace-pre-wrap">{product.description}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
