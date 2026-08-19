'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import Navbar from '@/components/Navbar';
import { FiUsers, FiActivity, FiMusic, FiTrendingUp } from 'react-icons/fi';

interface Stats {
  total_users: number;
  today_access: number;
  total_generations: number;
  today_generations: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        setAuthorized(true);
        fetchStats();
      } else {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      setStats(data);
    } catch {
      setStats({ total_users: 0, today_access: 0, total_generations: 0, today_generations: 0 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <FiTrendingUp className="text-brand-500" />
          Painel Administrativo
        </h1>

        {!authorized ? (
          <div className="bg-[#1a1230] border border-[#2d2250] rounded-2xl p-8 text-center">
            <p className="text-gray-400 text-lg">
              Faca login para acessar o painel.
            </p>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Total de Usuarios */}
            <div className="bg-[#1a1230] border border-[#2d2250] rounded-2xl p-6 hover:border-brand-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center">
                  <FiUsers className="text-blue-400 text-lg" />
                </div>
                <h3 className="text-gray-400 text-sm font-medium">Contas Criadas</h3>
              </div>
              <p className="text-4xl font-bold text-white">{stats?.total_users || 0}</p>
              <p className="text-xs text-gray-500 mt-1">Total de usuarios cadastrados</p>
            </div>

            {/* Acessos Hoje */}
            <div className="bg-[#1a1230] border border-[#2d2250] rounded-2xl p-6 hover:border-brand-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-green-600/20 flex items-center justify-center">
                  <FiActivity className="text-green-400 text-lg" />
                </div>
                <h3 className="text-gray-400 text-sm font-medium">Acessos Hoje</h3>
              </div>
              <p className="text-4xl font-bold text-white">{stats?.today_access || 0}</p>
              <p className="text-xs text-gray-500 mt-1">Usuarios unicos hoje</p>
            </div>

            {/* Total de Musicas */}
            <div className="bg-[#1a1230] border border-[#2d2250] rounded-2xl p-6 hover:border-brand-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 flex items-center justify-center">
                  <FiMusic className="text-purple-400 text-lg" />
                </div>
                <h3 className="text-gray-400 text-sm font-medium">Musicas Geradas (Total)</h3>
              </div>
              <p className="text-4xl font-bold text-white">{stats?.total_generations || 0}</p>
              <p className="text-xs text-gray-500 mt-1">Desde o lancamento</p>
            </div>

            {/* Musicas Hoje */}
            <div className="bg-[#1a1230] border border-[#2d2250] rounded-2xl p-6 hover:border-brand-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-orange-600/20 flex items-center justify-center">
                  <FiMusic className="text-orange-400 text-lg" />
                </div>
                <h3 className="text-gray-400 text-sm font-medium">Musicas Hoje</h3>
              </div>
              <p className="text-4xl font-bold text-white">{stats?.today_generations || 0}</p>
              <p className="text-xs text-gray-500 mt-1">Geradas hoje</p>
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <a
            href="/"
            className="text-brand-400 hover:text-brand-300 text-sm underline underline-offset-4"
          >
            ← Voltar para o gerador
          </a>
        </div>
      </div>
    </main>
  );
}
