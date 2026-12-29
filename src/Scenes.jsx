import { useEffect, useState } from 'react'
import { wedding as w, mapsUrl } from './config'
import ScratchCard from './ScratchCard'

// Set your reception date and time here (24-hour clock, +05:30 is India time)
const RECEPTION_AT = '2027-02-12T18:30:00+05:30'

function Countdown() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])
  const s = Math.max(0, Math.floor((new Date(RECEPTION_AT) - now) / 1000))
  if (!s) return <h2>The reception time has arrived</h2>
  const parts = { days: s/86400, hours: s/3600%24, minutes: s/60%60, seconds: s%60 }
  return <><h2>Until the Reception</h2><div className="count">{Object.entries(parts).map(([k,v]) => <span key={k}><b>{Math.floor(v)}</b>{k}</span>)}</div></>
}

function VenueMap() {
  return <><h2>Find your way</h2>
    <svg viewBox="0 0 300 170" className="map">
      <path d="M0 120C60 90 90 160 160 125S250 70 300 90" stroke="#4c93a6" strokeWidth="14" fill="none" />
      <path d="M20 40C70 20 90 90 150 75" stroke="#b9853a" strokeWidth="5" strokeDasharray="8 6" fill="none" />
      <circle cx="150" cy="75" r="16" fill="#8e1326" stroke="#e6bd63" strokeWidth="4" />
      <text x="150" y="112" fill="#8e1326" fontFamily="Kavivanar, cursive" fontSize="18" textAnchor="middle">Reception</text>
    </svg>
    <p><a href={mapsUrl(w.reception)} target="_blank" rel="noreferrer">Directions to the reception</a></p>
    </>
}

export const scenes = [
  () => <><p lang="ta">திருமண அழைப்பிதழ்</p><h1>Our invitation</h1><p>With the blessings of our elders, we invite you to celebrate with us.</p><p>Swipe up to begin.</p></>,
  () => <><div className="couple-names">
  <h1>
    <span className="bride-name">{w.groom}</span>
    <span className="ampersand">&amp;</span>
    <span className="groom-name">{w.bride}</span>
  </h1>
  <p>are getting married</p>
</div></>,
  Countdown,
  () => <><h2>Our story</h2><p>{w.story}</p></>,
  () => <ScratchCard kind="reception" title="The reception" event="Evening celebration" v={w.reception} />,
  VenueMap,
  ({ restart }) => <><h2 lang="ta">நன்றி</h2><p>May your home be as bright as these lamps. Thank you for blessing us.</p><button onClick={restart}>Watch again from the start</button></>,
]