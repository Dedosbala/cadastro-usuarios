'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface FormData {
  nome: string
  email: string
  telefone: string
  endereco: string
}

const initialForm: FormData = { nome: '', email: '', telefone: '', endereco: '' }

export default function Home() {
  const [form, setForm] = useState<FormData>(initialForm)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  function formatPhone(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 11)
    if (digits.length <= 2) return digits
    if (digits.length <= 7) return `(${digits.slice(0,2)}) ${digits.slice(2)}`
    return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`
  }

  function handlePhone(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, telefone: formatPhone(e.target.value) }))
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.nome || !form.email || !form.telefone || !form.endereco) {
      setError('Preencha todos os campos.')
      return
    }

    setLoading(true)
    setError('')

    const { error: sbError } = await supabase.from('usuarios').insert([{
      nome: form.nome.trim(),
      email: form.email.trim().toLowerCase(),
      telefone: form.telefone.trim(),
      endereco: form.endereco.trim(),
    }])

    setLoading(false)

    if (sbError) {
      if (sbError.code === '23505') {
        setError('Este e-mail já está cadastrado.')
      } else {
        setError('Erro ao cadastrar. Tente novamente.')
        console.error(sbError)
      }
      return
    }

    setSuccess(true)
    setForm(initialForm)
    setTimeout(() => setSuccess(false), 4000)
  }

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-4">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
            <span className="text-blue-400 text-sm font-medium">TBC IA</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Cadastro de Usuário</h1>
          <p className="text-gray-400 text-sm mt-1">Preencha os dados para realizar o cadastro</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl">
          {success && (
            <div className="mb-6 flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
              <span className="text-green-400 text-xl">✓</span>
              <p className="text-green-400 text-sm font-medium">Usuário cadastrado com sucesso!</p>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <span className="text-red-400 text-xl">!</span>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Nome completo</label>
              <input
                type="text" name="nome" value={form.nome} onChange={handleChange}
                placeholder="Ex: João da Silva"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">E-mail</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="Ex: joao@email.com"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Telefone</label>
              <input
                type="tel" name="telefone" value={form.telefone} onChange={handlePhone}
                placeholder="(11) 99999-9999"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Endereço</label>
              <textarea
                name="endereco" value={form.endereco} onChange={handleChange}
                placeholder="Rua, número, bairro, cidade - UF"
                rows={3}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition resize-none"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Cadastrando...
                </>
              ) : 'Cadastrar'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
