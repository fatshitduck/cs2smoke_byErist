import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, LogOut, ShieldCheck, User, X } from 'lucide-react';
import type { AuthUser, Lang } from '../types/cs2';
import { UI_TEXT, t } from '../data/i18n';
import { apiClaimAdmin, apiLogin, apiLogout, apiRegister } from '../utils/api';

interface AuthModalProps {
  lang: Lang;
  user: AuthUser | null;
  hintMessage?: string | null;
  onClose: () => void;
  onAuthChanged: (nextUser: AuthUser | null) => Promise<void> | void;
}

export function AuthModal({
  lang,
  user,
  hintMessage,
  onClose,
  onAuthChanged,
}: AuthModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showAdminClaim, setShowAdminClaim] = useState(false);
  const [setupKey, setSetupKey] = useState('');
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const authed = await apiLogin(username, password);
      await onAuthChanged(authed);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const created = await apiRegister(username, password);
      await onAuthChanged(created);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await apiLogout();
      await onAuthChanged(null);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimAdmin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setClaimSuccess(null);
    setSubmitting(true);
    try {
      const promoted = await apiClaimAdmin(setupKey);
      await onAuthChanged(promoted);
      setClaimSuccess(
        lang === 'vi'
          ? 'Đã nâng cấp lên tài khoản Admin!'
          : 'Account upgraded to Admin!'
      );
      setSetupKey('');
      setShowAdminClaim(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="presentation"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="modal-panel-enter w-full max-w-md bg-[#141413] border border-[#F3F1EC]/[0.12] rounded-md overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {user?.role === 'admin' ? (
              <ShieldCheck className="w-4 h-4 text-[#E8B931]" strokeWidth={1.75} />
            ) : (
              <User className="w-4 h-4 text-[#E8B931]" strokeWidth={1.75} />
            )}
            <h2 id="auth-modal-title" className="font-display font-semibold text-lg text-[#F3F1EC]">
              {user
                ? lang === 'vi'
                  ? 'Tài khoản của bạn'
                  : 'Your Account'
                : authTab === 'login'
                ? t(UI_TEXT.signIn, lang)
                : t(UI_TEXT.signUp, lang)}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_TEXT.close, lang)}
            className="btn-press p-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {hintMessage && !user && (
            <div className="p-3 rounded-md bg-[#E8B931]/[0.10] border border-[#E8B931]/35 text-xs text-[#F3E5B1]">
              {hintMessage}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-md bg-red-500/12 border border-red-500/35 text-xs text-red-200"
            >
              {errorMsg}
            </div>
          )}

          {claimSuccess && (
            <div className="p-3 rounded-md bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-200">
              {claimSuccess}
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="p-4 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#827E77]">
                    {lang === 'vi' ? 'Đang đăng nhập' : 'Signed in as'}
                  </div>
                  <div className="font-display font-semibold text-base text-[#F3F1EC] truncate mt-0.5">
                    {user.username}
                  </div>
                </div>

                <span
                  className={`font-mono-tech text-xs font-semibold px-2.5 py-1 rounded-sm shrink-0 ${
                    user.role === 'admin'
                      ? 'bg-[#E8B931] text-[#0C0C0B]'
                      : 'bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.12]'
                  }`}
                >
                  {user.role === 'admin' ? 'ADMIN' : 'USER'}
                </span>
              </div>

              {user.role === 'user' && (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminClaim((v) => !v);
                      setErrorMsg(null);
                    }}
                    className="btn-press w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium bg-[#10100F] hover:bg-[#1D1C1A] text-[#A6A29A] hover:text-[#E8B931] border border-[#F3F1EC]/[0.08] cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>
                      {lang === 'vi'
                        ? 'Kích hoạt quyền Admin bằng mã thiết lập'
                        : 'Activate Admin with Setup Key'}
                    </span>
                  </button>

                  {showAdminClaim && (
                    <form
                      onSubmit={handleClaimAdmin}
                      className="p-3.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] space-y-2.5"
                    >
                      <label htmlFor="admin-setup-key" className="block text-xs font-medium text-[#A6A29A]">
                        {lang === 'vi' ? 'Mã thiết lập Admin (ADMIN_SETUP_KEY)' : 'Admin Setup Key'}
                      </label>
                      <input
                        id="admin-setup-key"
                        name="setupKey"
                        type="password"
                        autoComplete="off"
                        required
                        enterKeyHint="done"
                        value={setupKey}
                        onChange={(e) => setSetupKey(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC]"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-tactile w-full px-3 py-2 rounded-md text-xs font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] disabled:opacity-60 cursor-pointer"
                      >
                        {lang === 'vi' ? 'Xác nhận quyền Admin' : 'Activate Admin'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleLogout}
                className="btn-press w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
                <span>{t(UI_TEXT.signOut, lang)}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 p-0.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setErrorMsg(null);
                  }}
                  aria-pressed={authTab === 'login'}
                  className={`py-2 px-3 rounded-sm text-xs font-semibold cursor-pointer transition-colors ${
                    authTab === 'login'
                      ? 'bg-[#262522] text-[#F3F1EC]'
                      : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                  }`}
                >
                  {t(UI_TEXT.signIn, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setErrorMsg(null);
                  }}
                  aria-pressed={authTab === 'register'}
                  className={`py-2 px-3 rounded-sm text-xs font-semibold cursor-pointer transition-colors ${
                    authTab === 'register'
                      ? 'bg-[#262522] text-[#F3F1EC]'
                      : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                  }`}
                >
                  {t(UI_TEXT.signUp, lang)}
                </button>
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-xs font-medium text-[#A6A29A] mb-1.5"
                    >
                      {lang === 'vi' ? 'Tên tài khoản' : 'Username'}
                    </label>
                    <input
                      id="login-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      required
                      minLength={3}
                      maxLength={24}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="player1"
                      className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-[#A6A29A] mb-1.5"
                    >
                      {lang === 'vi' ? 'Mật khẩu' : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        required
                        minLength={6}
                        maxLength={128}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md pl-3 pr-10 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#827E77] hover:text-[#F3F1EC] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-tactile w-full py-2.5 px-4 rounded-md text-xs font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? '...' : t(UI_TEXT.signIn, lang)}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="register-username"
                      className="block text-xs font-medium text-[#A6A29A] mb-1.5"
                    >
                      {lang === 'vi' ? 'Tên tài khoản (3–24 ký tự)' : 'Username (3–24 chars)'}
                    </label>
                    <input
                      id="register-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      required
                      minLength={3}
                      maxLength={24}
                      pattern="[a-zA-Z0-9_.\-]+"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="player1"
                      className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="register-password"
                      className="block text-xs font-medium text-[#A6A29A] mb-1.5"
                    >
                      {lang === 'vi' ? 'Mật khẩu (tối thiểu 6 ký tự)' : 'Password (min 6 chars)'}
                    </label>
                    <div className="relative">
                      <input
                        id="register-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        enterKeyHint="done"
                        required
                        minLength={6}
                        maxLength={128}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md pl-3 pr-10 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#827E77] hover:text-[#F3F1EC] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#827E77] leading-snug">
                    {lang === 'vi'
                      ? 'Tài khoản mới mặc định có quyền User để gửi đề xuất Lineup (Admin duyệt trước khi hiển thị công khai).'
                      : 'New accounts start as User to submit lineups for Admin review.'}
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-tactile w-full py-2.5 px-4 rounded-md text-xs font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? '...' : t(UI_TEXT.signUp, lang)}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
