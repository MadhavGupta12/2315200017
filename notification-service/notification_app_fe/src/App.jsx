import { createRoot } from 'react-dom/client'
import { useState, useEffect, useMemo, useCallback } from 'react'
import './index.css'

const API_URL = "/evaluation-service/notifications"
const BEARER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJnbWFkaGF2MDI0QGdhbWlsLmNvbSIsImV4cCI6MTc4MTA3NTIxOCwiaWF0IjoxNzgxMDc0MzE4LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiOThmZDVjN2YtNzA0OS00NjFlLTg2YmYtNjBjZTAxY2Y1ZGEyIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoibWFkaGF2IGd1cHRhIiwic3ViIjoiMGQ0NGI5ZDMtYTE4Ny00MzViLTk2OTYtODQ5ZTQxNTYzY2E4In0sImVtYWlsIjoiZ21hZGhhdjAyNEBnYW1pbC5jb20iLCJuYW1lIjoibWFkaGF2IGd1cHRhIiwicm9sbE5vIjoiMjMxNTIwMDAxNyIsImFjY2Vzc0NvZGUiOiJSUHNnWXQiLCJjbGllbnRJRCI6IjBkNDRiOWQzLWExODctNDM1Yi05Njk2LTg0OWU0MTU2M2NhOCIsImNsaWVudFNlY3JldCI6IldIbU1ZcFV4WnNOY0RnWHEifQ.O-uiCYtXHaxctf2ZBDrlHUpDEtP383CsKQwFYMivpsg"

function Log() {}


const TYPE_WEIGHTS = { Placement: 3, Result: 2, Event: 1 }

function getPriorityScore(ts, minTs, maxTs) {
  const T1 = new Date(ts).getTime()
  const range = maxTs - minTs || 1
  return (maxTs - T1) / range
}

const SAMPLE_NOTIFICATIONS = [
  {
    ID: "146059a8-0486-4a34-9e69-3908a14576bc",
    Type: "Result",
    Message: "mid.sem",
    Timestamp: "2026-04-22 17:51:30",
  },
  {
    ID: "b283218f-ea5a-4b7c-93a9-1f2f2406d048",
    Type: "Placement",
    Message: "CSX Corporation Hiring",
    Timestamp: "2026-04-22 17:51:18",
  },
  {
    ID: "8159b0da-8ad3-4f77-9554-f52fb558e09d",
    Type: "Event",
    Message: "farewell",
    Timestamp: "2026-04-22 17:51:06",
  },
  {
    ID: "8005513a-142b-4bbc-8678-eefec65e1ede",
    Type: "Result",
    Message: "mid.sem",
    Timestamp: "2026-04-22 17:50:54",
  },
]

const SAMPLE_NOTIFICATIONS = [
  {
    ID: "146059a8-0486-4a34-9e69-3908a14576bc",
    Type: "Result",
    Message: "mid.sem",
    Timestamp: "2026-04-22 17:51:30",
  },
  {
    ID: "b283218f-ea5a-4b7c-93a9-1f2f2406d048",
    Type: "Placement",
    Message: "CSX Corporation Hiring",
    Timestamp: "2026-04-22 17:51:18",
  },
  {
    ID: "8159b0da-8ad3-4f77-9554-f52fb558e09d",
    Type: "Event",
    Message: "farewell",
    Timestamp: "2026-04-22 17:51:06",
  },
  {
    ID: "8005513a-142b-4bbc-8678-eefec65e1ede",
    Type: "Result",
    Message: "mid.sem",
    Timestamp: "2026-04-22 17:50:54",
  },
]

function fetchNotifications() {
  return fetch(API_URL, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${BEARER_TOKEN}`,
    },
  }).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }).catch(() => ({ notifications: SAMPLE_NOTIFICATIONS }))
}

function App() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [topN, setTopN] = useState(10)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchNotifications()
      setNotifications(data.notifications || [])
    } catch (err) {
      setNotifications(SAMPLE_NOTIFICATIONS)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications()
        .then(data => setNotifications(data.notifications || []))
        .catch(() => setNotifications(SAMPLE_NOTIFICATIONS))
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  const topNotifications = useMemo(() => {
    if (notifications.length === 0) return []
    const timestamps = notifications.map(n => new Date(n.Timestamp).getTime())
    const minTs = Math.min(...timestamps)
    const maxTs = Math.max(...timestamps)
    const scored = notifications.map(n => ({
      ...n,
      score: (TYPE_WEIGHTS[n.Type] || 1) * getPriorityScore(n.Timestamp, minTs, maxTs),
    }))
    scored.sort((a, b) => b.score - a.score || new Date(b.Timestamp) - new Date(a.Timestamp))
    return scored.slice(0, topN)
  }, [notifications, topN])

  return (
    <div className="container" style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
      <h1>Priority Inbox</h1>
      <div style={{ marginBottom: 16 }}>
        <label>Top: </label>
        <select value={topN} onChange={e => setTopN(Number(e.target.value))}>
          {[5, 10, 15, 20].map(n => (<option key={n} value={n}>{n}</option>))}
        </select>
        <button onClick={refresh} style={{ marginLeft: 12 }}>Refresh</button>
      </div>
      {loading && <p>Loading…</p>}
      <ul className="notif-list">
        {topNotifications.map(n => (
          <li key={n.ID} className="notif-item">
            <span className={`badge ${n.Type.toLowerCase()}`}>{n.Type}</span>
            <span className="msg">{n.Message}</span>
            <span className="time">{new Date(n.Timestamp).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
