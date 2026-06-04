import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function Navbar() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  // 토큰/유저 변경 감지 (storage 이벤트 + 렌더링마다)
  useEffect(() => {
    setToken(localStorage.getItem('token'));
  }, []);

  // displayName 로딩 (제조사면 회사명)
  useEffect(() => {
    const u = localStorage.getItem('user');
    const parsed = u ? JSON.parse(u) : null;
    if (!parsed) {
      setDisplayName(null);
      return;
    }
    if (parsed.user_type === 'manufacturer') {
      api.getProfile()
        .then(res => {
          if (res.success && res.data?.manufacturer?.company_name) {
            setDisplayName(res.data.manufacturer.company_name);
          } else {
            setDisplayName(parsed.name);
          }
        })
        .catch(() => setDisplayName(parsed.name));
    } else {
      setDisplayName(parsed.name);
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setDisplayName(null);
    setIsMenuOpen(false);
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14 md:h-16">
          {/* 로고 */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2" onClick={() => setIsMenuOpen(false)}>
              <span className="text-xl md:text-2xl">🛡️</span>
              <span className="text-lg md:text-xl font-bold text-gray-800">정품인증</span>
            </Link>
          </div>

          {/* 데스크톱 메뉴 (md 이상) */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">홈</Link>
            <Link to="/verify" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">인증하기</Link>
            {user?.user_type === 'manufacturer' && (
              <Link to="/manufacturer" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">제조사 관리</Link>
            )}
            {token ? (
              <div className="flex items-center space-x-3">
                <Link to="/mypage" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  {displayName || user?.name}님
                </Link>
                <button onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                  로그아웃
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="text-gray-600 hover:text-blue-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors">로그인</Link>
                <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">회원가입</Link>
              </div>
            )}
          </div>

          {/* 모바일 햄버거 버튼 (md 미만) */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-gray-900 p-2 focus:outline-none">
              {isMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {/* 로그인 사용자 정보 */}
            {token && (
              <div className="border-b border-gray-100 pb-3 mb-2">
                <p className="text-sm text-gray-500">로그인</p>
                <Link to="/mypage" onClick={() => setIsMenuOpen(false)}
                  className="font-semibold text-gray-800 text-base">
                  {displayName || user?.name}님
                </Link>
              </div>
            )}

            <Link to="/" onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">🏠 홈</Link>
            <Link to="/verify" onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">🔍 인증하기</Link>

            {user?.user_type === 'manufacturer' && (
              <Link to="/manufacturer" onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">🏭 제조사 관리</Link>
            )}

            <div className="border-t border-gray-100 mt-2 pt-2">
              {token ? (
                <>
                  <Link to="/mypage" onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">👤 마이페이지</Link>
                  <button onClick={handleLogout}
                    className="block w-full text-left px-3 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors">🚪 로그아웃</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-3 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">🔑 로그인</Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-3 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">📝 회원가입</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
