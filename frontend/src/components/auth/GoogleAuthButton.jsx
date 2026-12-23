import { useState, useEffect, useRef } from 'react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { Loader2, AlertCircle } from 'lucide-react';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const GoogleIcon = () => (
  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const GoogleAuthButton = ({
  onSuccessCredential,
  onErrorMessage,
  disabled = false,
  label = 'Continue with Google',
}) => {
  const [processing, setProcessing] = useState(false);
  const [configWarning, setConfigWarning] = useState(false);
  const containerRef = useRef(null);
  const [buttonWidth, setButtonWidth] = useState(340);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const w = Math.floor(containerRef.current.getBoundingClientRect().width);
        if (w > 0) setButtonWidth(Math.min(400, Math.max(220, w)));
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            setConfigWarning(true);
            onErrorMessage?.(
              'Google Sign-In is not configured yet. Add VITE_GOOGLE_CLIENT_ID to frontend/.env and GOOGLE_CLIENT_ID to backend/.env.'
            );
          }}
          disabled={disabled}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-slate-50"
        >
          <GoogleIcon />
          <span>{label}</span>
        </button>
        {configWarning && (
          <p className="flex items-start gap-1.5 text-[11px] text-amber-700">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Set <code className="font-mono font-semibold">VITE_GOOGLE_CLIENT_ID</code> in{' '}
              <code className="font-mono">frontend/.env</code> to enable real Google OAuth.
            </span>
          </p>
        )}
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div ref={containerRef} className="relative flex w-full flex-col items-center">
        {processing && (
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Verifying Google account...
          </div>
        )}
        <div
          className={`flex w-full justify-center overflow-hidden rounded-xl ${
            disabled || processing ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          <GoogleLogin
            onSuccess={async (response) => {
              if (!response?.credential) {
                onErrorMessage?.('Google did not return an authentication token. Please try again.');
                return;
              }
              setProcessing(true);
              try {
                await onSuccessCredential(response.credential);
              } finally {
                setProcessing(false);
              }
            }}
            onError={() => {
              onErrorMessage?.('Google authentication failed or was cancelled. Please try again.');
            }}
            text="continue_with"
            shape="rectangular"
            size="large"
            theme="outline"
            width={String(buttonWidth)}
            useOneTap={false}
          />
        </div>
      </div>
    </GoogleOAuthProvider>
  );
};

export default GoogleAuthButton;
