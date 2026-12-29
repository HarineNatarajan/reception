import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { mapsUrl } from './config'

export default function ScratchCard({ kind, title, event, v }) {
  const canvas = useRef(), last = useRef(null), moves = useRef(0)
  const [done, setDone] = useState(false)
  useEffect(() => { document.fonts.ready.then(() => {
    const c = canvas.current; if (!c) return
    const w = c.offsetWidth, h = c.offsetHeight, d = Math.min(devicePixelRatio, 2), g = c.getContext('2d')
    c.width = w * d; c.height = h * d; g.scale(d, d)
    const foil = g.createLinearGradient(0, 0, w, h)
    ;['#7d5a1b', '#d9ae55', '#fbe7ac', '#c49538', '#f3d98e', '#8a6420'].forEach((col, i) => foil.addColorStop(i / 5, col))
    g.fillStyle = foil; g.fillRect(0, 0, w, h)
    for (let x = -h; x < w; x += 3) { g.strokeStyle = x % 9 ? '#ffffff14' : '#6b430018'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke() }
    const arch = m => { g.beginPath(); g.moveTo(m, h - m); g.lineTo(m, w / 2); g.arc(w / 2, w / 2, w / 2 - m, Math.PI, 0); g.lineTo(w - m, h - m); g.closePath(); g.stroke() }
    g.strokeStyle = '#6e0f22'; g.lineWidth = 2; arch(10); g.lineWidth = 1; arch(17)
    g.save(); g.translate(w / 2, h * .38)
    for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.ellipse(0, -34, 8, 24, 0, 0, 7); g.stroke() }
    g.fillStyle = '#6e0f22'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.restore()
    g.fillStyle = '#5c0a19'; g.textAlign = 'center'; g.font = '25px Kavivanar, cursive'; g.fillText('Scratch here', w / 2, h * .68)
    g.font = '16px Eczar, serif'; g.fillText(`to reveal the ${kind} details`, w / 2, h * .68 + 28)
  }) }, [kind])
  const point = e => { const c = canvas.current, r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); return [(e.clientX - r.left) * c.offsetWidth / r.width * d, (e.clientY - r.top) * c.offsetHeight / r.height * d] }
  const scratch = e => {
    if (!last.current) return
    const g = canvas.current.getContext('2d'), p = point(e)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalCompositeOperation = 'destination-out'; g.lineWidth = 44 * Math.min(devicePixelRatio, 2); g.lineCap = 'round'
    g.beginPath(); g.moveTo(...last.current); g.lineTo(p[0] + .1, p[1]); g.stroke(); last.current = p
    if (++moves.current % 8 === 0) check()
  }
  const check = () => {
    const c = canvas.current, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let clear = 0, all = 0
    for (let i = 3; i < d.length; i += 64) { all++; if (d[i] === 0) clear++ }
    if (clear / all > .45) setDone(true)
  }
  const down = e => {
    e.currentTarget.setPointerCapture(e.pointerId)
    last.current = point(e); scratch(e)
  }
  const up = () => { if (last.current) check(); last.current = null }
  return <>
    <h2>{title}</h2>
    <div className="scratch">
      <div className="details" inert={done ? undefined : ''}>
        <img src="./assets/lotus.png" alt="" /><h3>{event}</h3><p className="when">{v.time}</p><hr /><p className="where">{v.name}</p><p className="addr">{v.address}</p>
        <a href={mapsUrl(v)} target="_blank" rel="noreferrer">Get directions</a>
      </div>
      <motion.canvas ref={canvas} aria-hidden="true" animate={{ opacity: done ? 0 : 1 }} transition={{ duration: .9 }}
        style={{ pointerEvents: done ? 'none' : 'auto' }} onPointerDown={down} onPointerMove={scratch} onPointerUp={up} onPointerCancel={up} />
    </div>
    {!done && <button className="link" onClick={() => setDone(true)}>Reveal without scratching</button>}
    <small>{done ? 'Swipe up to continue' : 'Swipe outside the gold panel to continue'}</small>
  </>
}
