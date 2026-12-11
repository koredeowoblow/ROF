import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react'
import {
  ArrowRight,
  RotateCw,
  Shuffle,
  Layers,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Check,
  Ruler,
  ZoomIn,
  ZoomOut,
  Compass,
  Play,
  Pause,
  Hand,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { Product, Variant } from '@/api/types'
import { initialContentConfig, type ContentConfig } from '@/content/config'
import { useBagStore } from '@/features/bag/bagStore'
import { Button } from '@/components/Button'
import { DiamondMark } from '@/components/Logo'
import { SizeGuide } from '@/components/SizeGuide'
import { formatNaira, formatNairaAria } from '@/lib/money'
import { resolveMediaUrl } from '@/lib/media'
import { cn } from '@/lib/utils'

interface RunwayPiece {
  id: string
  slug: string
  position: number
  lookLabel: string
  shortTitle: string
  name: string
  colour: string
  swatch: string
  image: string
  images: string[]
  price: number
  print: string
  fabricWeight: string
  fitCut: string
  printMethod: string
  careNote: string
  sizes: Variant[]
}

export function normalizeAngle360(deg: number): number {
  return ((Math.round(deg) % 360) + 360) % 360
}

const DEFAULT_VARIANTS: Variant[] = [
  { size: 'S', stock: 5 },
  { size: 'M', stock: 8 },
  { size: 'L', stock: 10 },
  { size: 'XL', stock: 6 },
  { size: 'XXL', stock: 4 },
]

const FALLBACK_PIECES: RunwayPiece[] = [
  {
    id: 'prod-1',
    slug: 'destined-cards-tee',
    position: 1,
    lookLabel: 'Look 01',
    shortTitle: 'Destined Cards',
    name: 'Destined Cards Tee',
    colour: 'Forest Green',
    swatch: '#1B382B',
    image: '/images/destined-cards-green.webp',
    images: ['/images/destined-cards-green.webp'],
    price: 30000,
    print: 'Five cracked playing cards & red dice on 320GSM cotton',
    fabricWeight: '320 GSM Combed Cotton',
    fitCut: 'Boxy Dropped-Shoulder Lagos Cut',
    printMethod: 'Cracked Multi-Screen Plastisol + Gloss Red Dice Ink',
    careNote: 'Cold wash inside-out. Shade dry. Never iron print.',
    sizes: DEFAULT_VARIANTS,
  },
  {
    id: 'prod-2',
    slug: 'rage-wave-tee-white',
    position: 2,
    lookLabel: 'Look 02',
    shortTitle: 'Rage Wave',
    name: 'Rage Wave Tee',
    colour: 'Optic White',
    swatch: '#F4F3EF',
    image: '/images/rage-wave-white.webp',
    images: ['/images/rage-wave-white.webp'],
    price: 25000,
    print: 'Warped kinetic wordmark in rage red & cool mint',
    fabricWeight: '320 GSM Combed Cotton',
    fitCut: 'Boxy Dropped-Shoulder Lagos Cut',
    printMethod: 'Kinetic Split-Screen Plastisol + Woven Lilac Neck Tab',
    careNote: 'Cold wash inside-out. Shade dry. Never iron print.',
    sizes: DEFAULT_VARIANTS,
  },
  {
    id: 'prod-3',
    slug: 'rage-wave-tee-black',
    position: 3,
    lookLabel: 'Look 03',
    shortTitle: 'Rage Wave',
    name: 'Rage Wave Tee',
    colour: 'Jet Black',
    swatch: '#161514',
    image: '/images/rage-wave-black.webp',
    images: ['/images/rage-wave-black.webp'],
    price: 25000,
    print: 'Warped kinetic wordmark on jet-black 320GSM cotton',
    fabricWeight: '320 GSM Combed Cotton',
    fitCut: 'Boxy Dropped-Shoulder Lagos Cut',
    printMethod: 'Kinetic Split-Screen Plastisol + Woven Lilac Neck Tab',
    careNote: 'Cold wash inside-out. Shade dry. Never iron print.',
    sizes: DEFAULT_VARIANTS,
  },
  {
    id: 'prod-4',
    slug: 'rage-scribble-tee-white',
    position: 4,
    lookLabel: 'Look 04',
    shortTitle: 'Rage Scribble',
    name: 'Rage Scribble Tee',
    colour: 'Optic White',
    swatch: '#F4F3EF',
    image: '/images/rage-scribble-white.webp',
    images: ['/images/rage-scribble-white.webp'],
    price: 28000,
    print: 'Single-line scribble artwork in burnt orange frame',
    fabricWeight: '320 GSM Combed Cotton',
    fitCut: 'Boxy Dropped-Shoulder Lagos Cut',
    printMethod: 'Fine-Line Burnt Orange Screenprint in Architectural Border',
    careNote: 'Cold wash inside-out. Shade dry. Never iron print.',
    sizes: DEFAULT_VARIANTS,
  },
  {
    id: 'prod-5',
    slug: 'rage-scribble-tee-black',
    position: 5,
    lookLabel: 'Look 05',
    shortTitle: 'Rage Scribble',
    name: 'Rage Scribble Tee',
    colour: 'Jet Black',
    swatch: '#161514',
    image: '/images/rage-scribble-black.webp',
    images: ['/images/rage-scribble-black.webp'],
    price: 28000,
    print: 'Single-line scribble artwork on jet-black cotton',
    fabricWeight: '320 GSM Combed Cotton',
    fitCut: 'Boxy Dropped-Shoulder Lagos Cut',
    printMethod: 'High-Contrast Burnt Orange Discharge Print on Jet Cotton',
    careNote: 'Cold wash inside-out. Shade dry. Never iron print.',
    sizes: DEFAULT_VARIANTS,
  },
]

function mapProductToPiece(p: Product, idx: number): RunwayPiece {
  const rawImages = p.images?.length ? p.images : [FALLBACK_PIECES[idx]?.image || '/images/destined-cards-green.webp']
  const resolvedImages = rawImages.map((src) => resolveMediaUrl(src))
  return {
    id: p.id,
    slug: p.slug,
    position: p.position,
    lookLabel: p.lookLabel || `Look ${String(p.position).padStart(2, '0')}`,
    shortTitle: p.shortTitle || p.name.replace(/\s+Tee$/i, ''),
    name: p.name,
    colour: p.colour,
    swatch: p.swatch,
    image: resolvedImages[0] || resolveMediaUrl('/images/destined-cards-green.webp'),
    images: resolvedImages,
    price: p.price,
    print: p.print,
    fabricWeight: p.fabricWeight || '320 GSM Combed Cotton',
    fitCut: p.fitCut || 'Boxy Dropped-Shoulder Lagos Cut',
    printMethod: p.printMethod || 'Multi-Layer Plastisol Screenprint',
    careNote: p.careNote || 'Cold wash inside-out. Shade dry. Never iron print.',
    sizes: p.variants?.length ? p.variants : DEFAULT_VARIANTS,
  }
}

/**
 * Short Hardware Hanger Hook SVG
 * Connects directly down from the single 4px overhead rail into the tee neckline (no duplicate bar).
 */
const ConcealedAtelierHanger: React.FC<{ active?: boolean; hovered?: boolean }> = ({
  active = false,
  hovered = false,
}) => (
  <svg
    viewBox="0 0 36 32"
    fill="none"
    aria-hidden="true"
    className="w-8 h-8 mx-auto block overflow-visible pointer-events-none select-none relative z-0 transition-transform duration-150"
  >
    <path
      d="M18 0C22.5 0 24.5 4.5 21 8.5C18.8 11 18 13 18 16V31"
      stroke={hovered && !active ? '#2B3BFF' : active ? '#0A0A0A' : '#3A3A3A'}
      strokeWidth={active ? '3.5' : '3'}
      strokeLinecap="square"
    />
  </svg>
)

/**
 * Woven Crest Reverse (borderless shadow block shown during Shuffle / Draw spin)
 */
const WovenGarmentCrest: React.FC = () => (
  <div
    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
    className="w-[78%] max-w-[196px] mx-auto rounded-none bg-[#0A0A0A] text-[#F4F4F0] shadow-[0_18px_36px_rgba(10,10,10,0.28)] p-5 flex flex-col items-center justify-between aspect-[3/4] select-none pointer-events-none"
  >
    <div className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-[0.1em] text-[#F4F4F0]/75">
      <span>ROF</span>
      <span>320 GSM</span>
    </div>

    <div className="flex flex-col items-center gap-2.5 text-center">
      <DiamondMark size={18} className="text-[#F4F4F0]" filled />
      <span className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[#F4F4F0]">
        Roof of Fame
      </span>
      <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#F4F4F0]/75">
        Lagos
      </span>
    </div>

    <div className="w-full pt-2 flex items-center justify-between text-xs font-mono text-[#F4F4F0]/75">
      <span>COL. 01</span>
      <span>ARCHIVAL</span>
    </div>
  </div>
)

export interface CollectionHeroProps {
  className?: string
}

/**
 * CollectionHero — Borderless Editorial Depth Stage
 * - Oversized outlined "ROOF OF FAME" behind upper canvas + large "Destined for riches." overlapping the top of the full-bleed blue layer
 * - Bleed #2B3BFF stage block behind the 5-tee hanger rail + 40vw ghost numeral at 6% ink opacity behind the tees
 * - Center hero tee scales 1.15x overlapping tilted neighboring tees (±3.5°–5°) with soft drop shadows & two angled stickers
 * - Borderless Runway Index (blue sliding left marker, 50% inactive ink), plain Size letters with filled ink circle selection, and #ECECE6 tinted box cards with overflowing garment renders
 */
export const CollectionHero: React.FC<CollectionHeroProps> = ({ className }) => {
  const navigate = useNavigate()
  const prefersReduced = useReducedMotion()
  const addItem = useBagStore((s) => s.addItem)

  const { data: liveProducts } = useQuery({
    queryKey: ['products', { published: true }],
    queryFn: () => api.getProducts({ published: true }),
  })

  const { data: liveContent } = useQuery({
    queryKey: ['content'],
    queryFn: () => api.getContent<ContentConfig>(),
  })

  const heroContent = liveContent?.hero ?? initialContentConfig.hero
  const sizeMeasurements =
    liveContent?.help?.sizeGuide?.measurements ?? initialContentConfig.help.sizeGuide.measurements

  const [pieces, setPieces] = useState<RunwayPiece[]>(FALLBACK_PIECES)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState<Variant['size'] | null>(null)
  const [unboxSequence, setUnboxSequence] = useState(1)
  const [rackPhase, setRackPhase] = useState<'settled' | 'gathering' | 'gliding'>('settled')
  const [rouletteIdx, setRouletteIdx] = useState<number | null>(null)
  const [drawingState, setDrawingState] = useState<{ pieceIdx: number; phase: 'lift' | 'reveal' } | null>(null)
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({})
  const [drawnPiece, setDrawnPiece] = useState<RunwayPiece | null>(null)
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false)
  const [stageWidth, setStageWidth] = useState<number>(680)
  const [screenWidth, setScreenWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  )
  const [isTouch, setIsTouch] = useState(false)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [justAdded, setJustAdded] = useState(false)
  const [shuffleSpins, setShuffleSpins] = useState(0)
  const [statusAnnouncement, setStatusAnnouncement] = useState('')
  const [loupeActive, setLoupeActive] = useState(false)
  const [loupeVisible, setLoupeVisible] = useState(false)
  const [inspect360, setInspect360] = useState(false)
  const [orbitYaw, setOrbitYaw] = useState(0)
  const [orbitPitch, setOrbitPitch] = useState(0)
  const [autoOrbit, setAutoOrbit] = useState(false)
  const [isHandDragging, setIsHandDragging] = useState(false)
  const [activePin, setActivePin] = useState<'collar' | 'fabric' | 'print' | null>(null)

  const rawTiltX = useMotionValue(0)
  const rawTiltY = useMotionValue(0)
  const rawDragOffsetX = useMotionValue(0)
  const loupeXPct = useMotionValue(50)
  const loupeYPct = useMotionValue(45)
  const loupeLeft = useTransform(loupeXPct, (v) => `${v}%`)
  const loupeTop = useTransform(loupeYPct, (v) => `${v}%`)
  const loupeBgPos = useTransform([loupeXPct, loupeYPct], ([x, y]) => `${x}% ${y}%`)
  const dragOffsetX = useSpring(rawDragOffsetX, { stiffness: 320, damping: 26 })
  const tiltX = useSpring(rawTiltX, { stiffness: 220, damping: 22 })
  const tiltY = useSpring(rawTiltY, { stiffness: 220, damping: 22 })
  const backdropParallaxX = useTransform(tiltY, [-10, 10], [18, -18])
  const backdropParallaxY = useTransform(tiltX, [-7, 7], [12, -12])
  const circleParallaxX = useTransform(tiltY, [-10, 10], [-12, 12])
  const circleParallaxY = useTransform(tiltX, [-7, 7], [-8, 8])
  const dragSwingZ = useTransform(dragOffsetX, [-120, 120], [6.5, -6.5])
  const shadowScaleX = useTransform(dragOffsetX, [-120, 0, 120], [0.88, 1, 0.88])

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const stageContainerRef = useRef<HTMLDivElement>(null)
  const didDragRef = useRef(false)
  const handPointerRef = useRef<{
    active: boolean
    pointerId: number | null
    anchorX: number
    anchorY: number
    startYaw: number
    startPitch: number
    movedPx: number
  }>({
    active: false,
    pointerId: null,
    anchorX: 0,
    anchorY: 0,
    startYaw: 0,
    startPitch: 0,
    movedPx: 0,
  })
  const wheelAccumRef = useRef(0)
  const wheelResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (liveProducts && liveProducts.length > 0) {
      const sorted = liveProducts
        .slice()
        .sort((a, b) => a.position - b.position)
        .slice(0, 5)
        .map(mapProductToPiece)
      setPieces(sorted)
      setActiveIndex((prev) => (prev < sorted.length ? prev : 0))
    }
  }, [liveProducts])

  useEffect(() => {
    const onResize = () => setScreenWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    if (typeof window !== 'undefined') {
      setIsTouch(!window.matchMedia('(pointer: fine)').matches)
    }

    const stageEl = stageContainerRef.current
    let observer: ResizeObserver | null = null
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      setStageWidth(stageEl.clientWidth || 680)
      observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0) {
            setStageWidth(entry.contentRect.width)
          }
        }
      })
      observer.observe(stageEl)
    }

    return () => {
      window.removeEventListener('resize', onResize)
      observer?.disconnect()
      timersRef.current.forEach((t) => clearTimeout(t))
    }
  }, [])

  // Smooth 360° Auto-Turntable Orbit Loop (when autoOrbit + inspect360 enabled)
  useEffect(() => {
    if (!inspect360 || !autoOrbit || prefersReduced) return
    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime)
      lastTime = now
      if (!handPointerRef.current.active) {
        setOrbitYaw((prev) => prev + (dt * 0.045))
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [inspect360, autoOrbit, prefersReduced])

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t))
    timersRef.current = []
  }

  const activePiece = pieces[activeIndex] || pieces[0]

  const triggerUnbox = useCallback((idx: number, clearDrawn = true) => {
    setDrawingState(null)
    setRouletteIdx(null)
    setSelectedSize(null)
    setLoupeActive(false)
    setJustAdded(false)
    setOrbitYaw(0)
    setOrbitPitch(0)
    setActivePin(null)
    rawDragOffsetX.set(0)
    if (clearDrawn) setDrawnPiece(null)
    setActiveIndex(idx)
    setUnboxSequence((n) => n + 1)
  }, [rawDragOffsetX])

  const handleSelectPiece = useCallback(
    (idx: number) => {
      if (idx === activeIndex) return
      triggerUnbox(idx, true)
    },
    [activeIndex, triggerUnbox]
  )

  const handlePrev = useCallback(() => {
    const nextIdx = (activeIndex - 1 + pieces.length) % pieces.length
    triggerUnbox(nextIdx, true)
  }, [activeIndex, pieces.length, triggerUnbox])

  const handleNext = useCallback(() => {
    const nextIdx = (activeIndex + 1) % pieces.length
    triggerUnbox(nextIdx, true)
  }, [activeIndex, pieces.length, triggerUnbox])

  const handleToggleFlip = useCallback((pieceId: string) => {
    setFlippedMap((prev) => ({ ...prev, [pieceId]: !prev[pieceId] }))
  }, [])

  const handleQuickAdd = useCallback(
    (piece: RunwayPiece, e: React.MouseEvent<HTMLButtonElement>) => {
      if (!selectedSize) return
      const rect = e.currentTarget.getBoundingClientRect()
      addItem(
        {
          productId: piece.id,
          name: piece.name,
          colour: piece.colour,
          size: selectedSize,
          unitPrice: piece.price,
          image: piece.image,
        },
        1,
        {
          openDrawer: true,
          sourceRect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
        }
      )
      setJustAdded(true)
      setStatusAnnouncement(`Added ${piece.name} size ${selectedSize} to shopping bag.`)
      setTimeout(() => setJustAdded(false), 1200)
    },
    [addItem, selectedSize]
  )

  const handleShuffle = useCallback(() => {
    if (pieces.length <= 1 || rackPhase !== 'settled' || rouletteIdx !== null) return
    clearTimers()
    setFlippedMap({})
    setDrawingState(null)
    setDrawnPiece(null)
    setSelectedSize(null)
    setShuffleSpins((n) => n + 1)

    const shuffleArray = (items: RunwayPiece[]) => {
      const next = [...items]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      if (next[0]?.id === items[activeIndex]?.id && next.length > 1) {
        ;[next[0], next[1]] = [next[1], next[0]]
      }
      return next
    }

    if (prefersReduced) {
      const nextPieces = shuffleArray(pieces)
      setPieces(nextPieces)
      setActiveIndex(0)
      setUnboxSequence((n) => n + 1)
      setStatusAnnouncement(`Rail shuffled. Featured piece: ${nextPieces[0].name} in ${nextPieces[0].colour}.`)
      return
    }

    setRackPhase('gathering')
    const t1 = setTimeout(() => {
      setRackPhase('gliding')
      const nextPieces = shuffleArray(pieces)
      setPieces(nextPieces)
      setActiveIndex(0)
      setUnboxSequence((n) => n + 1)
      setStatusAnnouncement(`Rail shuffled. Featured piece: ${nextPieces[0].name} in ${nextPieces[0].colour}.`)
    }, 200)

    const t2 = setTimeout(() => {
      setRackPhase('settled')
    }, 560)

    timersRef.current = [t1, t2]
  }, [pieces, activeIndex, rackPhase, rouletteIdx, prefersReduced])

  const handleDrawPiece = useCallback(() => {
    if (pieces.length <= 1 || rackPhase !== 'settled' || rouletteIdx !== null) return
    clearTimers()
    setFlippedMap({})
    setSelectedSize(null)

    const candidates = pieces.map((_, i) => i).filter((i) => i !== activeIndex)
    const drawnIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0
    const picked = pieces[drawnIdx]

    if (prefersReduced) {
      setActiveIndex(drawnIdx)
      setDrawnPiece(picked)
      setUnboxSequence((n) => n + 1)
      setStatusAnnouncement(`Unboxed onto hanger: ${picked.name} in ${picked.colour}, ${formatNaira(picked.price)}.`)
      return
    }

    const steps = 6
    const stepTimers: ReturnType<typeof setTimeout>[] = []
    for (let s = 0; s < steps; s++) {
      const targetStepIdx = s === steps - 1 ? drawnIdx : (activeIndex + s + 1) % pieces.length
      stepTimers.push(
        setTimeout(() => {
          setRouletteIdx(targetStepIdx)
        }, s * 65)
      )
    }

    const tLift = setTimeout(() => {
      setRouletteIdx(null)
      setDrawingState({ pieceIdx: drawnIdx, phase: 'lift' })
    }, steps * 65)

    const tReveal = setTimeout(() => {
      setDrawingState({ pieceIdx: drawnIdx, phase: 'reveal' })
      setActiveIndex(drawnIdx)
      setDrawnPiece(picked)
      setUnboxSequence((n) => n + 1)
      setStatusAnnouncement(`Unboxed onto hanger: ${picked.name} in ${picked.colour}, ${formatNaira(picked.price)}.`)
    }, steps * 65 + 210)

    const tSettle = setTimeout(() => {
      setDrawingState(null)
    }, steps * 65 + 540)

    timersRef.current = [...stepTimers, tLift, tReveal, tSettle]
  }, [pieces, activeIndex, rackPhase, rouletteIdx, prefersReduced])

  const handleToggle360 = useCallback(
    (force?: boolean) => {
      setInspect360((prev) => {
        const next = force !== undefined ? force : !prev
        if (next) {
          setLoupeActive(false)
          setFlippedMap({})
          setOrbitYaw(0)
          setOrbitPitch(0)
          setAutoOrbit(!prefersReduced)
          setStatusAnnouncement(`360 degree on-the-spot inspect opened for ${activePiece.name}. Drag left or right to rotate garment.`)
        } else {
          setAutoOrbit(false)
          setOrbitYaw(0)
          setOrbitPitch(0)
          setActivePin(null)
          setStatusAnnouncement(`Closed 360 degree inspect for ${activePiece.name}.`)
        }
        return next
      })
    },
    [activePiece.name, prefersReduced]
  )

  const handleStageKeyDown = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return

    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (inspect360) setOrbitYaw((y) => y - 24)
      else handlePrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      if (inspect360) setOrbitYaw((y) => y + 24)
      else handleNext()
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault()
      handleShuffle()
    } else if (e.key === 'd' || e.key === 'D') {
      e.preventDefault()
      handleDrawPiece()
    } else if (e.key === 'z' || e.key === 'Z') {
      e.preventDefault()
      setLoupeActive((prev) => !prev)
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault()
      handleToggle360()
    } else if (e.key === 'Escape' && inspect360) {
      e.preventDefault()
      handleToggle360(false)
    }
  }

  /**
   * Unified Hand-Scroll & 360° Orbit Pointer Handler
   * Dragging horizontally anywhere across the rack scrolls pieces continuously by hand;
   * in 360° Inspect mode, dragging rotates the garment continuously around 0°–360°.
   */
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const targetEl = e.target as HTMLElement
    // Let internal buttons/links/inputs receive their clicks directly without stealing focus
    if (targetEl.closest('button, a, input, [data-no-hand-drag="true"]')) return

    handPointerRef.current = {
      active: true,
      pointerId: e.pointerId,
      anchorX: e.clientX,
      anchorY: e.clientY,
      startYaw: orbitYaw,
      startPitch: orbitPitch,
      movedPx: 0,
    }
    setIsHandDragging(true)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Synthetic events in tests may not support pointer capture
    }
  }

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = handPointerRef.current
    if (!state.active) return

    const dx = e.clientX - state.anchorX
    const dy = e.clientY - state.anchorY
    state.movedPx = Math.max(state.movedPx, Math.abs(dx))

    if (inspect360) {
      // Smooth continuous 360° orbit on hand drag
      setAutoOrbit(false)
      setOrbitYaw(state.startYaw + dx * 0.95)
      setOrbitPitch(Math.max(-14, Math.min(14, state.startPitch - dy * 0.14)))
      return
    }

    if (Boolean(flippedMap[activePiece.id]) || rackPhase !== 'settled') return

    // Live tactile hand-drag feedback along the rail
    rawDragOffsetX.set(Math.max(-130, Math.min(130, dx * 0.85)))

    // Step seamlessly every 98px of hand travel for true continuous hand-scrolling
    const HAND_STEP_PX = 98
    if (Math.abs(dx) >= HAND_STEP_PX) {
      const forward = dx < 0
      state.anchorX = e.clientX
      rawDragOffsetX.set(0)
      didDragRef.current = true
      setActiveIndex((prev) => {
        const nextIdx = forward
          ? (prev + 1) % pieces.length
          : (prev - 1 + pieces.length) % pieces.length
        return nextIdx
      })
      setUnboxSequence((n) => n + 1)
      setSelectedSize(null)
    }
  }

  const endHandPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = handPointerRef.current
    if (!state.active) return

    const finalDx = e.clientX - state.anchorX
    if (!inspect360 && state.movedPx > 10) {
      didDragRef.current = true
      if (Math.abs(finalDx) > 36) {
        if (finalDx < 0) handleNext()
        else handlePrev()
      }
      setTimeout(() => {
        didDragRef.current = false
      }, 160)
    } else if (inspect360 && state.movedPx > 8) {
      didDragRef.current = true
      setTimeout(() => {
        didDragRef.current = false
      }, 160)
    }

    state.active = false
    state.pointerId = null
    setIsHandDragging(false)
    rawDragOffsetX.set(0)
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore release errors
    }
  }

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Allow horizontal trackpad swipe or Shift+wheel without blocking normal vertical scroll
    const horizontalDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
        ? e.deltaY
        : 0

    if (Math.abs(horizontalDelta) < 2) return
    e.preventDefault()

    if (inspect360) {
      setAutoOrbit(false)
      setOrbitYaw((prev) => prev + horizontalDelta * 0.45)
      return
    }

    wheelAccumRef.current += horizontalDelta
    if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current)
    wheelResetTimerRef.current = setTimeout(() => {
      wheelAccumRef.current = 0
    }, 180)

    if (Math.abs(wheelAccumRef.current) >= 48) {
      if (wheelAccumRef.current > 0) handleNext()
      else handlePrev()
      wheelAccumRef.current = 0
    }
  }

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouch || prefersReduced || Boolean(flippedMap[activePiece.id]) || inspect360) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    rawTiltY.set(nx * 10)
    rawTiltX.set(-ny * 7)
  }

  const handleStageMouseLeave = () => {
    rawTiltX.set(0)
    rawTiltY.set(0)
    setHoveredIdx(null)
  }

  const pieceWidth =
    screenWidth < 480
      ? 216
      : screenWidth < 640
      ? 246
      : screenWidth < 1024
      ? 282
      : screenWidth < 1440
      ? 320
      : 344
  const stageHeight = Math.round(pieceWidth * 1.18) + 46

  const outerHalf = pieceWidth * 0.24
  const maxAllowedSpread = Math.max(58, (stageWidth / 2 - outerHalf - 6) / 2)
  const idealSpread = screenWidth < 640 ? 90 : screenWidth < 1024 ? 156 : 210
  const spreadStep = Math.min(idealSpread, maxAllowedSpread)

  const getHangerTransform = (idx: number, pieceId: string) => {
    if (rackPhase === 'gathering') {
      return {
        x: 0,
        y: 8,
        z: idx * 2,
        rotateZ: 0,
        rotateY: 180,
        scale: 0.9,
        zIndex: 20 + idx,
        opacity: 1,
      }
    }

    if (rackPhase === 'gliding') {
      const isOdd = idx % 2 === 1
      return {
        x: isOdd ? 72 : -72,
        y: -4,
        z: 28 + idx * 4,
        rotateZ: isOdd ? 4.5 : -4.5,
        rotateY: 180,
        scale: 0.96,
        zIndex: 30 + idx,
        opacity: 1,
      }
    }

    if (drawingState?.pieceIdx === idx) {
      const isLifting = drawingState.phase === 'lift'
      return {
        x: 0,
        y: isLifting ? -24 : 0,
        z: 120,
        rotateZ: isLifting ? -3.5 : 0,
        rotateY: isLifting ? 180 : 0,
        scale: isLifting ? 1.18 : 1.15,
        zIndex: 85,
        opacity: 1,
      }
    }

    let diff = idx - activeIndex
    while (diff > 2) diff -= pieces.length
    while (diff < -2) diff += pieces.length

    const isSelected = diff === 0
    const isFlipped = Boolean(flippedMap[pieceId])
    const isHovered = !isTouch && hoveredIdx === idx

    let neighborPush = 0
    if (!isTouch && hoveredIdx !== null && hoveredIdx !== idx && Math.abs(diff) < 2) {
      let hoveredDiff = hoveredIdx - activeIndex
      while (hoveredDiff > 2) hoveredDiff -= pieces.length
      while (hoveredDiff < -2) hoveredDiff += pieces.length
      const push = 20
      neighborPush = diff < hoveredDiff ? -push : push
    }

    // When On-The-Spot 360° Inspect is open, pull side garments quietly aside and lock center garment on turntable
    if (inspect360) {
      const orbitSpread = spreadStep + 42
      return {
        x: isSelected ? 0 : diff * orbitSpread,
        y: isSelected ? 10 : 14,
        z: isSelected ? 140 : -30,
        rotateZ: isSelected ? 0 : diff * 4.5,
        rotateY: isSelected ? orbitYaw : 0,
        scale: isSelected ? 1.32 : 0.54,
        zIndex: isSelected ? 90 : 20 - Math.abs(diff) * 4,
        opacity: isSelected ? 1 : 0.34,
      }
    }

    // All five tees stay at full 100% opacity with true colors; center piece dominates (~1.28x)
    const tiltDeg = isSelected
      ? 0
      : Math.abs(diff) === 1
      ? diff * 3.5
      : diff * 2.5

    return {
      x: diff * spreadStep + neighborPush,
      y: isHovered ? -12 : isSelected ? 8 : -2,
      z: isSelected ? 100 : isHovered ? 62 : Math.abs(diff) === 1 ? 24 : 0,
      rotateZ: isHovered ? (isSelected ? 0 : tiltDeg * 0.45) : tiltDeg,
      rotateY: isFlipped ? 180 : 0,
      scale: isHovered
        ? isSelected
          ? 1.32
          : Math.abs(diff) === 1
          ? 0.88
          : 0.72
        : isSelected
        ? 1.28
        : Math.abs(diff) === 1
        ? 0.74
        : 0.58,
      zIndex: isFlipped ? 75 : isSelected ? 65 : isHovered ? 60 : 40 - Math.abs(diff) * 10,
      opacity: 1,
    }
  }

  return (
    <section
      data-tone="bone"
      aria-label="Roof of Fame (ROF RAGE) Collection 01 Showroom Rail and Box Cards"
      onKeyDown={handleStageKeyDown}
      className={cn(
        'relative w-full bg-[#F4F4F0] text-[#0A0A0A] overflow-x-clip select-none',
        className
      )}
    >
      {/* Main Content Wrapper */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 md:px-8 pt-6 md:pt-8">
        {/* Quiet Editorial Meta Line (Backend Controlled via /api/v1/content) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[#3A3A3A]">
          <span className="inline-flex items-center gap-2 text-[#0A0A0A] font-semibold">
            <DiamondMark size={5} filled className="text-[#0A0A0A]" />
            <span>{heroContent?.brandLabel || 'Roof of Fame (ROF RAGE)'}</span>
          </span>
          <span>{heroContent?.collectionLabel || 'Collection 01 • Five Pieces • Lagos'}</span>
        </div>

        {/* 1. HEADLINE FULLY ABOVE HERO SHAPE WITH 24px (mb-6) CLEARANCE */}
        <div className="text-center max-w-5xl mx-auto mt-4 md:mt-5 mb-6 relative z-30">
          <motion.h1
            initial={prefersReduced ? false : { y: 34, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="font-display text-[clamp(3.2rem,6.8vw,6rem)] font-extrabold text-[#0A0A0A] leading-[0.88] tracking-[-0.04em]"
          >
            {heroContent?.headlinePrefix || 'Destined for'}{' '}
            <motion.span
              initial={prefersReduced ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={prefersReduced ? undefined : { scale: 1.04, y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 15, delay: 0.12 }}
              className="italic font-extrabold text-[#2B3BFF] inline-block relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[4px] after:w-full after:bg-[#2B3BFF] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              {heroContent?.headlineAccent || 'riches.'}
            </motion.span>
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14 }}
            className="mt-3 text-[11px] sm:text-xs font-mono uppercase tracking-[0.14em] text-[#3A3A3A]"
          >
            320 GSM Combed Cotton &bull; Boxy Dropped-Shoulder Cut &bull; Engineered in Lagos
          </motion.p>
        </div>
      </div>

      {/* Hero Stage Wrapper — Overflow Visible So Full 540px Circle Has 48px Clear Space Above & Below */}
      <div className="relative w-full overflow-visible">
        <div className="relative mx-auto max-w-[1440px] px-5 md:px-8 py-12 overflow-visible">
          {/* 2. BALANCED THREE-COLUMN STAGE (Equal 80px Gaps From Circle, Vertically Centered) */}
          <div className="relative grid grid-cols-1 lg:grid-cols-[205px_minmax(0,1fr)_276px] items-center gap-8 lg:gap-20 overflow-visible">
            {/* LEFT RAIL: RUNWAY INDEX (65% Inactive Ink, 16px, Active Bold 100% Ink + Blue Left Bar) */}
            <div
              role="tablist"
              aria-label="Collection 01 garments"
              className="hidden lg:flex flex-col gap-2 text-left relative z-30"
            >
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#3A3A3A] font-semibold mb-1 px-1">
                {heroContent?.runwayIndexTitle || 'Runway Index'}
              </span>
              {pieces.map((piece, idx) => {
                const isActive = idx === activeIndex
                return (
                  <button
                    key={piece.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onMouseEnter={() => !isTouch && setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => handleSelectPiece(idx)}
                    className={cn(
                      'group relative min-h-[44px] py-2 text-left text-[16px] transition-all duration-150 cursor-pointer flex items-center gap-3',
                      isActive
                        ? 'pl-4 text-[#0A0A0A] font-bold'
                        : 'pl-1 text-[#0A0A0A]/65 hover:text-[#0A0A0A] hover:translate-x-1.5'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'runwayActiveBar'}
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#2B3BFF]"
                      />
                    )}
                    <span className="font-mono text-xs uppercase tracking-[0.1em] shrink-0">
                      {String(piece.position).padStart(2, '0')}
                    </span>
                    <span className="font-display text-base leading-tight truncate flex-1">
                      {piece.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-2 h-2 rounded-none border border-[#0A0A0A]/40 transition-transform duration-150 shrink-0',
                        isActive ? 'scale-110' : 'opacity-0 group-hover:opacity-100'
                      )}
                      style={{ backgroundColor: piece.swatch }}
                    />
                  </button>
                )
              })}

              {/* Borderless Streetwear Atelier Standards Below Runway Index */}
              <div className="mt-5 pt-4 border-t border-[#0A0A0A]/12 space-y-2.5 px-1">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 bg-[#2B3BFF] inline-block animate-pulse"
                  />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A]">
                    Studio Standards
                  </span>
                </div>
                <dl className="space-y-1.5 text-[11px] font-mono">
                  <div className="flex items-center justify-between gap-2 text-[#3A3A3A]">
                    <dt>WEIGHT</dt>
                    <dd className="text-[#0A0A0A] font-semibold">320 GSM Cotton</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[#3A3A3A]">
                    <dt>SILHOUETTE</dt>
                    <dd className="text-[#0A0A0A] font-semibold">Boxy Drop-Shoulder</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[#3A3A3A]">
                    <dt>COLLAR RIB</dt>
                    <dd className="text-[#0A0A0A] font-semibold">1.25&Prime; High-Recovery</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[#3A3A3A]">
                    <dt>DROP SERIES</dt>
                    <dd className="text-[#0A0A0A] font-semibold">05 Archival Pieces</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* CENTER: HAND-SCROLLABLE RACK STAGE + 540px BLUE CIRCLE + ON-THE-SPOT 360° GARMENT ORBIT */}
            <div
              ref={stageContainerRef}
              style={{ perspective: 1400, minHeight: `${Math.max(stageHeight, 560)}px` }}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={endHandPointer}
              onPointerCancel={endHandPointer}
              onWheel={handleStageWheel}
              className={cn(
                'relative w-full min-w-0 flex flex-col items-center justify-center overflow-visible touch-pan-y',
                isHandDragging ? 'cursor-grabbing' : inspect360 ? 'cursor-grab' : 'cursor-grab'
              )}
            >
              {/* Live Stage Telemetry Pill (shows during Hand Drag or 360° Inspect) */}
              {(isHandDragging || inspect360) && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-2 bg-[#0A0A0A] text-[#F4F4F0] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] shadow-[3px_3px_0_#2B3BFF] rounded-none"
                >
                  {inspect360 ? (
                    <>
                      <Compass className="h-3 w-3 text-[#2B3BFF]" />
                      <span>360° INSPECT &bull; {String(normalizeAngle360(orbitYaw)).padStart(3, '0')}&deg;</span>
                    </>
                  ) : (
                    <>
                      <Hand className="h-3 w-3 text-[#2B3BFF]" />
                      <span>HAND SCROLL &bull; {activePiece.lookLabel}</span>
                    </>
                  )}
                </div>
              )}

              {/* Complete ~540px Blue Circle (#2B3BFF) Centered Behind Hero Tee (No Remount For Zero Jank) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  scale: prefersReduced ? 1 : unboxSequence % 2 === 0 ? [0.97, 1.03, 1] : [0.96, 1.035, 1],
                }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                style={
                  !isTouch && !prefersReduced
                    ? { x: circleParallaxX, y: circleParallaxY, willChange: 'transform' }
                    : { willChange: 'transform' }
                }
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] sm:w-[440px] sm:h-[440px] lg:w-[540px] lg:h-[540px] rounded-full bg-[#2B3BFF] z-0"
              />

              {/* Interactive Edge Stickers Raised Above Both Circle & Tees (z-30) */}
              <motion.button
                type="button"
                onClick={handleShuffle}
                whileHover={prefersReduced ? undefined : { rotate: 0, y: -3, scale: 1.05 }}
                whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                aria-label="Collection 01 — click to shuffle rail"
                className="hidden sm:inline-flex items-center gap-1.5 absolute top-[18%] right-[1%] lg:right-[4%] rotate-[6deg] bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F4F4F0] border-2 border-[#0A0A0A] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-none shadow-[3px_3px_0_#0A0A0A] cursor-pointer transition-colors z-30"
              >
                <Shuffle className="h-3 w-3" aria-hidden="true" />
                <span>{heroContent?.collectionBadge || 'COLLECTION 01'}</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => handleToggle360()}
                whileHover={prefersReduced ? undefined : { rotate: 0, y: -3, scale: 1.05 }}
                whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                aria-label="320 GSM SPEC — click to toggle on-the-spot 360 degree inspect"
                className={cn(
                  'hidden sm:inline-flex items-center gap-1.5 absolute bottom-[15%] left-[1%] lg:left-[4%] -rotate-[5deg] border-2 border-[#0A0A0A] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[0.1em] rounded-none shadow-[3px_3px_0_#0A0A0A] cursor-pointer transition-colors z-30',
                  inspect360
                    ? 'bg-[#0A0A0A] text-[#F4F4F0]'
                    : 'bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F4F4F0]'
                )}
              >
                <Compass className="h-3 w-3" aria-hidden="true" />
                <span>{heroContent?.specBadge || '320 GSM SPEC'}</span>
              </motion.button>

              {/* Ghost Numeral (~22vw, 5% Ink) Clipped Strictly Within Hero Center Area */}
              <motion.div
                aria-hidden="true"
                style={
                  !isTouch && !prefersReduced
                    ? { x: backdropParallaxX, y: backdropParallaxY }
                    : undefined
                }
                className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-[5]"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activePiece.position}
                    initial={prefersReduced ? { opacity: 0.05 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 0.05, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
                    transition={{ duration: prefersReduced ? 0.01 : 0.25 }}
                    className="font-display font-extrabold text-[22vw] leading-none text-[#0A0A0A] tracking-[-0.05em]"
                  >
                    {String(activePiece.position).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
              </motion.div>

              {/* ONE Single 4px Kinetic Ink Rail Line + Active Sliding Trolley + Desktop End-Caps */}
              <div className="relative w-[96%] max-w-[740px] mt-2 z-20 flex items-center">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous piece on rail"
                  className="hidden lg:inline-flex items-center justify-center w-8 h-8 -ml-1 bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[3px_3px_0_#0A0A0A] hover:bg-[#2B3BFF] hover:text-[#F4F4F0] hover:-translate-x-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer shrink-0 rounded-none"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="relative flex-1 h-[4px] bg-[#0A0A0A]">
                  {/* Center Active Hanger Carriage (tracks horizontal drag sway) */}
                  <motion.span
                    aria-hidden="true"
                    style={!prefersReduced ? { x: dragOffsetX } : undefined}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-2.5 bg-[#2B3BFF] border-2 border-[#0A0A0A] rounded-none pointer-events-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next piece on rail"
                  className="hidden lg:inline-flex items-center justify-center w-8 h-8 -mr-1 bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[3px_3px_0_#0A0A0A] hover:bg-[#2B3BFF] hover:text-[#F4F4F0] hover:translate-x-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer shrink-0 rounded-none"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* 5 Full-Opacity Tees Hung By Short Hooks Touching the 4px Rail */}
              <div
                style={{ transformStyle: 'preserve-3d', height: `${stageHeight}px` }}
                className="relative w-full flex items-start justify-center -mt-[2px] z-20"
              >
                {pieces.map((piece, idx) => {
                  const pos = getHangerTransform(idx, piece.id)
                  const isSelected = idx === activeIndex
                  const isFlipped = Boolean(flippedMap[piece.id])
                  const isBuoyantReady = rackPhase === 'settled' && !drawingState && !prefersReduced && !isFlipped

                  return (
                    <motion.div
                      key={piece.id}
                      role="button"
                      tabIndex={0}
                      aria-label={
                        isSelected
                          ? `${piece.lookLabel}: ${piece.name} in ${piece.colour}, ${formatNairaAria(piece.price)}. Drag left or right to switch, or click to inspect.`
                          : `Lift ${piece.lookLabel}: ${piece.name} in ${piece.colour} out of Box ${piece.position} onto foreground hanger`
                      }
                      drag={false}
                      onClick={() => {
                        if (didDragRef.current) return
                        if (isSelected && !isFlipped) {
                          if (!inspect360) handleToggle360(true)
                        } else if (!inspect360) {
                          handleSelectPiece(idx)
                        }
                      }}
                      onDoubleClick={() => isSelected && handleToggleFlip(piece.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          if (isSelected) handleToggle360()
                          else handleSelectPiece(idx)
                        }
                      }}
                      onMouseEnter={() => !isTouch && setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      animate={{
                        x: pos.x,
                        y: pos.y,
                        z: pos.z,
                        rotateX: isSelected && inspect360 ? orbitPitch : 0,
                        rotateZ: pos.rotateZ,
                        rotateY: pos.rotateY,
                        scale: pos.scale,
                        zIndex: pos.zIndex,
                        opacity: pos.opacity,
                      }}
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : isSelected && inspect360 && (isHandDragging || autoOrbit)
                          ? { duration: 0 }
                          : {
                              type: 'spring',
                              stiffness: rackPhase === 'gliding' ? 350 : 270,
                              damping: rackPhase === 'gliding' ? 19 : 21,
                              mass: 0.8,
                            }
                      }
                      style={{
                        transformStyle: 'preserve-3d',
                        transformOrigin: 'top center',
                        width: `${pieceWidth}px`,
                        willChange: 'transform',
                      }}
                      className={cn(
                        'group/tee absolute top-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A] rounded-none',
                        isSelected && !isFlipped ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                      )}
                    >
                      {/* FRONT: HANGER + DRAPED TEE + LIVE 2X PRINT LOUPE + 360° PINS */}
                      <div
                        style={{ backfaceVisibility: 'hidden' }}
                        className="relative flex flex-col items-center"
                      >
                        <motion.div
                          animate={
                            isSelected && isBuoyantReady && !inspect360 && !isHandDragging
                              ? {
                                  y: [0, -4, 0],
                                }
                              : { y: 0 }
                          }
                          transition={
                            isSelected && isBuoyantReady && !inspect360 && !isHandDragging
                              ? {
                                  duration: 4.5,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }
                              : undefined
                          }
                          style={
                            isSelected && !prefersReduced && !inspect360
                              ? { transformOrigin: 'top center', rotateZ: dragSwingZ, willChange: 'transform' }
                              : { transformOrigin: 'top center' }
                          }
                          className="w-full flex flex-col items-center"
                        >
                          <ConcealedAtelierHanger
                            active={isSelected}
                            hovered={!isTouch && hoveredIdx === idx}
                          />

                          {/* Fast Slide-In From Right (< 400ms) on Switch */}
                          <motion.div
                            key={isSelected ? `${piece.id}-slide-${unboxSequence}` : piece.id}
                            initial={
                              isSelected && !prefersReduced
                                ? { x: 40, opacity: 0.35 }
                                : false
                            }
                            animate={{ x: 0, opacity: 1 }}
                            transition={
                              prefersReduced
                                ? { duration: 0.01 }
                                : { duration: 0.32, ease: [0.16, 1, 0.3, 1] }
                            }
                            onMouseMove={(e) => {
                              if (!isSelected || !loupeActive || isTouch) return
                              const rect = e.currentTarget.getBoundingClientRect()
                              const px = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
                              const py = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
                              loupeXPct.set(px)
                              loupeYPct.set(py)
                              if (!loupeVisible) setLoupeVisible(true)
                            }}
                            onMouseLeave={() => {
                              if (isSelected && loupeVisible) setLoupeVisible(false)
                            }}
                            style={
                              isSelected && !isTouch && !prefersReduced && !isFlipped && !inspect360
                                ? {
                                    rotateX: tiltX,
                                    rotateY: tiltY,
                                    transformOrigin: 'top center',
                                    willChange: 'transform',
                                  }
                                : undefined
                            }
                            className={cn(
                              'relative z-10 w-full aspect-square -mt-[14px] flex items-center justify-center',
                              isSelected && loupeActive && 'cursor-crosshair'
                            )}
                          >
                            <img
                              src={piece.image}
                              alt={`${piece.name} in ${piece.colour}`}
                              width={520}
                              height={520}
                              loading="eager"
                              fetchPriority={idx === 0 ? 'high' : 'auto'}
                              decoding="async"
                              style={{
                                filter: isSelected
                                  ? 'drop-shadow(0 20px 18px rgba(10, 10, 10, 0.32))'
                                  : 'drop-shadow(0 12px 10px rgba(10, 10, 10, 0.18))',
                              }}
                              className="w-full h-full object-contain pointer-events-none"
                            />

                            {/* On-The-Spot 360° Interactive Callout Pins */}
                            {isSelected && inspect360 && !loupeActive && (
                              <>
                                <button
                                  type="button"
                                  data-no-hand-drag="true"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setActivePin((p) => (p === 'collar' ? null : 'collar'))
                                  }}
                                  aria-label="Inspect collar construction"
                                  className="absolute top-[16%] left-[52%] -translate-x-1/2 w-5 h-5 bg-[#2B3BFF] text-[#F4F4F0] border-2 border-[#0A0A0A] rounded-full flex items-center justify-center shadow-[2px_2px_0_#0A0A0A] cursor-pointer z-30 hover:scale-110 transition-transform"
                                >
                                  <span className="w-1.5 h-1.5 bg-[#F4F4F0] rounded-full" />
                                </button>
                                <button
                                  type="button"
                                  data-no-hand-drag="true"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setActivePin((p) => (p === 'print' ? null : 'print'))
                                  }}
                                  aria-label="Inspect chest artwork method"
                                  className="absolute top-[43%] left-[44%] -translate-x-1/2 w-5 h-5 bg-[#2B3BFF] text-[#F4F4F0] border-2 border-[#0A0A0A] rounded-full flex items-center justify-center shadow-[2px_2px_0_#0A0A0A] cursor-pointer z-30 hover:scale-110 transition-transform"
                                >
                                  <span className="w-1.5 h-1.5 bg-[#F4F4F0] rounded-full" />
                                </button>
                                <button
                                  type="button"
                                  data-no-hand-drag="true"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setActivePin((p) => (p === 'fabric' ? null : 'fabric'))
                                  }}
                                  aria-label="Inspect fabric weave"
                                  className="absolute bottom-[22%] right-[24%] w-5 h-5 bg-[#2B3BFF] text-[#F4F4F0] border-2 border-[#0A0A0A] rounded-full flex items-center justify-center shadow-[2px_2px_0_#0A0A0A] cursor-pointer z-30 hover:scale-110 transition-transform"
                                >
                                  <span className="w-1.5 h-1.5 bg-[#F4F4F0] rounded-full" />
                                </button>

                                {activePin && (
                                  <div
                                    data-no-hand-drag="true"
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[88%] max-w-[260px] bg-[#0A0A0A] text-[#F4F4F0] border-2 border-[#2B3BFF] px-3 py-2 text-left shadow-[4px_4px_0_#2B3BFF] z-40 rounded-none"
                                  >
                                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#2B3BFF] font-bold block">
                                      {activePin === 'collar'
                                        ? '1.25-INCH DENSE RIB COLLAR'
                                        : activePin === 'fabric'
                                        ? piece.fabricWeight
                                        : 'SCREENPRINT ARTWORK'}
                                    </span>
                                    <p className="font-sans text-xs text-[#F4F4F0] mt-0.5 leading-snug">
                                      {activePin === 'collar'
                                        ? piece.fitCut
                                        : activePin === 'fabric'
                                        ? piece.careNote
                                        : piece.printMethod}
                                    </p>
                                  </div>
                                )}
                              </>
                            )}

                            {/* Interactive 2.3X Optical Print Loupe (GPU MotionValue — zero React re-renders on move) */}
                            {isSelected && loupeActive && (loupeVisible || isTouch) && (
                              <motion.div
                                aria-hidden="true"
                                style={{
                                  left: loupeLeft,
                                  top: loupeTop,
                                  willChange: 'left, top',
                                }}
                                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[132px] h-[132px] sm:w-[152px] sm:h-[152px] bg-[#F4F4F0] border-2 border-[#0A0A0A] shadow-[6px_6px_0_#0A0A0A] overflow-hidden z-40 rounded-none"
                              >
                                <motion.div
                                  style={{
                                    backgroundImage: `url(${piece.image})`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: '230% 230%',
                                    backgroundPosition: loupeBgPos,
                                  }}
                                  className="w-full h-full"
                                />
                                {/* Precision Blue Crosshair */}
                                <span className="absolute left-1/2 top-0 bottom-0 w-px bg-[#2B3BFF]/60" />
                                <span className="absolute top-1/2 left-0 right-0 h-px bg-[#2B3BFF]/60" />
                                <span className="absolute bottom-1 left-1 px-1 bg-[#0A0A0A] text-[#F4F4F0] font-mono text-[9px] uppercase tracking-[0.08em]">
                                  2.3X PRINT
                                </span>
                              </motion.div>
                            )}
                          </motion.div>
                        </motion.div>
                      </div>

                      {/* REVERSE: 360° GARMENT BACK SPEC TAG & QUICK BUY PLATE (Backend Specs) */}
                      {rackPhase === 'settled' &&
                      !(drawingState?.pieceIdx === idx && drawingState.phase === 'lift') ? (
                        <div
                          data-tone="bone"
                          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                          className="absolute top-8 left-0 right-0 mx-auto w-[92%] max-w-[290px] rounded-none border-2 border-[#0A0A0A] p-4 sm:p-5 flex flex-col justify-between bg-[#F4F4F0] text-[#0A0A0A] shadow-[8px_8px_0_#0A0A0A] overflow-hidden min-h-[310px]"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-[#0A0A0A]/15">
                            <span className="font-mono text-xs uppercase tracking-[0.1em] font-bold text-[#2B3BFF]">
                              {inspect360 ? '360° SPEC // BACK' : `SPEC // ${String(piece.position).padStart(2, '0')}`}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                if (inspect360) setOrbitYaw(0)
                                else handleToggleFlip(piece.id)
                              }}
                              aria-label="Rotate back to front of garment"
                              className="text-xs font-mono font-bold text-[#0A0A0A] underline underline-offset-4 cursor-pointer min-h-[32px] px-1"
                            >
                              FRONT 0&deg;
                            </button>
                          </div>

                          <div className="space-y-2.5 my-auto text-left py-2">
                            <div className="flex items-baseline justify-between gap-2">
                              <div>
                                <h3 className="font-display text-base font-bold leading-tight text-[#0A0A0A]">
                                  {piece.name}
                                </h3>
                                <p className="text-xs font-mono text-[#3A3A3A] mt-0.5">
                                  {piece.colour}
                                </p>
                              </div>
                              <span className="font-sans text-lg font-extrabold text-[#0A0A0A] shrink-0">
                                {formatNaira(piece.price)}
                              </span>
                            </div>

                            <div className="bg-[#ECECE6] p-2.5 space-y-1 text-[11px] font-mono text-[#0A0A0A]">
                              <p><span className="text-[#3A3A3A]">FABRIC:</span> {piece.fabricWeight}</p>
                              <p><span className="text-[#3A3A3A]">CUT:</span> {piece.fitCut}</p>
                              <p><span className="text-[#3A3A3A]">PRINT:</span> {piece.printMethod}</p>
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#3A3A3A]">
                                  {selectedSize ? `SIZE: ${selectedSize}` : 'SELECT SIZE'}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setIsSizeGuideOpen(true)
                                  }}
                                  className="text-[11px] font-mono font-semibold text-[#0A0A0A] underline underline-offset-4 cursor-pointer"
                                >
                                  Size guide
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {piece.sizes.map((sz) => {
                                  const isPicked = isSelected && selectedSize === sz.size
                                  return (
                                    <button
                                      key={sz.size}
                                      type="button"
                                      disabled={sz.stock <= 0}
                                      aria-pressed={isPicked}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setSelectedSize(sz.size)
                                      }}
                                      className={cn(
                                        'min-w-[36px] h-[36px] flex items-center justify-center font-mono text-xs font-bold transition-all cursor-pointer',
                                        sz.stock <= 0
                                          ? 'opacity-30 line-through cursor-not-allowed text-[#3A3A3A]'
                                          : isPicked
                                          ? 'rounded-full bg-[#0A0A0A] text-[#F4F4F0]'
                                          : 'text-[#0A0A0A] hover:opacity-65'
                                      )}
                                    >
                                      {sz.size}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2">
                            {selectedSize && isSelected ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleQuickAdd(piece, e)
                                }}
                                className="w-full min-h-[42px] bg-[#2B3BFF] text-[#F4F4F0] font-sans text-xs font-bold uppercase tracking-[0.08em] rounded-none shadow-[4px_4px_0_#0A0A0A] active:translate-x-1 active:translate-y-1 active:shadow-none inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                              >
                                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Add Size {selectedSize}</span>
                              </button>
                            ) : (
                              <Link
                                to="/product/$id"
                                params={{ id: piece.slug }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full min-h-[42px] inline-flex items-center justify-center bg-[#0A0A0A] text-[#F4F4F0] font-sans text-xs font-bold uppercase tracking-[0.08em] rounded-none hover:opacity-90 transition-opacity"
                              >
                                Full Product Page &rarr;
                              </Link>
                            )}
                          </div>
                        </div>
                      ) : (
                        <WovenGarmentCrest />
                      )}
                    </motion.div>
                  )
                })}
              </div>

              {/* Dynamic Ground Shadow Anchor Under Middle Garment (GPU Only — No Blur Filter Repaint) */}
              <motion.div
                aria-hidden="true"
                style={!prefersReduced ? { scaleX: shadowScaleX, x: dragOffsetX, willChange: 'transform' } : undefined}
                className="pointer-events-none -mt-3 h-2 w-40 sm:w-52 bg-[#0A0A0A]/12 rounded-full z-10"
              />

              {/* Mobile Prev / Next */}
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                onClick={handlePrev}
                aria-label="Previous piece"
                className="lg:hidden absolute left-0 top-1/2 -translate-y-1/2 z-40 h-11 w-11 flex items-center justify-center bg-[#F4F4F0] rounded-none text-[#0A0A0A] cursor-pointer shadow-[0_6px_16px_rgba(10,10,10,0.18)]"
              >
                <ChevronLeft className="h-5 w-5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                onClick={handleNext}
                aria-label="Next piece"
                className="lg:hidden absolute right-0 top-1/2 -translate-y-1/2 z-40 h-11 w-11 flex items-center justify-center bg-[#F4F4F0] rounded-none text-[#0A0A0A] cursor-pointer shadow-[0_6px_16px_rgba(10,10,10,0.18)]"
              >
                <ChevronRight className="h-5 w-5" />
              </motion.button>
            </div>

            {/* RIGHT RAIL: LOOK DOSSIER (Transparent — directly on page; Everything Right-Aligned; Single-Row Sizes 12px Gaps) */}
            <div className="flex flex-col items-end text-right relative z-30 space-y-4">
              <div className="w-full flex items-baseline justify-end gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#3A3A3A] font-semibold">
                  Look {String(activePiece.position).padStart(2, '0')} of {String(pieces.length).padStart(2, '0')}
                </span>
              </div>

              {/* Dossier Details Fade Up Smoothly (< 400ms) on Piece Change */}
              <div className="w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePiece.id}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-1.5 text-right"
                  >
                    <p className="font-sans text-[40px] font-extrabold text-[#0A0A0A] leading-none tracking-tight">
                      {formatNaira(activePiece.price)}
                    </p>
                    <p className="font-display text-lg font-medium text-[#0A0A0A]/85 leading-snug pt-0.5">
                      {activePiece.name}
                    </p>
                    <p className="text-xs font-mono text-[#3A3A3A] uppercase tracking-[0.08em]">
                      {activePiece.colour}
                    </p>

                    {/* Streetwear Spec Tags + Artwork Detail */}
                    <div className="flex flex-wrap justify-end gap-1.5 pt-1.5">
                      <span className="border border-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#0A0A0A]">
                        320 GSM
                      </span>
                      <span className="bg-[#ECECE6] border border-[#0A0A0A]/25 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#0A0A0A]">
                        Boxy Cut
                      </span>
                    </div>
                    <p className="text-xs font-sans text-[#3A3A3A] leading-relaxed pt-1 max-w-[260px] ml-auto">
                      {activePiece.print}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* 16px Sizes on One Row with 44px Tap Targets & Sliding Filled Ink Circle */}
              <div className="space-y-3 w-full flex flex-col items-end">
                <div
                  className="flex flex-nowrap justify-end gap-2 sm:gap-3"
                  role="group"
                  aria-label="Quick select size"
                >
                  {activePiece.sizes.map((sz) => {
                    const isPicked = selectedSize === sz.size
                    const out = sz.stock <= 0
                    return (
                      <motion.button
                        key={sz.size}
                        type="button"
                        disabled={out}
                        whileTap={out || prefersReduced ? undefined : { scale: 0.92 }}
                        aria-pressed={isPicked}
                        aria-label={out ? `Size ${sz.size} out of stock` : `Select size ${sz.size} (${sz.stock} in stock)`}
                        onClick={() => setSelectedSize((prev) => (prev === sz.size ? null : sz.size))}
                        className={cn(
                          'relative min-w-[44px] h-[44px] flex items-center justify-center font-mono text-[16px] font-bold transition-colors cursor-pointer shrink-0',
                          out
                            ? 'opacity-30 line-through cursor-not-allowed text-[#3A3A3A]'
                            : isPicked
                            ? 'text-[#F4F4F0]'
                            : 'text-[#0A0A0A] hover:opacity-65'
                        )}
                      >
                        {isPicked && (
                          <motion.span
                            layoutId={prefersReduced ? undefined : 'dossierSizePill'}
                            aria-hidden="true"
                            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-[#0A0A0A] -z-10"
                          />
                        )}
                        <span className="relative z-10">{sz.size}</span>
                      </motion.button>
                    )
                  })}
                </div>

                {/* Live Real Stock Status + Garment Dimensions For Selected Size */}
                {selectedSize && (() => {
                  const pickedVariant = activePiece.sizes.find((s) => s.size === selectedSize)
                  const dim = sizeMeasurements.find((m) => m.size === selectedSize)
                  if (!pickedVariant) return null
                  return (
                    <motion.div
                      key={`${activePiece.id}-${selectedSize}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-right space-y-0.5"
                    >
                      <p className="text-xs font-mono uppercase tracking-[0.08em] text-[#3A3A3A]">
                        {pickedVariant.stock <= 4
                          ? `Low stock • ${pickedVariant.stock} left in ${selectedSize}`
                          : `In stock • ${pickedVariant.stock} available in ${selectedSize}`}
                      </p>
                      {dim && (
                        <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#0A0A0A]">
                          Chest {dim.chestCm}cm &times; Length {dim.lengthCm}cm &bull; Shoulder {dim.shoulderCm}cm
                        </p>
                      )}
                    </motion.div>
                  )
                })()}

                {selectedSize && (
                  <motion.button
                    type="button"
                    initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={(e) => handleQuickAdd(activePiece, e)}
                    className={cn(
                      'w-full min-h-[46px] px-4 font-sans text-xs font-bold uppercase tracking-[0.08em] rounded-none shadow-[6px_6px_0_#0A0A0A] active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_#0A0A0A] inline-flex items-center justify-center gap-2 transition-all cursor-pointer',
                      justAdded
                        ? 'bg-[#0A0A0A] text-[#F4F4F0]'
                        : 'bg-[#2B3BFF] text-[#F4F4F0]'
                    )}
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Locked in Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>Add Size {selectedSize}</span>
                      </>
                    )}
                  </motion.button>
                )}

                <div className="flex flex-wrap items-center justify-end gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggle360()}
                    className={cn(
                      'min-h-[44px] lg:min-h-[32px] whitespace-nowrap inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.1em] cursor-pointer transition-colors relative after:content-[\'\'] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:w-full after:bg-[#2B3BFF] after:origin-left after:transition-transform after:duration-200',
                      inspect360
                        ? 'text-[#2B3BFF] after:scale-x-100'
                        : 'text-[#0A0A0A] hover:text-[#2B3BFF] after:scale-x-0 hover:after:scale-x-100'
                    )}
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{inspect360 ? 'Exit 360°' : 'Inspect 360°'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="min-h-[44px] lg:min-h-[32px] whitespace-nowrap inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[#3A3A3A] hover:text-[#0A0A0A] relative after:content-[''] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Size guide</span>
                  </button>
                  <Link
                    to="/product/$id"
                    params={{ id: activePiece.slug }}
                    className="min-h-[44px] lg:min-h-[32px] whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[#0A0A0A] relative after:content-[''] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
                  >
                    <span>Full page</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        {/* ON-THE-SPOT 360° ORBIT HUD (Appears Seamlessly When 360° Inspect Is Active) */}
        <AnimatePresence>
          {inspect360 && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 mb-4 max-w-2xl mx-auto bg-[#F4F4F0] border-2 border-[#0A0A0A] shadow-[6px_6px_0_#0A0A0A] p-3.5 sm:p-4 rounded-none"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#0A0A0A]/15">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[#2B3BFF]" aria-hidden="true" />
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0A0A0A]">
                    360&deg; Showroom Orbit &middot; {activePiece.name}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold bg-[#0A0A0A] text-[#F4F4F0] px-2 py-0.5 tabular-nums">
                  {String(normalizeAngle360(orbitYaw)).padStart(3, '0')}&deg;
                </span>
              </div>

              <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="flex-1 flex items-center gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#3A3A3A] shrink-0">
                    ANGLE
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={normalizeAngle360(orbitYaw)}
                    aria-label="Scrub garment 360 degree rotation angle"
                    onChange={(e) => {
                      setAutoOrbit(false)
                      setOrbitYaw(Number(e.target.value))
                    }}
                    className="w-full accent-[#2B3BFF] cursor-pointer h-2 bg-[#ECECE6] rounded-none"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '0°', angle: 0 },
                    { label: '90°', angle: 90 },
                    { label: '180° SPEC', angle: 180 },
                    { label: '270°', angle: 270 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setAutoOrbit(false)
                        setOrbitYaw(preset.angle)
                      }}
                      className={cn(
                        'min-h-[34px] px-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] border border-[#0A0A0A] rounded-none cursor-pointer transition-colors',
                        Math.abs(normalizeAngle360(orbitYaw) - preset.angle) < 15
                          ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                          : 'bg-[#ECECE6] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F4F4F0]'
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setAutoOrbit((a) => !a)}
                    aria-pressed={autoOrbit}
                    className={cn(
                      'min-h-[34px] px-2.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] border border-[#0A0A0A] rounded-none cursor-pointer transition-colors',
                      autoOrbit
                        ? 'bg-[#0A0A0A] text-[#F4F4F0]'
                        : 'bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#ECECE6]'
                    )}
                  >
                    {autoOrbit ? (
                      <Pause className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Play className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{autoOrbit ? 'Pause' : 'Auto 360°'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* INTERACTIVE GARMENT CENTERPIECE DOCK (Prev / 360° Inspect / 2.3X Loupe / Flip Spec / Full View / Next) */}
        <div className="mt-2 flex flex-col items-center gap-3">
          <div
            role="toolbar"
            aria-label="Centerpiece garment controls"
            className="inline-flex flex-wrap items-center justify-center bg-[#F4F4F0] border-2 border-[#0A0A0A] shadow-[4px_4px_0_#0A0A0A] rounded-none"
          >
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous piece"
              className="min-h-[44px] px-3 inline-flex items-center justify-center text-[#0A0A0A] hover:bg-[#ECECE6] border-r-2 border-[#0A0A0A] cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleToggle360()}
              aria-pressed={inspect360}
              className={cn(
                'min-h-[44px] px-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] border-r-2 border-[#0A0A0A] cursor-pointer transition-colors whitespace-nowrap',
                inspect360
                  ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                  : 'bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#ECECE6]'
              )}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{inspect360 ? 'Exit 360°' : 'Inspect 360°'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setInspect360(false)
                setAutoOrbit(false)
                setOrbitYaw(0)
                setFlippedMap((prev) => ({ ...prev, [activePiece.id]: false }))
                setLoupeActive((prev) => !prev)
              }}
              aria-pressed={loupeActive}
              className={cn(
                'min-h-[44px] px-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] border-r-2 border-[#0A0A0A] cursor-pointer transition-colors whitespace-nowrap',
                loupeActive
                  ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                  : 'bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#ECECE6]'
              )}
            >
              {loupeActive ? (
                <ZoomOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{loupeActive ? 'Close Loupe' : '2.3X Loupe'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setInspect360(false)
                setAutoOrbit(false)
                setLoupeActive(false)
                handleToggleFlip(activePiece.id)
              }}
              aria-pressed={Boolean(flippedMap[activePiece.id])}
              className={cn(
                'min-h-[44px] px-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] border-r-2 border-[#0A0A0A] cursor-pointer transition-colors whitespace-nowrap',
                flippedMap[activePiece.id]
                  ? 'bg-[#0A0A0A] text-[#F4F4F0]'
                  : 'bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#ECECE6]'
              )}
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{flippedMap[activePiece.id] ? 'Front Tee' : 'Flip Spec'}</span>
            </button>

            <Link
              to="/product/$id"
              params={{ id: activePiece.slug }}
              className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#2B3BFF] hover:text-[#F4F4F0] border-r-2 border-[#0A0A0A] transition-colors whitespace-nowrap"
            >
              <span>Full View</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next piece"
              className="min-h-[44px] px-3 inline-flex items-center justify-center text-[#0A0A0A] hover:bg-[#ECECE6] cursor-pointer transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="hidden md:flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono uppercase tracking-[0.1em] text-[#3A3A3A]">
            <span>Hand-drag / swipe stage or [ &larr; / &rarr; ]</span>
            <span>&middot;</span>
            <span>[ R ] 360° Inspect</span>
            <span>&middot;</span>
            <span>[ Z ] 2.3X Loupe</span>
            <span>&middot;</span>
            <span>[ S ] Shuffle</span>
            <span>&middot;</span>
            <span>[ D ] Draw</span>
          </p>
        </div>

        {/* CAROUSEL NAMED RAIL SCRUBBER BELOW CENTERPIECE (No Outlines) */}
        <div
          className="mt-4 flex items-center justify-center gap-2"
          role="group"
          aria-label="Rail piece selector dots"
        >
          {pieces.map((p, idx) => {
            const isDotActive = idx === activeIndex
            return (
              <button
                key={p.id}
                type="button"
                onMouseEnter={() => !isTouch && setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => handleSelectPiece(idx)}
                aria-label={`Select Look ${String(p.position).padStart(2, '0')}: ${p.name}`}
                aria-current={isDotActive ? 'true' : undefined}
                className="group/dot relative min-h-[44px] sm:min-h-[32px] px-1.5 flex items-center justify-center cursor-pointer"
              >
                <span
                  className={cn(
                    'block h-2 rounded-none transition-all duration-150',
                    isDotActive
                      ? 'w-9 bg-[#2B3BFF]'
                      : 'w-3 bg-[#0A0A0A]/25 group-hover/dot:w-5 group-hover/dot:bg-[#0A0A0A]'
                  )}
                />
              </button>
            )
          })}
        </div>

        {/* 3. FIVE BORDERLESS TINTED BOX CARDS (#ECECE6 + Overflowing Tee; Lift 8px & Label Turns Blue on Hover) */}
        <div className="mt-8 md:mt-10 mb-16 max-w-5xl mx-auto">
          <div
            aria-label="Collection 01 Five Collector Boxes"
            className="flex md:grid md:grid-cols-5 gap-4 overflow-x-auto pt-10 pb-4 px-1 snap-x snap-mandatory no-scrollbar"
          >
            {pieces.map((piece, idx) => {
              const isActive = idx === activeIndex
              const isRouletteHit = rouletteIdx === idx
              const isHoveredBox = hoveredIdx === idx

              return (
                <motion.button
                  key={piece.id}
                  type="button"
                  onMouseEnter={() => !isTouch && setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => handleSelectPiece(idx)}
                  whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                  aria-label={`Box ${String(piece.position).padStart(2, '0')}: ${piece.name} (${piece.colour}) - ${formatNairaAria(piece.price)}${isActive ? ' — currently on hanger' : ''}`}
                  aria-pressed={isActive}
                  className={cn(
                    'group relative min-w-[176px] md:min-w-0 shrink-0 snap-start flex flex-col justify-between text-left rounded-none border-0 transition-all duration-200 cursor-pointer overflow-visible pt-2 pb-4 px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3BFF]',
                    isActive || isRouletteHit
                      ? 'bg-[#2B3BFF] text-[#F4F4F0] -translate-y-3 shadow-[0_18px_36px_rgba(10,10,10,0.22)] z-10'
                      : 'bg-[#ECECE6] text-[#0A0A0A] hover:-translate-y-2 hover:shadow-[0_12px_24px_rgba(10,10,10,0.1)]'
                  )}
                >
                  {/* Large Tee Image Overflowing Past Top Edge */}
                  <div className="-mt-10 mb-2 h-24 sm:h-28 w-full flex items-center justify-center pointer-events-none">
                    <motion.img
                      src={piece.image}
                      alt=""
                      loading="lazy"
                      animate={{
                        y: isHoveredBox ? -6 : 0,
                        rotateZ: isHoveredBox ? 3 : 0,
                        scale: isHoveredBox ? 1.06 : 1,
                      }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      style={{
                        filter: 'drop-shadow(0 10px 14px rgba(10, 10, 10, 0.2))',
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Mono Index Label (turns blue on hover) + Swatch */}
                  <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.1em]">
                    <span
                      className={cn(
                        'font-bold transition-colors',
                        isActive || isRouletteHit
                          ? 'text-[#F4F4F0]'
                          : 'text-[#3A3A3A] group-hover:text-[#2B3BFF]'
                      )}
                    >
                      BOX {String(piece.position).padStart(2, '0')}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-2.5 w-2.5 rounded-none shrink-0',
                        isActive || isRouletteHit ? 'ring-1 ring-[#F4F4F0]' : ''
                      )}
                      style={{ backgroundColor: piece.swatch }}
                    />
                  </div>

                  {/* Name & Price on Same Row in Readable Size */}
                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <span
                      className={cn(
                        'font-display text-sm font-semibold truncate leading-tight transition-colors',
                        isActive || isRouletteHit
                          ? 'text-[#F4F4F0]'
                          : 'text-[#0A0A0A] group-hover:text-[#2B3BFF]'
                      )}
                    >
                      {piece.shortTitle}
                    </span>
                    <span
                      className={cn(
                        'font-sans text-sm font-extrabold shrink-0 leading-tight',
                        isActive || isRouletteHit ? 'text-[#F4F4F0]' : 'text-[#0A0A0A]'
                      )}
                    >
                      {formatNaira(piece.price)}
                    </span>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* 4. ACTION LINKS & CONVERSION CTAs (Exact 64px Space Below Action Links & Box Cards) */}
        <div className="mt-8 pb-16 flex flex-col items-center">
          <AnimatePresence>
            {drawnPiece && (
              <motion.div
                role="status"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2 bg-[#ECECE6] rounded-none text-xs font-mono text-[#0A0A0A] shadow-[0_8px_20px_rgba(10,10,10,0.08)]"
              >
                <span className="uppercase text-[#3A3A3A] font-bold">UNBOXED:</span>
                <span className="font-bold">
                  {drawnPiece.name} ({drawnPiece.colour}) &mdash; {formatNaira(drawnPiece.price)}
                </span>
                <Link
                  to="/product/$id"
                  params={{ id: drawnPiece.slug }}
                  className="font-bold text-[#0A0A0A] underline underline-offset-4 inline-flex items-center gap-1"
                >
                  <span>VIEW PIECE</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secondary Text Controls with Icon + Left-to-Right Growing Underline on Hover */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={handleShuffle}
              aria-label="Shuffle rail pieces"
              className="min-h-[44px] px-1 inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[#0A0A0A] cursor-pointer relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              <motion.span
                animate={prefersReduced ? undefined : { rotate: shuffleSpins * 180 }}
                transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                className="inline-flex"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#0A0A0A]" aria-hidden="true" />
              </motion.span>
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              onClick={handleDrawPiece}
              className="min-h-[44px] px-1 inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[#0A0A0A] cursor-pointer relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              <Layers className="h-3.5 w-3.5 text-[#0A0A0A]" aria-hidden="true" />
              <span>Draw a Piece</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleFlip(activePiece.id)}
              aria-pressed={Boolean(flippedMap[activePiece.id])}
              className="min-h-[44px] px-1 inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[#0A0A0A] cursor-pointer relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              <motion.span
                animate={prefersReduced ? undefined : { rotate: flippedMap[activePiece.id] ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className="inline-flex"
              >
                <RotateCw className="h-3.5 w-3.5 text-[#0A0A0A]" aria-hidden="true" />
              </motion.span>
              <span>{flippedMap[activePiece.id] ? 'View Garment' : 'Garment Spec Tag'}</span>
            </button>
          </div>

          {/* Primary CTA (Hard Offset 6px Black Shadow) + Secondary Text Link (`Brand story`) with 64px top clearance */}
          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              withArrow
              onClick={() => navigate({ to: '/shop' })}
            >
              Shop the collection
            </Button>

            <Link
              to="/story"
              className="min-h-[44px] inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.12em] text-[#0A0A0A] relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[#0A0A0A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              <span>Brand story</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div aria-live="polite" className="sr-only">
          {statusAnnouncement}
        </div>
      </div>

      <SizeGuide open={isSizeGuideOpen} onOpenChange={setIsSizeGuideOpen} />
    </section>
  )
}
