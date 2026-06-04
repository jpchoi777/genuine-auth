import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import AddressSearch from '../components/AddressSearch';

type Step = 'select-type' | 'consumer-form' | 'consumer-verify' | 'manufacturer-form' | 'manufacturer-verify' | 'complete';

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('select-type');
  const [userType, setUserType] = useState<'consumer' | 'manufacturer' | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ===== 중복 체크 =====
  const [emailCheck, setEmailCheck] = useState<{
    checked: boolean;
    exists: boolean;
    checking: boolean;
  }>({ checked: false, exists: false, checking: false });
  const [emailTouched, setEmailTouched] = useState(false);

  // ===== 소비자 폼 =====
  const [consumerForm, setConsumerForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    birth_date: '',
    address: '',
    detail_address: '',
  });

  // ===== 소비자 인증 =====
  const [consumerVerify, setConsumerVerify] = useState({
    code: '',
    sent: false,
    verified: false,
    verifying: false,
  });

  // ===== 제조사 폼 =====
  const [mfgForm, setMfgForm] = useState({
    company_name: '',
    password: '',
    confirmPassword: '',
    business_number: '',
    business_address: '',
    business_detail_address: '',
    business_phone: '',
    ceo_name: '',
    company_email: '',
  });

  // ===== 제조사 인증 =====
  const [mfgVerify, setMfgVerify] = useState({
    // 이메일 인증
    emailCode: '',
    emailSent: false,
    emailVerified: false,
    // 휴대폰 인증
    phoneCode: '',
    phoneSent: false,
    phoneVerified: false,
    // 처리중
    verifying: false,
  });

  const codeInputRef = useRef<HTMLInputElement>(null);

  // ===== 유형 선택 =====
  const handleSelectType = (type: 'consumer' | 'manufacturer') => {
    setUserType(type);
    setStep(type === 'consumer' ? 'consumer-form' : 'manufacturer-form');
  };

  // ===== 소비자: 인증번호 발송 =====
  const handleConsumerSendCode = async () => {
    if (!consumerForm.phone) {
      setError('휴대폰 번호를 먼저 입력해주세요.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/send-code', {
        target: consumerForm.phone,
        type: 'phone',
      });
      if (res.success) {
        setConsumerVerify({ ...consumerVerify, sent: true, code: '' });
        setTimeout(() => codeInputRef.current?.focus(), 100);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '인증번호 발송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // ===== 소비자: 인증번호 확인 =====
  const handleConsumerVerifyCode = async () => {
    if (!consumerVerify.code) {
      setError('인증번호를 입력해주세요.');
      return;
    }
    setConsumerVerify({ ...consumerVerify, verifying: true });
    setError('');
    try {
      const res = await api.post('/auth/verify-code', {
        target: consumerForm.phone,
        code: consumerVerify.code,
        type: 'phone',
      });
      if (res.success) {
        setConsumerVerify({ ...consumerVerify, verified: true, verifying: false });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '인증번호가 올바르지 않습니다.');
      setConsumerVerify({ ...consumerVerify, verifying: false });
    }
  };

  // ===== 소비자: 회원가입 제출 =====
  // ===== 이메일 중복 체크 =====
  const handleCheckEmail = async () => {
    if (!consumerForm.email) {
      setError('이메일을 입력해주세요.');
      return;
    }
    setEmailCheck({ ...emailCheck, checking: true });
    setError('');
    try {
      const res = await api.post('/auth/check-email', { email: consumerForm.email });
      if (res.success) {
        setEmailCheck({ checked: true, exists: res.data.exists, checking: false });
      }
    } catch (err: any) {
      setError('중복 확인에 실패했습니다.');
      setEmailCheck({ ...emailCheck, checking: false });
    }
  };

  // ===== 이메일 변경 시 중복 체크 리셋 =====
  const handleEmailChange = (v: string) => {
    setEmailTouched(true);
    setConsumerForm({...consumerForm, email: v});
    if (emailCheck.checked) {
      setEmailCheck({ checked: false, exists: false, checking: false });
    }
  };

  const handleConsumerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (consumerForm.password !== consumerForm.confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (!emailCheck.checked || emailCheck.exists) {
      setError('이메일 중복 확인을 해주세요.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/register/consumer', {
        name: consumerForm.name,
        email: consumerForm.email,
        password: consumerForm.password,
        phone: consumerForm.phone,
        birth_date: consumerForm.birth_date,
        address: consumerForm.address,
        detail_address: consumerForm.detail_address,
      });
      if (res.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setStep('complete');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || '회원가입에 실패했습니다.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ===== 제조사: 이메일 인증번호 발송 =====
  const handleMfgSendEmailCode = async () => {
    if (!mfgForm.company_email) {
      setError('사업자 메일을 먼저 입력해주세요.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/send-code', {
        target: mfgForm.company_email,
        type: 'email',
      });
      if (res.success) {
        setMfgVerify({ ...mfgVerify, emailSent: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '인증번호 발송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // ===== 제조사: 이메일 인증번호 확인 =====
  const handleMfgVerifyEmailCode = async () => {
    if (!mfgVerify.emailCode) {
      setError('이메일 인증번호를 입력해주세요.');
      return;
    }
    setMfgVerify({ ...mfgVerify, verifying: true });
    setError('');
    try {
      const res = await api.post('/auth/verify-code', {
        target: mfgForm.company_email,
        code: mfgVerify.emailCode,
        type: 'email',
      });
      if (res.success) {
        setMfgVerify({ ...mfgVerify, emailVerified: true, verifying: false });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '인증번호가 올바르지 않습니다.');
      setMfgVerify({ ...mfgVerify, verifying: false });
    }
  };

  // ===== 제조사: 휴대폰 인증번호 발송 =====
  const handleMfgSendPhoneCode = async () => {
    if (!mfgForm.business_phone) {
      setError('사업장 연락처를 먼저 입력해주세요.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/send-code', {
        target: mfgForm.business_phone,
        type: 'phone',
      });
      if (res.success) {
        setMfgVerify({ ...mfgVerify, phoneSent: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '인증번호 발송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // ===== 제조사: 휴대폰 인증번호 확인 =====
  const handleMfgVerifyPhoneCode = async () => {
    if (!mfgVerify.phoneCode) {
      setError('휴대폰 인증번호를 입력해주세요.');
      return;
    }
    setMfgVerify({ ...mfgVerify, verifying: true });
    setError('');
    try {
      const res = await api.post('/auth/verify-code', {
        target: mfgForm.business_phone,
        code: mfgVerify.phoneCode,
        type: 'phone',
      });
      if (res.success) {
        setMfgVerify({ ...mfgVerify, phoneVerified: true, verifying: false });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '인증번호가 올바르지 않습니다.');
      setMfgVerify({ ...mfgVerify, verifying: false });
    }
  };

  // ===== 제조사: 회원가입 제출 =====
  const handleMfgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mfgForm.password !== mfgForm.confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/register/manufacturer', {
        ...mfgForm,
        business_detail_address: mfgForm.business_detail_address,
      });
      if (res.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setStep('complete');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || '회원가입에 실패했습니다.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ===== 완료 화면 공통 =====
  if (step === 'complete') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">회원가입 완료!</h1>
          <p className="text-gray-500 mb-8">정품인증 서비스에 오신 것을 환영합니다!</p>
          <button onClick={() => navigate('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold w-full">
            메인으로 가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-xl p-8">

          {/* 헤더 */}
          <div className="text-center mb-8">
            <span className="text-4xl">📝</span>
            <h1 className="text-2xl font-bold text-gray-800 mt-2">회원가입</h1>
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm border border-red-200">
              {error}
            </div>
          )}

          {/* ========== 1. 유형 선택 ========== */}
          {step === 'select-type' && (
            <div className="space-y-4">
              <p className="text-gray-500 text-center mb-6">가입 유형을 선택해주세요</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => handleSelectType('consumer')}
                  className="p-6 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-center">
                  <div className="text-4xl mb-2">👤</div>
                  <div className="font-bold text-gray-800">소비자</div>
                  <div className="text-xs text-gray-500 mt-1">제품 인증 및 조회</div>
                </button>
                <button onClick={() => handleSelectType('manufacturer')}
                  className="p-6 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-center">
                  <div className="text-4xl mb-2">🏭</div>
                  <div className="font-bold text-gray-800">제조사</div>
                  <div className="text-xs text-gray-500 mt-1">제품 등록 및 관리</div>
                </button>
              </div>
              <div className="text-center mt-6">
                <span className="text-sm text-gray-500">이미 계정이 있으신가요? </span>
                <a href="/login" className="text-blue-600 hover:underline text-sm font-medium">로그인</a>
              </div>
            </div>
          )}

          {/* ========== 2-1. 소비자 정보 입력 ========== */}
          {step === 'consumer-form' && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button onClick={() => setStep('select-type')} className="text-gray-400 hover:text-gray-600">← 뒤로</button>
                <span className="text-xs text-gray-400 ml-auto">1/2 단계</span>
              </div>
              <h2 className="text-lg font-bold text-gray-800 mb-4">소비자 정보 입력</h2>
              <form onSubmit={handleConsumerSubmit} className="space-y-4">
                <InputField label="이름" required value={consumerForm.name}
                  onChange={v => setConsumerForm({...consumerForm, name: v})} placeholder="홍길동" />
                
                {/* 이메일 + 중복 체크 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    이메일 (로그인 ID) *
                  </label>
                  <div className="flex gap-2">
                    <input type="email" required
                      value={consumerForm.email}
                      onChange={e => handleEmailChange(e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="user@example.com"
                    />
                    <button type="button" onClick={handleCheckEmail} disabled={emailCheck.checking || !consumerForm.email}
                      className={`px-4 py-3 rounded-xl font-semibold whitespace-nowrap ${
                        emailCheck.checked && !emailCheck.exists
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : emailCheck.checked && emailCheck.exists
                          ? 'bg-red-100 text-red-700 border border-red-300'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                      }`}>
                      {emailCheck.checking ? '확인 중' : emailCheck.checked && !emailCheck.exists ? '✓ 사용 가능' : emailCheck.checked && emailCheck.exists ? '✗ 중복' : '중복 확인'}
                    </button>
                  </div>
                </div>

                <InputField label="비밀번호" type="password" required minLength={6} value={consumerForm.password}
                  onChange={v => setConsumerForm({...consumerForm, password: v})} placeholder="6자 이상 입력" />
                <InputField label="비밀번호 확인" type="password" required value={consumerForm.confirmPassword}
                  onChange={v => setConsumerForm({...consumerForm, confirmPassword: v})} placeholder="비밀번호 재입력" />
                <InputField label="휴대폰 번호" type="tel" required value={consumerForm.phone}
                  onChange={v => setConsumerForm({...consumerForm, phone: v})} placeholder="01012345678" />
                <InputField label="생년월일" type="date" required value={consumerForm.birth_date}
                  onChange={v => setConsumerForm({...consumerForm, birth_date: v})} />
                <AddressSearch label="주소" value={consumerForm.address}
                  onChange={addr => setConsumerForm({...consumerForm, address: addr})} placeholder="서울시 강남구 ..." />
                <InputField label="상세주소" value={consumerForm.detail_address}
                  onChange={v => setConsumerForm({...consumerForm, detail_address: v})} placeholder="101동 1001호" />
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep('select-type')}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold">이전</button>
                  <button type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold">
                    가입하기
                  </button>
                </div>
              </form>
            </>
          )}

          {/* ========== 2-2. 소비자 휴대폰 인증 ========== */}
          {step === 'consumer-verify' && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button onClick={() => setStep('consumer-form')} className="text-gray-400 hover:text-gray-600">← 뒤로</button>
                <span className="text-xs text-gray-400 ml-auto">2/2 단계</span>
              </div>
              <h2 className="text-lg font-bold text-gray-800 mb-4">📱 휴대폰 인증</h2>
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
                  <strong>{consumerForm.phone}</strong> 으로 인증번호를 보내드립니다.
                </div>

                {/* 인증번호 발송 버튼 */}
                {!consumerVerify.sent ? (
                  <button onClick={handleConsumerSendCode} disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50">
                    {loading ? '발송 중...' : '인증번호 발송'}
                  </button>
                ) : (
                  <>
                    {/* 인증번호 입력 */}
                    <InputField label="인증번호" value={consumerVerify.code}
                      onChange={v => setConsumerVerify({...consumerVerify, code: v})}
                      placeholder="6자리 숫자 입력" inputRef={codeInputRef} maxLength={6} />
                    <div className="flex gap-3">
                      <button onClick={handleConsumerSendCode} disabled={loading}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold text-sm">
                        재발송
                      </button>
                      <button onClick={handleConsumerVerifyCode} disabled={consumerVerify.verifying || !consumerVerify.code}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50">
                        {consumerVerify.verifying ? '확인 중...' : '인증 확인'}
                      </button>
                    </div>

                    {/* 인증 완료 시 회원가입 버튼 */}
                    {consumerVerify.verified && (
                      <div className="pt-4 border-t border-gray-200">
                        <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm text-center font-medium">
                          ✅ 휴대폰 인증이 완료되었습니다!
                        </div>
                        <button onClick={handleConsumerSubmit} disabled={loading}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50">
                          {loading ? '처리 중...' : '가입 완료하기'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {/* ========== 3-1. 제조사 정보 입력 ========== */}
          {step === 'manufacturer-form' && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button onClick={() => setStep('select-type')} className="text-gray-400 hover:text-gray-600">← 뒤로</button>
                <span className="text-xs text-gray-400 ml-auto">1/2 단계</span>
              </div>
              <h2 className="text-lg font-bold text-gray-800 mb-4">제조사 정보 입력</h2>
              <form onSubmit={handleMfgSubmit} className="space-y-4">
                <InputField label="회사명" required value={mfgForm.company_name}
                  onChange={v => setMfgForm({...mfgForm, company_name: v})} placeholder="(주)대한제조" />
                <InputField label="비밀번호" type="password" required minLength={6} value={mfgForm.password}
                  onChange={v => setMfgForm({...mfgForm, password: v})} placeholder="6자 이상 입력" />
                <InputField label="비밀번호 확인" type="password" required value={mfgForm.confirmPassword}
                  onChange={v => setMfgForm({...mfgForm, confirmPassword: v})} placeholder="비밀번호 재입력" />
                <InputField label="사업자번호" required value={mfgForm.business_number}
                  onChange={v => setMfgForm({...mfgForm, business_number: v})} placeholder="0000000000" />
                <AddressSearch label="사업장 주소" value={mfgForm.business_address}
                  onChange={addr => setMfgForm({...mfgForm, business_address: addr})} placeholder="서울시 강남구 ..." />
                <InputField label="상세주소" value={mfgForm.business_detail_address}
                  onChange={v => setMfgForm({...mfgForm, business_detail_address: v})} placeholder="101호" />
                <InputField label="사업장 연락처" type="tel" required value={mfgForm.business_phone}
                  onChange={v => setMfgForm({...mfgForm, business_phone: v})} placeholder="0212345678" />
                <InputField label="대표자 이름" required value={mfgForm.ceo_name}
                  onChange={v => setMfgForm({...mfgForm, ceo_name: v})} placeholder="홍길동" />
                <InputField label="사업자 메일" type="email" required value={mfgForm.company_email}
                  onChange={v => setMfgForm({...mfgForm, company_email: v})} placeholder="ceo@company.com" />
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep('select-type')}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold">이전</button>
                  <button type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold">
                    가입하기
                  </button>
                </div>
              </form>
            </>
          )}

          {/* ========== 3-2. 제조사 인증 (이메일 + 휴대폰) ========== */}
          {step === 'manufacturer-verify' && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button onClick={() => setStep('manufacturer-form')} className="text-gray-400 hover:text-gray-600">← 뒤로</button>
                <span className="text-xs text-gray-400 ml-auto">2/2 단계</span>
              </div>
              <h2 className="text-lg font-bold text-gray-800 mb-4">🔐 제조사 인증</h2>

              {/* 이메일 인증 */}
              <div className="bg-blue-50 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-blue-800 mb-2">📧 이메일 인증</h3>
                <p className="text-sm text-blue-700 mb-3">{mfgForm.company_email} 로 인증번호를 발송합니다.</p>
                {!mfgVerify.emailVerified ? (
                  <>
                    {!mfgVerify.emailSent ? (
                      <button onClick={handleMfgSendEmailCode} disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold disabled:opacity-50">
                        {loading ? '발송 중...' : '이메일 인증번호 발송'}
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <InputField label="이메일 인증번호" value={mfgVerify.emailCode}
                          onChange={v => setMfgVerify({...mfgVerify, emailCode: v})}
                          placeholder="6자리 숫자" maxLength={6} />
                        <div className="flex gap-2">
                          <button onClick={handleMfgSendEmailCode} disabled={loading}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl font-semibold text-sm">
                            재발송
                          </button>
                          <button onClick={handleMfgVerifyEmailCode} disabled={mfgVerify.verifying || !mfgVerify.emailCode}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold disabled:opacity-50">
                            {mfgVerify.verifying ? '확인 중...' : '확인'}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm text-center font-medium">
                    ✅ 이메일 인증 완료
                  </div>
                )}
              </div>

              {/* 휴대폰 인증 */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-gray-800 mb-2">📱 대표자 휴대폰 인증</h3>
                <p className="text-sm text-gray-600 mb-3">{mfgForm.business_phone} 로 인증번호를 발송합니다.</p>
                {!mfgVerify.phoneVerified ? (
                  <>
                    {!mfgVerify.phoneSent ? (
                      <button onClick={handleMfgSendPhoneCode} disabled={loading}
                        className="w-full bg-gray-800 hover:bg-gray-900 text-white py-2.5 rounded-xl font-semibold disabled:opacity-50">
                        {loading ? '발송 중...' : '휴대폰 인증번호 발송'}
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <InputField label="휴대폰 인증번호" value={mfgVerify.phoneCode}
                          onChange={v => setMfgVerify({...mfgVerify, phoneCode: v})}
                          placeholder="6자리 숫자" maxLength={6} />
                        <div className="flex gap-2">
                          <button onClick={handleMfgSendPhoneCode} disabled={loading}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl font-semibold text-sm">
                            재발송
                          </button>
                          <button onClick={handleMfgVerifyPhoneCode} disabled={mfgVerify.verifying || !mfgVerify.phoneCode}
                            className="flex-1 bg-gray-800 hover:bg-gray-900 text-white py-2.5 rounded-xl font-semibold disabled:opacity-50">
                            {mfgVerify.verifying ? '확인 중...' : '확인'}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm text-center font-medium">
                    ✅ 휴대폰 인증 완료
                  </div>
                )}
              </div>

              {/* 두 인증 모두 완료 시 가입 버튼 */}
              {mfgVerify.emailVerified && mfgVerify.phoneVerified ? (
                <button onClick={handleMfgSubmit} disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50">
                  {loading ? '처리 중...' : '가입 완료하기'}
                </button>
              ) : (
                <p className="text-center text-sm text-gray-400 mt-2">
                  이메일 인증과 휴대폰 인증을 모두 완료해주세요.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== 공통 입력 필드 컴포넌트 =====
function InputField({
  label, type = 'text', required, value, onChange, placeholder, minLength, maxLength, inputRef
}: {
  label: string;
  type?: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  inputRef?: React.RefObject<HTMLInputElement>;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && '*'}
      </label>
      <input
        ref={inputRef}
        type={type}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
        placeholder={placeholder}
      />
    </div>
  );
}
