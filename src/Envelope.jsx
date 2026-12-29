
import { useState } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { wedding as w } from './config'

export default function Envelope({ onOpen }) {
  const [untied, setUntied] = useState(false)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const tail = side => ([dx, dy]) =>
    `M200 40 C${200 + side * 45 + dx * .3} ${90 + dy * .3} ${200 + side * 20 + dx} ${130 + dy * .7} ${200 + side * 65 + dx} ${185 + dy} l${-side * 16} -10 l${-side * 18} 14 C${200 + dx * .8} ${130 + dy * .6} ${200 + side * 25} 90 ${200 - side * 8} 46Z`

  const left = useTransform([x, y], tail(-1))
  const right = useTransform([x, y], tail(1))

  const untie = () => {
    if (untied) return
    setUntied(true)
    setTimeout(onOpen, 3000)
  }

  const end = () => {
    if (y.get() > 90) {
      untie()
    } else {
      animate(x, 0, { type: 'spring' })
      animate(y, 0, { type: 'spring' })
    }
  }

  return (
    <motion.div
      className="screen silk"
      exit={{ opacity: 0 }}
      transition={{ duration: .8 }}
    >
      <div className="envelope">

        <motion.div
          className="letter"
          animate={untied ? { y: '-20%', zIndex: 3 } : {}}
          transition={{ delay: 1.8, duration: 1 }}
        >
          <p>With the blessings of our elders</p>
          <h2>Reception Invitation</h2>
        </motion.div>

        {/* Envelope pocket – flower bouquets removed */}
        <div className="pocket frame" />

        {/* New pink lotus border */}
        <motion.img
          className="envelope-lotus-border"
          src="./assets/lotus border.png"
          alt=""
          animate={untied ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: .8 }}
        />

        <motion.div
          className="flap"
          initial={false}
          animate={
            untied
              ? { rotateX: 180, zIndex: 1 }
              : { rotateX: 0, zIndex: 4 }
          }
          transition={{ delay: .9, duration: 1 }}
        />

        <motion.div
          className="band"
          animate={untied ? { opacity: 0, y: 200 } : {}}
          transition={{ duration: .9 }}
        />

        <motion.div
          className="emblem"
          animate={untied ? { opacity: 0 } : {}}
        >
          <img src="./assets/lotus.png" alt="" />
        </motion.div>

        <motion.svg
          className="ribbon"
          viewBox="0 0 400 320"
          animate={
            untied
              ? { y: 500, rotate: 8, opacity: 0 }
              : {}
          }
          transition={{ duration: 1.3, ease: 'easeIn' }}
        >
          <defs>
            <linearGradient id="satin" x1="0" x2="1" y2=".4">
              {['#5a0414', '#b3122f', '#ff7085', '#a50d29', '#e02c49', '#64051a'].map((c, i) => (
                <stop key={i} offset={i / 5} stopColor={c} />
              ))}
            </linearGradient>
          </defs>

          <g fill="url(#satin)" stroke="#e6bd63" strokeWidth="1">
            <motion.path d={left} />
            <motion.path d={right} />

            {[1, -1].map(s => (
              <g key={s} transform={`translate(200 40) scale(${s} 1)`}>
                <path d="M0 0C-40-50-110-40-100 0S-35 35 0 8Z" />
                <path
                  d="M-18 2C-45-20-80-18-78 0S-42 12-18 2Z"
                  fill="#4d0311"
                />
              </g>
            ))}

            <rect x="182" y="24" width="36" height="34" rx="11" />
          </g>
        </motion.svg>

        {!untied && (
          <motion.button
            className="grip"
            style={{ x, y }}
            drag
            dragMomentum={false}
            dragConstraints={{
              top: 0,
              bottom: 140,
              left: -60,
              right: 60
            }}
            dragElastic={.1}
            onDragEnd={end}
            onClick={e => e.detail === 0 && untie()}
            aria-label={`Open the invitation of ${w.bride} and ${w.groom}`}
          />
        )}
      </div>

      <p className="hint">Pull the ribbon to open your invitation</p>

      {!untied && (
        <button className="link" onClick={untie}>
          Or tap here to open
        </button>
      )}
    </motion.div>
  )
}
