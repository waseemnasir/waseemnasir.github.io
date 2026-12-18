'use client'

import { useEffect, useRef } from 'react'
import { dots } from '@/lib/dots/store'
import { N } from '@/lib/dots/util'
import { Reveal, Title } from '../Reveal'
import { Rich } from '../Rich'
import { TextLink } from '../TextLink'
import { useSteps } from '../useSteps'

export function CheckIn() {
  const ref = useSteps([0.78])
  const count = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    // A share, not a head count. The five who miss a punch keep it at 99%.
    dots.onCount = (n) => {
      if (count.current) count.current.textContent = `${Math.floor((n / N) * 100)}%`
    }
    return () => {
      dots.onCount = null
    }
  }, [])

  return (
    <section ref={ref} className="scene checkin" id="ess" data-scene="checkin" data-from={520} data-to={570} style={{ '--len': 2.4 } as React.CSSProperties}>
      <div className="pin">
        <div className="copy">
          <Title>At nine, the whole company checks in.</Title>
          <Reveal delay={0.25}>
            <Rich>
              They do it on ESS, the employee platform I build and own at TallyMarks Consulting (TMC). A QR code or a location, one tap, and the day has started, in Pakistan and in Saudi Arabia.
            </Rich>
          </Reveal>
          <ul className="facts">
            <li>
              <b>~70%</b> less manual HR work
            </li>
            <li>
              <b>~50%</b> less time waiting for approvals
            </li>
          </ul>
          <p className="more">
            <TextLink href="/work/ess">More about ESS</TextLink>
          </p>
        </div>
        <div className="stage-box">
          <div className="stage" data-stage />
          <p className="counter" aria-hidden>
            <span ref={count}>0%</span> checked in
          </p>
        </div>
        <p className="tag" data-label="missed">
          <span>Missed a punch? ESS notices.</span>
        </p>
      </div>
    </section>
  )
}
