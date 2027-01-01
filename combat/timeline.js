import { skillById } from './skills.js'

// Seconds measured from cast start. Counter cuts use time since activation.
export const BRAKE=.16, BREAK_TIME=.75, AIR_HIT=.20+1e-9
export const DASH_WIND=skillById[2].windup
export const chaseHit=.11
export const mirrorEnd=.25
export const thunderStart=.18, thunderHit=.46
export const stormLock=.65, stormHit=1.15
export const moonRise=.15, moonDive=.12
export const punches=Object.freeze([.12,.22,.32,.42,.52,.73])
export const finisherTime=punches[punches.length-1]
export const mirrorWind=.14
export const returnDuration=.86
export const cutTimes=Object.freeze([.20,.42])
export const ICE_DURATION=1.75, ICE_STILL=ICE_DURATION-.2

// Shared by collision checks, previews and effects.
export const lotus={wind:skillById[3].windup,rx:265,ry:265/3.4}
export const silenceRadiusY=126
export const stormRange={rx:190,ry:70}
export const waveRange={offset:48,rx:135,ry:65}
