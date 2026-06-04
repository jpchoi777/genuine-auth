import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { User } from '../types';

interface ManufacturerProfile {
  id: number;
  company_name: string;
  ceo_name: string;
  business_number: string;
  business_address: string;
  business_detail_address?: string;
  business_phone: string;
  company_email: string;
  is_approved: boolean;
}

export default function MyPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [manufacturer, setManufacturer] = useState<ManufacturerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const parsedUser = JSON.parse(userStr);
    setUser(parsedUser);

    // 프로필 API 호출 (제조사 상세 정보 포함)
    api.getProfile()
      .then(res => {
        if (res.success && res.data?.manufacturer) {
          setManufacturer(res.data.manufacturer);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [navigate]);

  if (!user) return null;

  // 제조사: 상단에는 회사명, 대표자명은 별도 항목
  const displayName = manufacturer?.company_name || user.name;

  const userTypeLabel = {
    consumer: '소비자',
    manufacturer: '제조사',
    admin: '관리자',
  } as const;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">마이페이지</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 프로필 카드 */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">👤</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{displayName}</h2>
              <span className="inline-block bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-medium">
                {userTypeLabel[user.user_type]}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-b border-gray-100 pb-4">
              <label className="text-sm text-gray-500">이메일 (로그인 ID)</label>
              <p className="text-gray-800 font-medium">{user.email}</p>
            </div>

            {/* 제조사 전용 상세 정보 */}
            {manufacturer && (
              <>
                <div className="border-b border-gray-100 pb-4">
                  <label className="text-sm text-gray-500">대표자명</label>
                  <p className="text-gray-800 font-medium">{manufacturer.ceo_name}</p>
                </div>
                <div className="border-b border-gray-100 pb-4">
                  <label className="text-sm text-gray-500">사업자번호</label>
                  <p className="text-gray-800 font-medium">{manufacturer.business_number}</p>
                </div>
                <div className="border-b border-gray-100 pb-4">
                  <label className="text-sm text-gray-500">사업장 주소</label>
                  <p className="text-gray-800 font-medium">
                    {manufacturer.business_address}
                    {manufacturer.business_detail_address && ` ${manufacturer.business_detail_address}`}
                  </p>
                </div>
                <div className="border-b border-gray-100 pb-4">
                  <label className="text-sm text-gray-500">사업장 연락처</label>
                  <p className="text-gray-800 font-medium">{manufacturer.business_phone}</p>
                </div>
              </>
            )}

            <div className="border-b border-gray-100 pb-4">
              <label className="text-sm text-gray-500">가입일</label>
              <p className="text-gray-800 font-medium">
                {new Date(user.created_at).toLocaleDateString('ko-KR')}
              </p>
            </div>
            <div className="border-b border-gray-100 pb-4">
              <label className="text-sm text-gray-500">계정 상태</label>
              <p className="text-gray-800 font-medium">
                {manufacturer?.is_approved ? '✅ 승인 완료' : user.is_verified ? '✅ 인증 완료' : '⏳ 인증 대기'}
              </p>
            </div>
          </div>
        </div>

        {/* 빠른 메뉴 */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="font-semibold text-gray-800 mb-4">빠른 메뉴</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/verify')}
                className="w-full text-left p-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors"
              >
                <span className="text-lg">🔍</span>
                <span className="ml-2 text-sm font-medium">제품 인증하기</span>
              </button>
              {user.user_type === 'manufacturer' && (
                <button
                  onClick={() => navigate('/manufacturer')}
                  className="w-full text-left p-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors"
                >
                  <span className="text-lg">🏭</span>
                  <span className="ml-2 text-sm font-medium">제조사 관리</span>
                </button>
              )}
            </div>
          </div>

          {/* 최근 인증 기록 */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="font-semibold text-gray-800 mb-4">최근 활동</h3>
            <p className="text-gray-400 text-sm text-center py-4">
              아직 인증 기록이 없습니다
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
