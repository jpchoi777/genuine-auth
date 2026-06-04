import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Product } from '../types';

export default function ManufacturerDashboard() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // 폼 상태
  const [form, setForm] = useState({
    name: '',
    model_number: '',
    description: '',
    price: '',
    material: '',
    origin_country: '대한민국',
  });

  // 이미지 업로드
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const u = JSON.parse(userStr);
    if (u.user_type !== 'manufacturer') {
      navigate('/');
      return;
    }
    setUser(u);
    loadProducts();
  }, [navigate]);

  const loadProducts = async () => {
    try {
      const res = await api.getMyProducts();
      if (res.success && res.data?.products) {
        setProducts(res.data.products);
      }
    } catch { /* 조회 실패 시 빈 목록 */ }
  };

  // 이미지 선택 처리
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = 3 - images.length;
    const selected = files.slice(0, remaining);

    setImages(prev => [...prev, ...selected]);

    // 미리보기 URL 생성
    const newPreviews = selected.map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  // 이미지 제거
  const removeImage = (index: number) => {
    URL.revokeObjectURL(previews[index]); // 메모리 해제
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // 폼 초기화
  const resetForm = () => {
    setForm({ name: '', model_number: '', description: '', price: '', material: '', origin_country: '대한민국' });
    images.forEach(url => URL.revokeObjectURL(url));
    setImages([]);
    setPreviews([]);
    setError('');
  };

  // 제품 등록 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      if (form.model_number) formData.append('model_number', form.model_number);
      if (form.description) formData.append('description', form.description);
      if (form.price) formData.append('price', form.price);
      if (form.material) formData.append('material', form.material);
      if (form.origin_country) formData.append('origin_country', form.origin_country);

      // 이미지 추가
      images.forEach(file => formData.append('images', file));

      const res = await api.registerProduct(formData);
      if (res.success) {
        resetForm();
        setShowForm(false);
        loadProducts();
        alert('✅ 제품이 등록되었습니다!');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || '제품 등록에 실패했습니다.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">제조사 관리</h1>
          <p className="text-gray-500 mt-1">{user.name}님의 제품을 관리하세요</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
        >
          {showForm ? '취소' : '+ 새 제품 등록'}
        </button>
      </div>

      {/* 제품 등록 폼 */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">새 제품 등록</h2>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">제품명 *</label>
              <input type="text" required value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">모델 번호</label>
              <input type="text" value={form.model_number}
                onChange={(e) => setForm({ ...form, model_number: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">가격</label>
              <input type="number" value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">제품 설명</label>
              <textarea value={form.description} rows={3}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">소재</label>
              <input type="text" value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">원산지</label>
              <input type="text" value={form.origin_country}
                onChange={(e) => setForm({ ...form, origin_country: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            {/* 이미지 업로드 */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                제품 이미지 (최대 3장, 5MB 이하)
              </label>
              <p className="text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg mb-3">
                ℹ️ 첫 번째 이미지가 대표 이미지(썸네일)로 사용됩니다.
              </p>
              <div className="flex gap-3 flex-wrap">
                {/* 미리보기 */}
                {previews.map((url, i) => (
                  <div key={i} className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-gray-200">
                    <img src={url} alt={`product-${i}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center hover:bg-red-600">
                      ×
                    </button>
                  </div>
                ))}
                {/* 추가 버튼 */}
                {images.length < 3 && (
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 flex flex-col items-center justify-center text-gray-400 hover:text-blue-500 transition-colors">
                    <span className="text-2xl">+</span>
                    <span className="text-xs mt-1">이미지 추가</span>
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple
                onChange={handleImageSelect} className="hidden" />
              <p className="text-xs text-gray-400 mt-2">JPEG, PNG, GIF, WEBP 형식 지원</p>
            </div>

            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold disabled:opacity-50">
                {saving ? '저장 중...' : '등록하기'}
              </button>
              <button type="button" onClick={() => { resetForm(); setShowForm(false); }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-8 py-3 rounded-xl font-semibold">
                취소
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">등록 제품</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{products.length}</p>
            </div>
            <span className="text-3xl">📦</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">총 인증 횟수</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">0</p>
            </div>
            <span className="text-3xl">✅</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">미승인 제품</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">0</p>
            </div>
            <span className="text-3xl">⏳</span>
          </div>
        </div>
      </div>

      {/* 제품 목록 */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6">내 제품 목록</h2>
        {products.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl">📦</span>
            <p className="text-gray-400 mt-4">등록된 제품이 없습니다</p>
            <button onClick={() => setShowForm(true)}
              className="mt-4 text-blue-600 hover:underline font-medium">
              첫 제품을 등록해보세요
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {products.map((product: any) => (
              <div key={product.id} onClick={() => navigate(`/product/${product.id}`)}
                className="border rounded-xl p-4 hover:bg-gray-50 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  {/* 제품 이미지 썸네일 */}
                  {product.image_urls && product.image_urls.length > 0 ? (
                    <img src={product.image_urls[0]} alt={product.name}
                      className="w-16 h-16 rounded-lg object-cover border" />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">📦</div>
                  )}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">{product.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">코드: {product.certification_code}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        product.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                      }`}>
                        {product.is_active ? '등록 가능' : '등록 불가'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
