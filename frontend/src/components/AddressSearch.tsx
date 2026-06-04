import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    daum: any;
  }
}

interface AddressSearchProps {
  value: string;
  onChange: (address: string) => void;
  placeholder?: string;
  label?: string;
}

export default function AddressSearch({ value, onChange, placeholder, label }: AddressSearchProps) {
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // 다음 우편번호 스크립트 동적 로드
  useEffect(() => {
    if (window.daum && window.daum.Postcode) {
      setLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
    script.async = true;
    script.onload = () => setLoaded(true);
    document.head.appendChild(script);

    return () => {
      // 컴포넌트 언마운트 시 스크립트 제거 (다른 곳에서도 사용할 수 있으므로 주의)
      // 여러 번 로드되어도 문제없으니 그냥 둠
    };
  }, []);

  const handleSearch = () => {
    if (!window.daum || !window.daum.Postcode) {
      alert('주소 검색 서비스를 불러오는 중입니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    new window.daum.Postcode({
      oncomplete: (data: any) => {
        // 선택한 주소 타입에 따라 값 결정
        let addr = data.roadAddress || data.jibunAddress;
        // 상세주소 입력을 위해 빌딩명이 있으면 추가
        if (data.buildingName && data.buildingName !== '') {
          addr += ` (${data.buildingName})`;
        }
        onChange(addr);

        // 상세주소 입력을 위해 input 포커스
        setTimeout(() => {
          if (inputRef.current) inputRef.current.focus();
        }, 100);
      },
      width: '100%',
      height: '100%',
      maxSuggestItems: 5,
    }).open();
  };

  return (
    <div>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label} *</label>}
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder={placeholder || '주소를 입력하거나 검색 버튼을 클릭하세요'}
          readOnly={false}
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={!loaded}
          className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium whitespace-nowrap border border-gray-300 disabled:opacity-50 transition-colors"
        >
          {loaded ? '📌 주소 검색' : '로딩 중...'}
        </button>
      </div>
    </div>
  );
}
