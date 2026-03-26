import { useEffect, useMemo, useRef, useState } from 'react'
import { T, card } from './Theme'
import { initials, buildNotifications } from './Data'

const studentLinks = [
  { id: 'student', label: 'Dashboard', icon: '🏠' },
  { id: 'predict', label: 'Predict', icon: '✨' },
  { id: 'performance', label: 'Performance', icon: '📈' },
  { id: 'learning', label: 'Learning', icon: '🧠' },
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'feedback', label: 'Feedback', icon: '💬' },
]

const adminLinks = [{ id: 'admin', label: 'Dashboard', icon: '📊' }]

const mergeNotifications = (baseItems, storedItems) =>
  baseItems.map(item => {
    const storedMatch = storedItems.find(stored => stored.id === item.id)
    return storedMatch ? { ...item, read: Boolean(storedMatch.read) } : item
  })

export default function Navbar({ user, students, activePage, onNav, onLogout }) {
  const notifRef = useRef(null)
  const storageKey = `ep-notifications:${user?.role || 'guest'}:${user?.reg || user?.email || 'default'}`
  const navLinks = user?.role === 'admin' ? adminLinks : studentLinks
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifs, setNotifs] = useState([])
  const unread = useMemo(() => notifs.filter(item => !item.read).length, [notifs])

  useEffect(() => {
    const baseNotifs = buildNotifications(user, students)
    try {
      const stored = window.localStorage.getItem(storageKey)
      const parsed = stored ? JSON.parse(stored) : []
      setNotifs(mergeNotifications(baseNotifs, Array.isArray(parsed) ? parsed : []))
    } catch {
      setNotifs(baseNotifs)
    }
  }, [storageKey, students, user])

  useEffect(() => {
    if (notifs.length) {
      window.localStorage.setItem(storageKey, JSON.stringify(notifs))
    }
  }, [notifs, storageKey])

  useEffect(() => {
    const handler = event => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markAllRead = () => setNotifs(items => items.map(item => ({ ...item, read: true })))
  const toggleNotif = () => setNotifOpen(open => !open)

  const NotificationPanel = (
    <div
      style={{
        ...card(),
        width: user?.role === 'admin' ? 340 : 320,
        maxHeight: 420,
        overflowY: 'auto',
        border: `1px solid ${T.border2}`,
        background: 'rgba(255,255,255,0.95)',
        boxShadow: '0 12px 40px rgba(139,92,246,0.12)',
      }}
    >
      <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.border}` }}>
        <span style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.9rem', color: T.text }}>Notifications</span>
        <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: T.p500, fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}>
          Mark all read
        </button>
      </div>
      {notifs.map(item => (
        <div
          key={item.id}
          style={{
            padding: '12px 16px',
            display: 'flex',
            gap: 11,
            alignItems: 'flex-start',
            borderBottom: `1px solid ${T.border}`,
            background: item.read ? 'transparent' : 'rgba(139,92,246,0.04)',
          }}
        >
          <div style={{ width: 34, height: 34, borderRadius: 10, background: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
            {item.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: item.read ? T.text3 : T.text, marginBottom: 2 }}>{item.title}</div>
            <div style={{ fontSize: '0.74rem', color: T.text3, lineHeight: 1.4 }}>{item.desc}</div>
            <div style={{ fontSize: '0.68rem', color: T.text3, marginTop: 4 }}>{item.time}</div>
          </div>
          {!item.read && <div style={{ width: 7, height: 7, borderRadius: '50%', background: T.p500, marginTop: 6, flexShrink: 0 }} />}
        </div>
      ))}
    </div>
  )

  if (user?.role !== 'admin') {
    return (
      <>
        <style>{`
          .ep-student-link { transition: all .2s; }
          .ep-student-link:hover { background: rgba(139,92,246,0.06) !important; color: #1e1b4b !important; }
          .ep-student-link.active { background: linear-gradient(135deg,#8b5cf6,#6366f1) !important; color: #fff !important; box-shadow: 0 6px 20px rgba(139,92,246,.2); }
          @media (max-width: 1024px) {
            .ep-student-sidebar { transform: translateX(-100%); }
            .ep-student-sidebar.open { transform: translateX(0); }
            .ep-sidebar-toggle { display: flex !important; }
          }
          .ep-sidebar-overlay { display: none; }
          @media (max-width: 1024px) {
            .ep-sidebar-overlay.open { display: block; position: fixed; inset: 0; z-index: 210; background: rgba(0,0,0,.3); backdrop-filter: blur(2px); }
          }
          @media (max-width: 640px) {
            .ep-admin-nav { padding: 0 14px !important; height: 56px !important; }
            .ep-admin-nav .ep-admin-right { gap: 6px !important; flex-wrap: wrap; }
            .ep-admin-user { display: none !important; }
          }
        `}</style>

        <button
          className="ep-sidebar-toggle"
          onClick={() => setMenuOpen(open => !open)}
          style={{
            display: 'none',
            position: 'fixed',
            top: 18,
            left: 18,
            zIndex: 240,
            width: 42,
            height: 42,
            borderRadius: 12,
            border: `1px solid ${T.border}`,
            background: 'rgba(255,255,255,0.9)',
            color: T.text,
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}
        >
          ☰
        </button>

        <aside
          className={`ep-student-sidebar${menuOpen ? ' open' : ''}`}
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            width: 248,
            zIndex: 220,
            padding: 18,
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(20px)',
            borderRight: `1px solid ${T.border}`,
            transition: 'transform .25s ease',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            boxShadow: '2px 0 20px rgba(139,92,246,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
              🎓
            </div>
            <div>
              <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1rem', color: T.text }}>EduPredict AI</div>
              <div style={{ fontSize: '0.72rem', color: T.text3 }}>Student Workspace</div>
            </div>
          </div>

          <div style={{ ...card(), padding: 14, display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(139,92,246,0.04)', border: `1px solid ${T.border}` }}>
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg,#8b5cf6,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff' }}>
              {initials(user?.name || 'U')}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: T.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: '0.7rem', color: T.text3 }}>{user?.reg}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {navLinks.map(link => (
              <button
                key={link.id}
                className={`ep-student-link${activePage === link.id ? ' active' : ''}`}
                onClick={() => {
                  onNav(link.id)
                  setMenuOpen(false)
                }}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'transparent',
                  color: activePage === link.id ? '#fff' : T.text2,
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: T.ffB,
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{link.icon}</span>
                {link.label}
              </button>
            ))}
          </div>

          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              onClick={toggleNotif}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: 12,
                border: `1px solid ${T.border}`,
                background: 'transparent',
                color: T.text2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                fontFamily: T.ffB,
                fontWeight: 700,
              }}
            >
              <span>Notifications</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {unread > 0 && <span style={{ padding: '1px 8px', borderRadius: 999, background: 'rgba(139,92,246,.1)', color: T.p500, fontSize: '0.72rem' }}>{unread}</span>}
                🔔
              </span>
            </button>
            {notifOpen && <div style={{ position: 'absolute', left: 'calc(100% + 14px)', top: 0, zIndex: 260 }}>{NotificationPanel}</div>}
          </div>

          <button
            onClick={onLogout}
            style={{
              marginTop: 'auto',
              padding: '11px 14px',
              borderRadius: 12,
              border: '1px solid rgba(220,38,38,0.15)',
              background: 'rgba(220,38,38,0.05)',
              color: '#dc2626',
              fontFamily: T.ffB,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Logout
          </button>
        </aside>

        {/* Mobile overlay */}
        <div className={`ep-sidebar-overlay${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)} />
      </>
    )
  }

  return (
    <nav
      className="ep-admin-nav"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        height: 68,
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${T.border}`,
        boxShadow: '0 1px 8px rgba(139,92,246,0.04)',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🎓</div>
        <div>
          <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.05rem', color: T.text }}>EduPredict AI</div>
          <div style={{ fontSize: '0.72rem', color: T.text3 }}>Admin Console</div>
        </div>
      </div>

      <div className="ep-admin-right" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {navLinks.map(link => (
          <button
            key={link.id}
            onClick={() => onNav(link.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 10,
              border: 'none',
              background: activePage === link.id ? 'linear-gradient(135deg,#8b5cf6,#6366f1)' : 'rgba(139,92,246,0.05)',
              color: activePage === link.id ? '#fff' : T.text2,
              fontFamily: T.ffB,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {link.label}
          </button>
        ))}

        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            onClick={toggleNotif}
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: `1px solid ${T.border}`,
              background: 'rgba(139,92,246,0.05)',
              color: T.text,
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            🔔
            {unread > 0 && <span style={{ position: 'absolute', top: 5, right: 5, width: 8, height: 8, borderRadius: '50%', background: T.p500 }} />}
          </button>
          {notifOpen && <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 10px)', zIndex: 240 }}>{NotificationPanel}</div>}
        </div>

        <div className="ep-admin-user" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px 4px 4px', borderRadius: T.rFull, background: 'rgba(139,92,246,0.05)', border: `1px solid ${T.border}` }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#8b5cf6,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, color: '#fff' }}>
            {initials(user?.name || 'A')}
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: T.text2 }}>{user?.name}</span>
        </div>

        <button
          onClick={onLogout}
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            border: '1px solid rgba(220,38,38,0.15)',
            background: 'rgba(220,38,38,0.05)',
            color: '#dc2626',
            fontFamily: T.ffB,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
