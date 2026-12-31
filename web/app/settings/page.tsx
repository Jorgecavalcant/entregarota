"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRequireAuth } from "../../lib/useRequireAuth";

type Settings = {
  nomeEmpresa: string;
  cnpj: string;
  janelaInicio: string;
  janelaFim: string;
  raioGpsMetros: number;
};

const STORAGE_KEY = "er_settings";
// raioGpsMetros continua salvo por compatibilidade, mas hoje não é lido em
// nenhuma validação real de check-in — por isso o campo fica oculto no
// formulário até estar de fato conectado ao fluxo de GPS.
const DEFAULTS: Settings = {
  nomeEmpresa: "",
  cnpj: "",
  janelaInicio: "08:00",
  janelaFim: "18:00",
  raioGpsMetros: 50,
};

export default function SettingsPage() {
  const { ready, logout } = useRequireAuth();
  const [form, setForm] = useState<Settings>(DEFAULTS);
  const [ok, setOk] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Settings>;
        setForm({ ...DEFAULTS, ...parsed });
      }
    } catch {
      // ignore storage errors
    }
    setLoaded(true);
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setOk(null);
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOk(null);
    setError(null);

    if (!form.nomeEmpresa.trim()) {
      setError("Informe o nome da empresa.");
      return;
    }
    if (form.janelaFim <= form.janelaInicio) {
      setError("A janela de fim deve ser após a janela de início.");
      return;
    }

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...form, raioGpsMetros: Number(form.raioGpsMetros) })
      );
      setOk("Configurações salvas com sucesso.");
    } catch {
      setError("Não foi possível salvar as configurações.");
    }
  }

  if (!ready) {
    return null;
  }

  return (
    <div className="shell">
      <header className="page-header">
        <div className="brand-row">
          <span className="brand-mark">ER</span>
          <span className="brand-name">Entrega Roda</span>
        </div>
        <Link href="/" className="btn btn-ghost">
          ← Voltar
        </Link>
      </header>

      <main className="panel">
        <p className="eyebrow">Configurações</p>
        <h1>Ajustes da operação</h1>
        <p className="lede">
          Defina os dados da empresa e a janela de entregas.
        </p>
        <div className="alert alert--warn" role="note">
          ⚠️ Estas configurações ficam salvas <strong>somente neste aparelho</strong>{" "}
          (armazenamento local do navegador). Elas não são enviadas ao servidor
          e não aparecem em outro celular, computador ou usuário que acesse o
          Entrega Roda.
        </div>

        {ok && <div className="alert alert--ok">{ok}</div>}
        {error && <div className="alert alert--error">{error}</div>}

        {!loaded ? (
          <p className="lede">Carregando configurações…</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="nomeEmpresa">
                Nome da empresa *
              </label>
              <input
                id="nomeEmpresa"
                className="field-input"
                type="text"
                value={form.nomeEmpresa}
                onChange={(e) => update("nomeEmpresa", e.target.value)}
                placeholder="Ex.: Entrega Roda Logística LTDA"
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="cnpj">
                CNPJ
              </label>
              <input
                id="cnpj"
                className="field-input"
                type="text"
                value={form.cnpj}
                onChange={(e) => update("cnpj", e.target.value)}
                placeholder="00.000.000/0000-00"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="janelaInicio">
                Início da janela
              </label>
              <input
                id="janelaInicio"
                className="field-input"
                type="time"
                value={form.janelaInicio}
                onChange={(e) => update("janelaInicio", e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="janelaFim">
                Fim da janela
              </label>
              <input
                id="janelaFim"
                className="field-input"
                type="time"
                value={form.janelaFim}
                onChange={(e) => update("janelaFim", e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Salvar configurações
            </button>
            <button type="button" className="btn btn-ghost" onClick={logout}>
              Sair
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
