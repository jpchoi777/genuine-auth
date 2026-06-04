import { Link } from 'react-router-dom';

export default function Home() {
  const features = [
    { icon: '📱', title: 'QR 코드 인증', desc: '스마트폰으로 QR 코드를 스캔하여 즉시 정품 확인' },
    { icon: '🔒', title: '위변조 방지', desc: '고유 인증 코드와 블록체인 기록으로 위조 방지' },
    { icon: '🤖', title: 'AI 분석', desc: 'AI 이미지 분석으로 정품 여부 추가 검증' },
    { icon: '📊', title: '제품 관리', desc: '제조사를 위한 제품 등록 및 인증 현황 대시보드' },
  ];

  const steps = [
    { step: '1', title: '제품 등록', desc: '제조사가 제품 정보와 인증 코드를 등록합니다' },
    { step: '2', title: '인증 코드 생성', desc: '고유한 QR 코드와 인증 번호가 생성됩니다' },
    { step: '3', title: '소비자 인증', desc: '소비자가 QR 스캔 또는 코드 입력으로 인증합니다' },
    { step: '4', title: '결과 확인', desc: '정품 여부와 제품 정보를 즉시 확인할 수 있습니다' },
  ];

  return (
    <div>
      {/* 히어로 섹션 */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              대한민국 정품을 인증합니다
            </h1>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              QR 코드 스캔 한 번으로 진짜 제품을 확인하세요.
              중소기업의 가치를 지키고, 소비자의 신뢰를 보호합니다.
            </p>
            <div className="flex justify-center gap-4">
              <Link
                to="/verify"
                className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg"
              >
                제품 인증하기
              </Link>
              <Link
                to="/register"
                className="bg-blue-500 hover:bg-blue-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                제조사 가입
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 주요 기능 섹션 */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
            주요 기능
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 작동 방식 섹션 */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
            작동 방식
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {steps.map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA 섹션 */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">지금 바로 시작하세요</h2>
          <p className="text-blue-100 mb-8">
            제조사라면 제품을 등록하고, 소비자라면 제품을 인증하세요.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/verify" className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              인증하기
            </Link>
            <Link to="/register" className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-400 transition-colors border border-blue-400">
              회원가입
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
