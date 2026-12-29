import { Component, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Envelope from './Envelope'
import Madal from './Madal'
import World, { BACKDROPS } from './World'
import { scenes } from './Scenes'

const canRender = (() => { try { return !!document.createElement('canvas').getContext('webgl2') && (navigator.deviceMemory ?? 4) > 1 } catch { return false } })()
class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function App() {
  const [stage, setStage] = useState('envelope'), [run, setRun] = useState(0)
  const open = stage === 'journey'
  const [active, setActive] = useState(0)
  const progress = useRef(0), scroller = useRef()
  const onScroll = e => {
    const el = e.currentTarget
    progress.current = el.scrollTop / (el.scrollHeight - el.clientHeight)
    setActive(Math.round(progress.current * (scenes.length - 1)))
  }
  const restart = () => { scroller.current.scrollTo(0, 0); progress.current = 0; setActive(0); setRun(r => r + 1); setStage('envelope') }
  useEffect(() => { if (open) scroller.current.focus() }, [open])
  const flat = <div className="flat" style={{ backgroundImage: `url(./assets/${BACKDROPS[active]}.jpg)` }} />
  return <MotionConfig reducedMotion="user">
    {canRender ? <Guard fallback={flat}><World progress={progress} /></Guard> : flat}
    <main key={run} ref={scroller} onScroll={onScroll} tabIndex={-1} aria-label="Invitation details" inert={open ? undefined : ''}>
      {scenes.map((Scene, i) => <section key={i} className={i === active ? 'on' : ''}><div className="card"><Scene restart={restart} /></div></section>)}
    </main>
    <AnimatePresence>
      {stage === 'envelope' && <Envelope key="e" onOpen={() => setStage('madal')} />}
      {stage === 'madal' && <Madal key="m" onNext={() => setStage('journey')} />}
    </AnimatePresence>
  </MotionConfig>
}
