import { Hono } from 'hono'

/**
 * Clave temporal de Soniox para el intérprete en vivo:
 *   POST /api/soniox/key → { api_key, expires_at }
 * El navegador abre el WebSocket de Soniox directamente con esta clave (el audio no pasa por
 * este servidor: menos retraso). La clave real (SONIOX_API_KEY) nunca sale del servidor.
 * La temporal sirve solo para transcribir por WebSocket y caduca en un minuto (basta para
 * abrir la conexión; la sesión abierta sigue aunque la clave caduque).
 */
const TEMP_KEY_URL = 'https://api.soniox.com/v1/auth/temporary-api-key'

const app = new Hono()

app.post('/key', async (c) => {
  const key = process.env.SONIOX_API_KEY
  if (!key) return c.json({ error: 'missing-key' }, 503)
  try {
    const res = await fetch(TEMP_KEY_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ usage_type: 'transcribe_websocket', expires_in_seconds: 60 }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.api_key) {
      console.error('Error de Soniox (clave temporal):', res.status, data)
      return c.json({ error: 'soniox', status: res.status }, 502)
    }
    return c.json({ api_key: data.api_key, expires_at: data.expires_at })
  } catch (error) {
    console.error('Error en soniox/key:', error)
    return c.json({ error: 'server' }, 500)
  }
})

export default app
