// ─── Design Tokens ─────────────────────────────────────────────────────────
export const T = {
  p300: '#7c3aed', p400: '#7c3aed', p500: '#8b5cf6',
  p600: '#7c3aed', p700: '#6d28d9', p800: '#5b21b6',
  accent: '#0891b2', success: '#059669', danger: '#dc2626', warn: '#d97706',
  bg: '#f8f7ff', bg2: '#f3f1ff', bg3: '#ede9fe',
  glass: 'rgba(255,255,255,0.70)',
  border: 'rgba(139,92,246,0.12)', border2: 'rgba(139,92,246,0.25)',
  text: '#0f172a', text2: '#334155', text3: '#475569',
  r: '16px', rSm: '10px', rLg: '24px', rFull: '999px',
  ffD: "'Plus Jakarta Sans',sans-serif", ffB: "'Source Sans 3',sans-serif",
  shadow: '0 4px 24px rgba(139,92,246,0.12)',
}

// ─── Inject global keyframes once ──────────────────────────────────────────
let _injected = false
export function injectKF() {
  if (_injected || document.getElementById('ep-kf')) return
  _injected = true
  const s = document.createElement('style')
  s.id = 'ep-kf'
  s.textContent = `
    @keyframes orbFloat1{0%,100%{transform:translate(0,0)}40%{transform:translate(50px,35px)}70%{transform:translate(-25px,60px)}}
    @keyframes orbFloat2{0%,100%{transform:translate(0,0)}35%{transform:translate(-45px,55px)}75%{transform:translate(28px,-38px)}}
    @keyframes orbFloat3{0%,100%{transform:translate(0,0)}30%{transform:translate(-55px,-28px)}70%{transform:translate(38px,48px)}}
    @keyframes particleRise{0%{transform:translateY(100vh) translateX(0);opacity:0}10%{opacity:.7}90%{opacity:.3}100%{transform:translateY(-10vh) translateX(var(--drift));opacity:0}}
    @keyframes authIn{from{opacity:0;transform:translateY(36px) scale(.95)}to{opacity:1;transform:none}}
    @keyframes logoPulse{0%,100%{box-shadow:0 0 0 1px rgba(139,92,246,.2),0 0 24px rgba(139,92,246,.12)}50%{box-shadow:0 0 0 1px rgba(139,92,246,.35),0 0 40px rgba(139,92,246,.2)}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes ringPop{from{opacity:0;transform:scale(.15)}to{opacity:1;transform:scale(1)}}
    @keyframes checkBounce{from{opacity:0;transform:scale(0)}to{opacity:1;transform:scale(1)}}
    @keyframes fadeSlideUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    @keyframes dashIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
    @keyframes pulseGlow{0%,100%{box-shadow:0 0 0 0 rgba(139,92,246,.15)}50%{box-shadow:0 0 0 8px rgba(139,92,246,0)}}
    @keyframes notifDrop{from{opacity:0;transform:translateY(-12px) scale(.96)}to{opacity:1;transform:none}}
    @keyframes shimmer{0%{transform:translateX(-200%)}100%{transform:translateX(200%)}}
    @keyframes strengthIn{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes tabSlide{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
  `
  document.head.appendChild(s)
}

// ─── Shared inline style helpers ──────────────────────────────────────────
export const card = (extra = {}) => ({
  background: '#ffffff',
  border: `1px solid ${T.border}`,
  borderRadius: T.r,
  boxShadow: '0 4px 24px rgba(139,92,246,0.06)',
  transition: 'box-shadow 0.25s, transform 0.25s',
  ...extra,
})

export const btn = (extra = {}) => ({
  padding: '10px 22px',
  borderRadius: T.rSm,
  border: 'none',
  cursor: 'pointer',
  fontFamily: T.ffB,
  fontWeight: 600,
  fontSize: '0.875rem',
  transition: 'all 0.2s',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  background: 'linear-gradient(135deg,#8b5cf6,#6366f1)',
  color: '#fff',
  boxShadow: '0 4px 14px rgba(139,92,246,0.25)',
  ...extra,
})

export const input = (extra = {}) => ({
  width: '100%',
  padding: '10px 12px',
  borderRadius: T.rSm,
  border: `1px solid ${T.border}`,
  background: 'rgba(255,255,255,0.6)',
  color: T.text,
  fontFamily: T.ffB,
  fontSize: '0.875rem',
  outline: 'none',
  transition: 'all 0.2s',
  ...extra,
})
