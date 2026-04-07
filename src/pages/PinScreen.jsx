import { useState, useRef, useEffect } from 'react'
import { login } from '../lib/auth'

export default function PinScreen({ onSuccess }) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)
  const refs = [useRef(), useRef(), useRef(), useRef()]

  useEffect(() => {
    refs[0].current?.focus()
  }, [])

  function handleInput(index, value) {
    if (!/^\d?$/.test(value)) return
    const next = [...digits]
    next[index] = value
    setDigits(next)
    setError(false)

    if (value && index < 3) {
      refs[index + 1].current?.focus()
    }

    if (value && index === 3) {
      const pin = [...next.slice(0, 3), value].join('')
      if (pin.length === 4) {
        setTimeout(() => checkPin([...next.slice(0, 3), value].join('')), 50)
      }
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs[index - 1].current?.focus()
    }
  }

  function checkPin(pin) {
    if (login(pin)) {
      onSuccess()
    } else {
      setShake(true)
      setError(true)
      setDigits(['', '', '', ''])
      setTimeout(() => {
        setShake(false)
        refs[0].current?.focus()
      }, 600)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo area */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-moss rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🌿</span>
          </div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Renova</h1>
          <p className="text-sm text-muted-fg mt-0.5">Espaço Integrativo</p>
        </div>

        {/* PIN card */}
        <div className="bg-white rounded-2xl shadow-sm border border-border p-8">
          <p className="text-center text-sm font-medium text-foreground mb-6">
            Digite seu PIN de acesso
          </p>

          <div
            className={`flex justify-center gap-3 mb-6 ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}
            style={shake ? { animation: 'shake 0.5s ease-in-out' } : {}}
          >
            {digits.map((d, i) => (
              <input
                key={i}
                ref={refs[i]}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={e => handleInput(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`
                  w-14 h-14 text-center text-xl font-bold rounded-xl border-2 outline-none
                  transition-all duration-150
                  ${d ? 'border-moss bg-moss/5 text-moss' : 'border-border bg-cream text-foreground'}
                  ${error ? 'border-destructive bg-destructive/5' : ''}
                  focus:border-moss focus:bg-moss/5
                `}
              />
            ))}
          </div>

          {error && (
            <p className="text-center text-xs text-destructive font-medium">
              PIN incorreto. Tente novamente.
            </p>
          )}
        </div>

        <p className="text-center text-xs text-muted-fg mt-6">
          Painel exclusivo para Dra. Jarede Paiva
        </p>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
      `}</style>
    </div>
  )
}
