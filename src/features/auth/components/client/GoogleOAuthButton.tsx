'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { googleLoginAction } from '../../actions/auth.actions';
import { runAction } from '@/lib/actions/action-client';
import { publicEnv } from '@/config/env';
import { Loader2 } from 'lucide-react';

interface GoogleOAuthButtonProps {
  mode?: 'login' | 'signup';
  onSuccess?: () => void;
  onError?: (msg: string) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (parent: HTMLElement, options: any) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export function GoogleOAuthButton({
  mode = 'login',
  onSuccess,
  onError,
}: GoogleOAuthButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const clientId = publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const handleCredentialResponse = async (response: any) => {
    if (!response?.credential) {
      onError?.('No credential returned by Google');
      return;
    }

    setLoading(true);
    try {
      const res = await runAction(
        googleLoginAction,
        { idToken: response.credential },
        { successMessage: 'Signed in with Google!' }
      );
      if (!res.ok) {
        onError?.(res.error.message);
        return;
      }

      onSuccess?.();
      if (res.data.isSuperAdmin) {
        router.push('/super-admin');
      } else {
        router.push('/admin');
      }
      router.refresh();
    } catch {
      onError?.('Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (scriptLoaded && window.google && clientId) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
        });

        const btnContainer = document.getElementById('google-btn-rendered');
        if (btnContainer) {
          btnContainer.innerHTML = '';
          window.google.accounts.id.renderButton(btnContainer, {
            theme: 'filled_black',
            size: 'large',
            width: 342,
            text: mode === 'signup' ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
          });
        }
      } catch (err) {
        console.error('[GoogleOAuthButton] Initialization error:', err);
      }
    }
  }, [scriptLoaded, clientId, mode]);

  const handleCustomClick = () => {
    if (!clientId) {
      onError?.('NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured in .env.local yet.');
      return;
    }
    if (window.google) {
      window.google.accounts.id.prompt();
    }
  };

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="lazyOnload"
        onLoad={() => setScriptLoaded(true)}
      />

      {loading ? (
        <button
          type="button"
          disabled
          className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-medium flex items-center justify-center gap-2 cursor-not-allowed"
        >
          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
          <span>Verifying with Google...</span>
        </button>
      ) : (
        <div className="w-full">
          {/* Custom styled Google Button with rendered container fallback */}
          <div id="google-btn-rendered" className="w-full hidden" />

          <button
            type="button"
            onClick={handleCustomClick}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 text-white text-xs font-medium transition-all flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] group"
          >
            {/* Authentic Google Multi-Color SVG Icon */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span className="group-hover:text-cyan-200 transition-colors">
              {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
            </span>
          </button>
        </div>
      )}
    </>
  );
}
