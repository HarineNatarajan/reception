
import { useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useTransform,
  animate
} from 'framer-motion'
import { wedding as w } from './config'

const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

export default function Madal({ onNext }) {
  const [opened, setOpened] = useState(false)
  const [pulling, setPulling] = useState(false)
  const busy = useRef(false)

  const progress = useMotionValue(0)

 const paperHeight = useTransform(
  progress,
  v => `${Math.max(0.5, v * 100)}%`
)

const getPaperHeight = () => {
  const width = window.innerWidth
  const height = window.innerHeight

  if (height <= 650) {
    return Math.min(285, height * 0.39)
  }

  if (width <= 700) {
    return Math.min(350, height * 0.44)
  }

  return Math.min(390, height * 0.49)
}

const rollerY = useTransform(
  progress,
  v => v * getPaperHeight()
)

const tasselY = useTransform(
  progress,
  v => v * getPaperHeight()
)
  const finishReveal = async () => {
    if (busy.current) return
    busy.current = true
    setPulling(false)

    await animate(progress, 1, {
      duration: 1.55,
      ease: [0.22, 0.1, 0.2, 1]
    })

    setOpened(true)
  }

  const handlePan = (_, info) => {
    if (busy.current) return
    setPulling(true)
    progress.set(clamp(info.offset.y / 230, 0, 1))
  }

  const handlePanEnd = () => {
    setPulling(false)
    if (busy.current) return

    if (progress.get() > 0.45) {
      finishReveal()
    } else {
      animate(progress, 0, {
        type: 'spring',
        stiffness: 130,
        damping: 17
      })
    }
  }

  return (
    <motion.div
      className="screen madal-screen"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Existing painted background stays visible */}

     

      <div className="madal-composition">

        {/* Decorative hanging thread */}
        <div className="madal-hanging-thread">
          <span />
        </div>

        {/* Ornamental top rod */}
        <div className="madal-top-rod">
          <span className="madal-rod-finial left" />
          <span className="madal-rod-center">✥</span>
          <span className="madal-rod-finial right" />
        </div>

        {/* Paper scroll */}
        <motion.div
          className="madal-scroll-window"
          style={{ height: paperHeight }}
        >
          <div className="madal-scroll-paper">
            <div className="madal-scroll-border">

              {/* Corner ornaments */}
              <span className="madal-corner top-left">❧</span>
              <span className="madal-corner top-right">❧</span>
              <span className="madal-corner bottom-left">❧</span>
              <span className="madal-corner bottom-right">❧</span>

              <div className="madal-content">

                <div className="madal-top-decoration">
                  <span />
                  <b>✦</b>
                  <span />
                </div>

                <img
                  src="./assets/lotus.png"
                  className="madal-lotus-art"
                  alt=""
                />

                <motion.div
                  className="madal-revealed-content"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{
                    opacity: opened ? 1 : 0,
                    y: opened ? 0 : 22
                  }}
                  transition={{
                    duration: 1,
                    delay: opened ? 0.25 : 0
                  }}
                  aria-hidden={!opened}
                >
                  <p className="madal-blessing">
                    WITH THE BLESSINGS OF OUR ELDERS
                  </p>

                  <p className="madal-intro">
                    Two hearts, one beautiful journey
                  </p>

                  <h1 className="madal-names">
                    <span>{w.groom}</span>
                    <i>&amp;</i>
                    <span>{w.bride}</span>
                  </h1>

                  <div className="madal-gold-divider">
                    <span />
                    <b>❖</b>
                    <span />
                  </div>

                  <p className="madal-invitation-copy">
                    joyfully invite you to be a part
                    <br />
                    of their wedding celebration
                  </p>

                  
                </motion.div>

                <div className="madal-bottom-decoration">
                  <span>✧</span>
                  <span>❀</span>
                  <span>✧</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom rolling bar */}
        <motion.div
  className="madal-bottom-rod"
  style={{ y: rollerY }}
>
  <span className="roller-end left" />
  <span className="roller-end right" />
</motion.div>

        {/* Pull tassel */}
        {!opened && (
          <motion.button
            type="button"
            className={`madal-pull-tassel ${pulling ? 'is-pulling' : ''}`}
            style={{ y: tasselY }}
            onPan={handlePan}
            onPanEnd={handlePanEnd}
            onClick={e => {
              if (e.detail === 0) finishReveal()
            }}
            aria-label="Pull down to reveal the couple"
          >
            <span className="tassel-thread" />
            <span className="tassel-jewel">✦</span>
            <span className="tassel-drop" />
            <span className="tassel-fringe" />
          </motion.button>
        )}
      </div>

      {/* Interaction instruction */}
      <div className="madal-instruction">
        {opened ? (
          <motion.button
            className="madal-continue"
            onClick={onNext}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            Continue to the celebrations
            <span>→</span>
          </motion.button>
        ) : (
          <>
            <p>
              {pulling
                ? 'Keep pulling to unfold the invitation'
                : 'A beautiful story awaits…'}
            </p>
            <span>Pull the golden tassel to reveal</span>
            <button onClick={finishReveal}>
              Or tap to unfold
            </button>
          </>
        )}
      </div>

      {/* Existing lamp artwork */}
      <img
        className="madal-side-lamp left"
        src="./assets/lamp.png"
        alt=""
      />
      <img
        className="madal-side-lamp right"
        src="./assets/lamp.png"
        alt=""
      />

      {/* Flower petals after reveal */}
      {opened &&
        Array.from({ length: 14 }, (_, i) => (
          <motion.i
            key={i}
            className="madal-falling-petal"
            style={{ left: `${(i * 31) % 100}%` }}
            initial={{ y: -25, opacity: 0 }}
            animate={{
              y: '100dvh',
              opacity: [0, 0.8, 0],
              rotate: 220
            }}
            transition={{
              duration: 5 + (i % 3),
              delay: i * 0.2,
              repeat: Infinity,
              ease: 'linear'
            }}
          />
        ))}
    </motion.div>
  )
}
