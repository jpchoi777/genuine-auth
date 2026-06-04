import { useState } from 'react';
import { api } from '../api/client';
import type { CertificationResult } from '../types';

export default function Verify() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<CertificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.verifyProduct(code.trim());
      if (res.success && res.data) {
        setResult(res.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || '인증에 실패했습니다. 코드를 확인해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <span className="text-5xl">🔍</span>
        <h1 className="text-3xl font-bold text-gray-800 mt-4">제품 인증</h1>
        <p className="text-gray-500 mt-2">QR 코드 또는 인증 코드를 입력하여 정품 여부를 확인하세요</p>
      </div>

      {/* 인증 코드 입력 */}
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">인증 코드 입력</label>
            <div className="flex gap-3">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="예: AC20260327-XXXX"
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-lg font-mono"
              />
              <button
                type="submit"
                disabled={loading || !code.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50"
              >
                {loading ? '확인 중...' : '인증'}
              </button>
            </div>
          </div>
        </form>

        {/* QR 코드 안내 */}
        <div className="mt-6 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-500 text-sm mb-2">QR 코드로도 인증할 수 있습니다</p>
          <div className="inline-block bg-gray-100 rounded-xl p-6">
            <span className="text-6xl">📷</span>
            <p className="text-gray-400 text-xs mt-2">카메라로 QR 코드를 스캔하세요</p>
          </div>
        </div>
      </div>

      {/* 인증 결과 */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-8 text-center">
          <span className="text-5xl">❌</span>
          <h2 className="text-xl font-bold text-red-700 mt-4">인증 실패</h2>
          <p className="text-red-600 mt-2">{error}</p>
        </div>
      )}

      {result && (
        <div className={`rounded-2xl shadow-xl p-8 text-center ${
          result.is_valid ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
        }`}>
          <span className="text-6xl">{result.is_valid ? '✅' : '❌'}</span>
          <h2 className={`text-2xl font-bold mt-4 ${result.is_valid ? 'text-green-700' : 'text-red-700'}`}>
            {result.is_valid ? '정품 인증 완료!' : '인증되지 않은 제품입니다'}
          </h2>
          
          {result.product && (
            <div className="mt-6 text-left bg-white rounded-xl p-6 space-y-3">
              <h3 className="font-semibold text-gray-800">제품 정보</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">제품명</span>
                  <p className="font-medium">{result.product.name}</p>
                </div>
                <div>
                  <span className="text-gray-500">인증 코드</span>
                  <p className="font-mono font-medium">{result.certification_code}</p>
                </div>
                <div>
                  <span className="text-gray-500">인증 방식</span>
                  <p className="font-medium">{result.certification_method === 'qr_scan' ? 'QR 스캔' : '수동 입력'}</p>
                </div>
                <div>
                  <span className="text-gray-500">인증 시간</span>
                  <p className="font-medium">{new Date(result.created_at).toLocaleString('ko-KR')}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
