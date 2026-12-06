import type { FormEvent } from 'react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AuthModel, AuthSnapshot } from './model'

export function LoginContent({
  snapshot,
  model,
}: {
  snapshot: AuthSnapshot
  model: AuthModel
}) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      await model.signIn(email.trim(), password)
    } catch {
      // Error is on the snapshot; stay on the form.
    }
  }

  return (
    <main className="panel">
      <h1>{t('auth.signIn')}</h1>
      <p className="lede">{t('auth.lede')}</p>

      {!snapshot.configured ? (
        <p className="hint">{t('auth.configureHint')}</p>
      ) : (
        <form onSubmit={submit}>
          <label className="field">
            <span>{t('auth.email')}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              required
            />
          </label>
          <label className="field">
            <span>{t('auth.password')}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>
          {snapshot.error ? <p className="form-error">{snapshot.error}</p> : null}
          <button type="submit" className="primary" disabled={snapshot.busy}>
            {snapshot.busy ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>
      )}
    </main>
  )
}
