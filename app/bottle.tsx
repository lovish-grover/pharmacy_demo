'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'

// Positions use the photograph's 750 by 500 coordinate system.
const pieces = [
  { delay: 0, x: 507, y: 365, angle: 349, tablet: false },
  { delay: 540, x: 404, y: 393, angle: 198, tablet: false },
  { delay: 1130, x: 351, y: 429, angle: 255, tablet: true }
]

function Spill() {
  const scene = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = scene.current
    if (!svg) return
    const layers = Array.from(svg.querySelectorAll<SVGGElement>('[data-piece]'))
    const start = performance.now() + 280
    let frame = 0
    function draw(now: number) {
      const elapsed = now - start
      layers.forEach((layer, i) => {
        const p = pieces[i]
        const t = Math.min(1, (elapsed - p.delay) / 1680)
        if (t < 0) return
        const [shadow, body] = layer.children
        // Ease the roll to a stop, with three progressively smaller rebounds.
        const roll = 1 - (1 - t) ** 2
        const x = 247 + (p.x - 247) * roll
        const floor = 340 + (p.y - 340) * roll
        const phase = t < .32 ? t / .32 : t < .58 ? (t - .32) / .26 :
          t < .75 ? (t - .58) / .17 : (t - .75) / .25
        const height = t < .32 ? 87 * (1 - phase ** 2) :
          4 * phase * (1 - phase) * (t < .58 ? 31 : t < .75 ? 10 : 2)
        const scale = .33 + .67 * Math.min(1, t / .28)
        const angle = -52 + (p.angle + 52) * roll
        layer.setAttribute('opacity', String(Math.min(1, t * 17)))
        shadow.setAttribute('transform', `translate(${x + 4} ${floor + 18}) scale(${scale})`)
        shadow.setAttribute('opacity', String(.36 * Math.exp(-height / 25)))
        body.setAttribute('transform', `translate(${x} ${floor - height}) scale(${scale}) rotate(${p.tablet ? 0 : angle})`)
        if (p.tablet) body.lastElementChild?.setAttribute('transform', `scale(1 .64) rotate(${angle})`)
      })
      if (elapsed < 2850) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <svg ref={scene} viewBox="0 0 750 500" aria-hidden="true" className="spill">
    <defs>
      <linearGradient id="shell" x2="0" y2="1">
        <stop stopColor="#b3b9a2"/><stop offset=".26" stopColor="#f3efe4"/>
        <stop offset=".57" stopColor="#fffef7"/><stop offset="1" stopColor="#c5c8b4"/>
      </linearGradient>
      <linearGradient id="cap" x2="0" y2="1">
        <stop stopColor="#004338"/><stop offset=".28" stopColor="#00786d"/>
        <stop offset=".61" stopColor="#00b2a4"/><stop offset=".85" stopColor="#009184"/>
        <stop offset="1" stopColor="#006056"/>
      </linearGradient>
      <radialGradient id="shade"><stop stopColor="#0b3321"/><stop offset="1" stopColor="#05432b" stopOpacity="0"/></radialGradient>
      <linearGradient id="rim"><stop stopColor="#c3c6ad"/><stop offset=".4" stopColor="#eeeeda"/><stop offset="1" stopColor="#909d82"/></linearGradient>
    </defs>
    {pieces.map(p => <g key={p.delay} data-piece="" opacity="0">
      <ellipse rx={p.tablet ? 43 : 62} ry="16" fill="url(#shade)"/>
      {p.tablet ? <g>
        <path d="M-29 -5v12a29 16 0 0 0 58 0V-5Z" fill="url(#rim)"/>
        <ellipse cy="-5" rx="29" ry="16" fill="#fcfaf1"/>
        <g><path d="M-25 -8H25" stroke="#d0d1be" strokeWidth="3"/><path d="M-25 -6H25" stroke="white" strokeWidth="2"/></g>
      </g> : <g>
        <rect x="-46" y="-19" width="92" height="38" rx="19" fill="url(#shell)"/>
        <path d="M-2 -19H27a19 19 0 0 1 0 38H-2Q-6 0-2-19" fill="url(#cap)"/>
        <path d="M1 10H27Q35 10 37 6" stroke="white" strokeOpacity=".47" fill="none" strokeLinecap="round" strokeWidth="2"/>
        <ellipse cx="32" cy="13" rx="4" ry="1.6" fill="white" opacity=".8"/>
      </g>}
    </g>)}
    {[ [315,143], [537,110], [395,191] ].map(([x,y],i)=>
      <g transform={`translate(${x} ${y})`} key={x}>
        <path className="gleam" style={{animationDelay:(.25+i*1.05)+'s'}} fill="white" d="M0 -19Q2 -2 14 0Q2 2 0 19Q-2 2-14 0Q-2 -2 0 -19"/>
      </g>)}
  </svg>
}

export default function Bottle() {
  const [loaded, setLoaded] = useState(false)
  const [motion, setMotion] = useState(false)
  const [play, replay] = useState(0)
  useEffect(() => {
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotion(!pref.matches)
    sync()
    pref.addEventListener('change', sync)
    return () => pref.removeEventListener('change', sync)
  }, [])
  return <>
    <div className="art" aria-hidden="true">
      <div className="stage">
        <img src="/hero.webp" fetchPriority="high" alt="" onLoad={() => setLoaded(true)}
          ref={node => { if (node?.complete && node.naturalWidth) setLoaded(true) }}/>
        {motion && loaded && <Spill key={play}/>}
      </div>
    </div>
    {motion && loaded && <button type="button" className="replay" aria-label="Replay capsule animation"
      title="Replay capsule animation" onClick={() => replay(n=>n+1)}><RotateCcw/></button>}
  </>
}
