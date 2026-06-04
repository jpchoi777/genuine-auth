export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">🛡️ 정품인증</h3>
            <p className="text-gray-400 text-sm">
              대한민국 중소기업 제품의 정품 인증 서비스
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">바로가기</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="/" className="hover:text-white transition-colors">홈</a></li>
              <li><a href="/verify" className="hover:text-white transition-colors">제품 인증</a></li>
              <li><a href="/register" className="hover:text-white transition-colors">제조사 등록</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">문의</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>이메일: support@정품인증.com</li>
              <li>운영 시간: 평일 09:00 - 18:00</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm text-gray-400">
          <p>© 2026 정품인증. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
