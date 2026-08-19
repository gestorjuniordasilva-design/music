'use client';

import { createClient } from '@/lib/supabase-browser';
import { User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { FiMusic, FiLogOut, FiUser, FiBarChart2 } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);

      // Registrar acesso diario
      if (user) {
        await supabase.from('daily_access').insert({ user_id: user.id });
      }
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setShowMenu(false);
  };

  const avatar = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email;

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-[#0f0a1a]/80 border-b border-[#2d2250]/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-500 to-purple-700 flex items-center justify-center">
            <FiMusic className="text-white text-lg" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-brand-400 to-purple-300 bg-clip-text text-transparent">
            MusicAI
          </span>
        </div>

        {/* User area */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="w-8 h-8 rounded-full bg-[#2d2250] animate-pulse" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1a1230] border border-[#2d2250] hover:border-brand-500/50 transition-all"
              >
                {avatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={avatar} alt="" className="w-7 h-7 rounded-full" />
                ) : (
                  <FiUser className="text-brand-400" />
                )}
                <span className="text-sm text-gray-300 hidden sm:inline max-w-[120px] truncate">
                  {name}
                </span>
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-[#1a1230] border border-[#2d2250] rounded-xl shadow-2xl overflow-hidden">
                  <a
                    href="/admin"
                    className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-[#2d2250] transition-colors"
                  >
                    <FiBarChart2 /> Painel Admin
                  </a>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-[#2d2250] transition-colors w-full"
                  >
                    <FiLogOut /> Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-gray-800 font-medium text-sm hover:bg-gray-100 transition-all shadow-lg"
            >
              <FcGoogle className="text-lg" />
              <span>Entrar com Google</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
