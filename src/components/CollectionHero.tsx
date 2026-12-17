import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  motion,
  MotionConfig,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from 'motion/react'
import {
  ArrowRight,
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
  Package,
  ArrowUp,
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
  fallbackImage: string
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
    fallbackImage: '/images/destined-cards-green.webp',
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
    fallbackImage: '/images/rage-wave-white.webp',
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
    fallbackImage: '/images/rage-wave-black.webp',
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
    fallbackImage: '/images/rage-scribble-white.webp',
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
    fallbackImage: '/images/rage-scribble-black.webp',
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
  const fb = FALLBACK_PIECES[idx % FALLBACK_PIECES.length] || FALLBACK_PIECES[0]
  const fallbackImage = fb.image
  const candidateImages = [
    ...(Array.isArray(p.images) ? p.images : []),
    ...(p.thumbnailUrl ? [p.thumbnailUrl] : []),
    ...(Array.isArray(p.cloudinaryImages) ? p.cloudinaryImages.map((img) => img.url) : []),
  ].filter((src): src is string => Boolean(src && String(src).trim()))

  const resolvedImages = Array.from(
    new Set((candidateImages.length > 0 ? candidateImages : [fallbackImage]).map((src) => resolveMediaUrl(src)))
  )
  const position = Number(p.position) > 0 ? Number(p.position) : idx + 1

  return {
    id: p.id || fb.id,
    slug: p.slug || fb.slug,
    position,
    lookLabel: p.lookLabel || `Look ${String(position).padStart(2, '0')}`,
    shortTitle: p.shortTitle || (p.name ? p.name.replace(/\s+Tee$/i, '') : fb.shortTitle),
    name: p.name || fb.name,
    colour: p.colour || fb.colour,
    swatch: p.swatch || fb.swatch,
    image: resolvedImages[0] || fallbackImage,
    fallbackImage,
    images: resolvedImages,
    price: Number(p.price) > 0 ? Number(p.price) : fb.price,
    print: p.print || fb.print,
    fabricWeight: p.fabricWeight || fb.fabricWeight,
    fitCut: p.fitCut || fb.fitCut,
    printMethod: p.printMethod || fb.printMethod,
    careNote: p.careNote || fb.careNote,
    sizes: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : fb.sizes,
  }
}

export function buildRunwayPieces(liveProducts?: Product[] | null): RunwayPiece[] {
  if (!Array.isArray(liveProducts) || liveProducts.length === 0) {
    return FALLBACK_PIECES
  }

  const publishedSorted = liveProducts
    .filter((p) => p && p.published !== false)
    .slice()
    .sort((a, b) => (Number(a.position) || 999) - (Number(b.position) || 999))
    .slice(0, 5)

  if (publishedSorted.length === 0) {
    return FALLBACK_PIECES
  }

  const mapped = publishedSorted.map((p, idx) => mapProductToPiece(p, idx))
  if (mapped.length < 5) {
    const usedIds = new Set(mapped.map((m) => m.id))
    const usedSlugs = new Set(mapped.map((m) => m.slug))
    const usedPositions = new Set(mapped.map((m) => m.position))

    for (const fb of FALLBACK_PIECES) {
      if (mapped.length >= 5) break
      if (!usedIds.has(fb.id) && !usedSlugs.has(fb.slug) && !usedPositions.has(fb.position)) {
        mapped.push(fb)
        usedIds.add(fb.id)
        usedSlugs.add(fb.slug)
        usedPositions.add(fb.position)
      }
    }

    for (const fb of FALLBACK_PIECES) {
      if (mapped.length >= 5) break
      if (!usedIds.has(fb.id) && !usedSlugs.has(fb.slug)) {
        mapped.push(fb)
        usedIds.add(fb.id)
        usedSlugs.add(fb.slug)
      }
    }

    mapped.sort((a, b) => a.position - b.position)
  }

  return mapped
}

/**
 * Short Hardware Hanger Hook SVG
 * Animates path stroke drawing down from the steel rail into the tee neckline during unveil transitions.
 */
const ConcealedAtelierHanger: React.FC<{
  active?: boolean
  hovered?: boolean
  unveilKey?: number
  delay?: number
  packed?: boolean
  prefersReduced?: boolean | null
}> = ({
  active = false,
  hovered = false,
  unveilKey = 1,
  delay = 0,
  packed = false,
  prefersReduced = false,
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className="w-9 h-9 mx-auto block overflow-visible pointer-events-none select-none relative z-0 transition-transform duration-200"
  >
    {/* Rail Collar Clasp */}
    <motion.circle
      cx="18"
      cy="3"
      r={active ? 4 : 3}
      initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
      animate={
        packed
          ? { scale: 0.5, opacity: 0 }
          : { scale: 1, opacity: 1 }
      }
      transition={{ duration: prefersReduced ? 0.01 : 0.45, delay: prefersReduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      fill={active || hovered ? '#2B3BFF' : 'var(--card-surface)'}
      stroke={active || hovered ? '#2B3BFF' : 'var(--text-primary)'}
      strokeWidth="2"
    />
    <motion.path
      key={unveilKey}
      initial={prefersReduced ? false : { pathLength: 0.15, opacity: 0.3 }}
      animate={packed ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
      transition={{ duration: prefersReduced ? 0.01 : 0.55, delay: prefersReduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      d="M18 4C22.5 4 24.5 8 21 12C18.8 14.5 18 16.5 18 19.5V35"
      stroke={hovered && !active ? '#2B3BFF' : active ? 'var(--text-primary)' : 'var(--text-muted)'}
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
  const [calmMotion, setCalmMotion] = useState(false)
  const prefersReduced = calmMotion
  const addItem = useBagStore((s) => s.addItem)

  const { data: liveProducts, isError: productsQueryError } = useQuery({
    queryKey: ['products', { published: true, limit: 20 }],
    queryFn: () => api.getProducts({ published: true, limit: 20 }),
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: true,
  })

  const { data: liveContent } = useQuery({
    queryKey: ['content'],
    queryFn: () => api.getContent<ContentConfig>(),
  })

  const heroContent = liveContent?.hero ?? initialContentConfig.hero
  const sizeMeasurements =
    liveContent?.help?.sizeGuide?.measurements ?? initialContentConfig.help.sizeGuide.measurements

  const [pieces, setPieces] = useState<RunwayPiece[]>(FALLBACK_PIECES)
  const [failedImagePieces, setFailedImagePieces] = useState<Record<string, boolean>>({})
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState<Variant['size'] | null>(null)
  const [hoveredSize, setHoveredSize] = useState<Variant['size'] | null>(null)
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
  const [autoShowcase, setAutoShowcase] = useState(true)
  const [isStageInteracting, setIsStageInteracting] = useState(false)
  const [unveilKey, setUnveilKey] = useState(1)
  const [rackPacked, setRackPacked] = useState(false)
  const [hungCount, setHungCount] = useState<number>(() => (prefersReduced ? 5 : 0))
  const [rackTransitionNote, setRackTransitionNote] = useState<'loading' | 'stowing' | null>(null)
  const [stageRevealed, setStageRevealed] = useState<boolean>(() => Boolean(prefersReduced))
  const [fitMapOpen, setFitMapOpen] = useState(false)

  const heroSectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  })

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
  const scrollNumeralY = useTransform(scrollYProgress, [0, 1], [0, 48])
  const backdropParallaxY = useTransform(
    [tiltX, scrollNumeralY],
    ([hoverY, scrollY]) => Number(hoverY) * 1.4 + Number(scrollY)
  )
  const circleParallaxX = useTransform(tiltY, [-10, 10], [-12, 12])
  const scrollCircleY = useTransform(scrollYProgress, [0, 1], [0, -32])
  const circleParallaxY = useTransform(
    [tiltX, scrollCircleY],
    ([hoverY, scrollY]) => Number(hoverY) * 1.1 + Number(scrollY)
  )
  const scrollCircleScale = useTransform(scrollYProgress, [0, 1], [1, 1.14])
  const scrollOuterRingScale = useTransform(scrollYProgress, [0, 1], [1, 1.24])
  const scrollHeadlineLeft = useTransform(scrollYProgress, [0, 0.45], [0, -28])
  const scrollHeadlineRight = useTransform(scrollYProgress, [0, 0.45], [0, 28])
  const scrollHeadlineOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0.22])
  const scrollRailY = useTransform(scrollYProgress, [0, 1], [0, 34])
  const teeGlareBg = useTransform(
    [loupeXPct, loupeYPct],
    ([x, y]) =>
      `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.22) 0%, rgba(141,162,255,0.08) 28%, transparent 62%)`
  )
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
    if (productsQueryError) {
      setPieces((prev) => (prev.length > 0 ? prev : FALLBACK_PIECES))
      return
    }
    if (liveProducts) {
      const nextList = buildRunwayPieces(liveProducts)
      setPieces((prev) => {
        // Preserve custom shuffled order if backend product IDs match current rack
        if (
          prev.length === nextList.length &&
          prev.every((item) => nextList.some((n) => n.id === item.id))
        ) {
          const byId = new Map(nextList.map((n) => [n.id, n]))
          return prev.map((item) => byId.get(item.id) || item)
        }
        return nextList
      })
      setActiveIndex((prev) => (prev < nextList.length ? prev : 0))
    }
  }, [liveProducts, productsQueryError])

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

  useEffect(() => {
    if (prefersReduced) {
      setStageRevealed(true)
      return
    }
    let cancelled = false
    let revealTimer: number | undefined
    const raf = window.requestAnimationFrame(() => {
      revealTimer = window.setTimeout(() => {
        if (!cancelled) setStageRevealed(true)
      }, 90)
    })

    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) setStageRevealed(true)
    }, 550)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(raf)
      if (revealTimer !== undefined) window.clearTimeout(revealTimer)
      window.clearTimeout(fallbackTimer)
    }
  }, [prefersReduced])

  // Step-by-step "Put Garments Into Rack" sequence: extend rail, then smoothly glide pieces 01..05 onto hooks
  useEffect(() => {
    if (prefersReduced || rackPacked) {
      setHungCount(rackPacked ? 0 : pieces.length)
      return
    }

    let cancelled = false
    setHungCount(0)
    setRackTransitionNote('loading')

    const stepTimers: number[] = []
    pieces.forEach((_, stepIdx) => {
      const t = window.setTimeout(() => {
        if (cancelled) return
        setHungCount(stepIdx + 1)
        if (stepIdx === pieces.length - 1) {
          const doneTimer = window.setTimeout(() => {
            if (!cancelled) setRackTransitionNote(null)
          }, 820)
          stepTimers.push(doneTimer)
        }
      }, 240 + stepIdx * 340)
      stepTimers.push(t)
    })

    return () => {
      cancelled = true
      stepTimers.forEach((t) => window.clearTimeout(t))
    }
  }, [unveilKey, rackPacked, prefersReduced, pieces.length])

  const isRackLoaded = !rackPacked && hungCount >= pieces.length
  const isAnyFlipped = Object.values(flippedMap).some(Boolean)
  const isAutoRunwayLive =
    autoShowcase &&
    stageRevealed &&
    isRackLoaded &&
    !prefersReduced &&
    hoveredIdx === null &&
    !isStageInteracting &&
    !isHandDragging &&
    !inspect360 &&
    !loupeActive &&
    !selectedSize &&
    !isAnyFlipped &&
    rackPhase === 'settled' &&
    rouletteIdx === null &&
    !drawingState &&
    pieces.length > 1

  // Calm Editorial Catwalk Rotation (Critically damped glide across all 5 looks every 4.4s)
  useEffect(() => {
    if (!isAutoRunwayLive) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % pieces.length)
      setUnboxSequence((n) => n + 1)
    }, 4400)
    return () => window.clearInterval(timer)
  }, [isAutoRunwayLive, pieces.length])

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
    setRackPacked(false)
    setRackTransitionNote(null)
    setDrawingState(null)
    setRouletteIdx(null)
    setSelectedSize(null)
    setLoupeActive(false)
    setJustAdded(false)
    setOrbitYaw(0)
    setOrbitPitch(0)
    rawDragOffsetX.set(0)
    if (clearDrawn) setDrawnPiece(null)
    setActiveIndex(idx)
    setUnboxSequence((n) => n + 1)
  }, [rawDragOffsetX])

  const handleSelectPiece = useCallback(
    (idx: number) => {
      if (rackPacked) {
        triggerUnbox(idx, true)
        return
      }
      if (idx === activeIndex) return
      triggerUnbox(idx, true)
    },
    [activeIndex, rackPacked, triggerUnbox]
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
          setFitMapOpen(false)
          setFlippedMap({})
          setOrbitYaw(0)
          setOrbitPitch(0)
          setAutoOrbit(!prefersReduced)
          setStatusAnnouncement(`360 degree on-the-spot inspect opened for ${activePiece.name}. Drag left or right to rotate garment.`)
        } else {
          setAutoOrbit(false)
          setOrbitYaw(0)
          setOrbitPitch(0)
          setStatusAnnouncement(`Closed 360 degree inspect for ${activePiece.name}.`)
        }
        return next
      })
    },
    [activePiece.name, prefersReduced]
  )

  const handleReplayUnveil = useCallback(() => {
    clearTimers()
    setInspect360(false)
    setAutoOrbit(false)
    setLoupeActive(false)
    setFitMapOpen(false)
    setFlippedMap({})
    setDrawingState(null)
    setRouletteIdx(null)
    rawDragOffsetX.set(0)

    if (!rackPacked) {
      // Stow into boxes briefly so the user sees every garment picked up and put onto the rack one by one
      setRackPacked(true)
      setRackTransitionNote('stowing')
      setStatusAnnouncement('Stowing into Collector Boxes before hanging onto rack.')

      const tLoad = setTimeout(() => {
        setRackPacked(false)
        setRackTransitionNote('loading')
        setStageRevealed(true)
        setUnveilKey((k) => k + 1)
        setUnboxSequence((n) => n + 1)
      }, 480)

      timersRef.current.push(tLoad)
    } else {
      setRackPacked(false)
      setRackTransitionNote('loading')
      setStageRevealed(true)
      setUnveilKey((k) => k + 1)
      setUnboxSequence((n) => n + 1)
      setStatusAnnouncement(`Putting Collection 01 garments onto the showroom rack featuring ${activePiece.name}.`)
    }
  }, [activePiece.name, rackPacked, rawDragOffsetX])

  const handleToggleRackPack = useCallback(() => {
    clearTimers()
    setInspect360(false)
    setAutoOrbit(false)
    setLoupeActive(false)
    setFitMapOpen(false)
    setFlippedMap({})
    setDrawingState(null)
    setRouletteIdx(null)
    rawDragOffsetX.set(0)

    if (rackPacked) {
      setRackPacked(false)
      setRackTransitionNote('loading')
      setStageRevealed(true)
      setUnveilKey((k) => k + 1)
      setUnboxSequence((n) => n + 1)
      setStatusAnnouncement('Putting all 5 Collection 01 garments onto hanger rack.')
    } else {
      setRackPacked(true)
      setHungCount(0)
      setRackTransitionNote('stowing')
      const tSettle = setTimeout(() => setRackTransitionNote(null), 900)
      timersRef.current.push(tSettle)
      setStatusAnnouncement('Stowed all 5 garments down from hanger rack into Collector Boxes.')
    }
  }, [rackPacked, rawDragOffsetX])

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
      setFitMapOpen(false)
      setLoupeActive((prev) => !prev)
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault()
      setLoupeActive(false)
      setInspect360(false)
      setFitMapOpen((prev) => !prev)
    } else if (e.key === 'u' || e.key === 'U') {
      e.preventDefault()
      handleReplayUnveil()
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault()
      handleToggleRackPack()
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault()
      handleToggle360()
    } else if (e.key === 'Escape' && (inspect360 || fitMapOpen || loupeActive)) {
      e.preventDefault()
      setFitMapOpen(false)
      setLoupeActive(false)
      if (inspect360) handleToggle360(false)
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

  const wheelHandlerRef = useRef<(e: WheelEvent) => void>(() => {})
  wheelHandlerRef.current = (e: WheelEvent) => {
    // Allow horizontal trackpad swipe or Shift+wheel without blocking normal vertical scroll
    const horizontalDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
        ? e.deltaY
        : 0

    if (Math.abs(horizontalDelta) < 2) return
    if (e.cancelable) e.preventDefault()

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

  useEffect(() => {
    const el = stageContainerRef.current
    if (!el) return
    const onNativeWheel = (e: WheelEvent) => wheelHandlerRef.current(e)
    el.addEventListener('wheel', onNativeWheel, { passive: false })
    return () => el.removeEventListener('wheel', onNativeWheel)
  }, [])

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouch || prefersReduced || Boolean(flippedMap[activePiece.id]) || inspect360) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    rawTiltY.set(nx * 10)
    rawTiltX.set(-ny * 7)
    loupeXPct.set(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)))
    loupeYPct.set(Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)))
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
      ? 236
      : screenWidth < 1024
      ? 268
      : screenWidth < 1440
      ? 298
      : 318
  const stageHeight = Math.round(pieceWidth * 1.12) + 28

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

    // When On-The-Spot 360° Inspect is open, keep all tees at 100% true-color opacity and give center piece stage priority
    if (inspect360) {
      const orbitSpread = spreadStep + 48
      return {
        x: isSelected ? 0 : diff * orbitSpread,
        y: isSelected ? 4 : 10,
        z: isSelected ? 140 : -20,
        rotateZ: isSelected ? 0 : diff * 4.5,
        rotateY: isSelected ? orbitYaw : 0,
        scale: isSelected ? 1.32 : 0.62,
        zIndex: isSelected ? 90 : 25 - Math.abs(diff) * 4,
        opacity: 1,
      }
    }

    // Live Silhouette Fit Grading when hovering or picking a garment size (S -> XXL)
    const activeFitSize = hoveredSize || selectedSize
    const sizeFitMultiplier =
      isSelected && !inspect360 && !isFlipped
        ? activeFitSize === 'S'
          ? 0.94
          : activeFitSize === 'M'
          ? 0.98
          : activeFitSize === 'L'
          ? 1.02
          : activeFitSize === 'XL'
          ? 1.06
          : activeFitSize === 'XXL'
          ? 1.09
          : 1
        : 1

    // All five tees stay at full 100% opacity with true colors; clean editorial hierarchy
    const tiltDeg = isSelected ? 0 : Math.abs(diff) === 1 ? diff * 3.5 : diff * 2.5
    const baseSelectedScale = isHovered ? 1.32 : 1.28

    return {
      x: diff * spreadStep + neighborPush,
      y: isHovered ? -10 : isSelected ? 6 : 0,
      z: isSelected ? 110 : isHovered ? 62 : Math.abs(diff) === 1 ? 24 : 0,
      rotateZ: isHovered ? (isSelected ? 0 : tiltDeg * 0.4) : tiltDeg,
      rotateY: isFlipped ? 180 : 0,
      scale: isSelected
        ? baseSelectedScale * sizeFitMultiplier
        : isHovered
        ? Math.abs(diff) === 1
          ? 0.86
          : 0.7
        : Math.abs(diff) === 1
        ? 0.75
        : 0.58,
      zIndex: isFlipped ? 75 : isSelected ? 65 : isHovered ? 60 : 40 - Math.abs(diff) * 10,
      opacity: 1,
    }
  }

  return (
    <MotionConfig reducedMotion={calmMotion ? 'always' : 'never'}>
      <section
        ref={heroSectionRef}
        data-tone="bone"
        aria-label="Roof of Fame (ROF RAGE) Collection 01 Showroom Rail and Box Cards"
        onKeyDown={handleStageKeyDown}
        className={cn(
          'relative w-full bg-[var(--page-bg)] text-[var(--text-primary)] overflow-x-clip select-none transition-colors duration-200',
          calmMotion && 'rof-motion-calm',
          className
        )}
      >
      <style>{`
        @keyframes rofSpotlightDrift {
          0%, 100% { transform: translateX(-18px) scaleX(0.96); opacity: 0.16; }
          50% { transform: translateX(18px) scaleX(1.04); opacity: 0.28; }
        }
        @keyframes rofRunwayBeam {
          0%, 100% { opacity: 0.45; transform: scaleX(0.82); }
          50% { opacity: 0.9; transform: scaleX(1); }
        }
        @keyframes rofOrbitSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes rofOrbitReverse {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes rofFloorPulse {
          0%, 100% { transform: translateX(-30%) scaleX(0.92); opacity: 0.35; }
          50% { transform: translateX(30%) scaleX(1.08); opacity: 0.85; }
        }
        @keyframes rofSheenSweep {
          0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
          35% { opacity: 0.24; }
          100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
        }
        @keyframes rofScrubFill {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        .rof-spotlight-drift {
          animation: rofSpotlightDrift 8s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .rof-runway-beam {
          animation: rofRunwayBeam 3.6s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .rof-orbit-spin {
          animation: rofOrbitSpin 64s linear infinite;
          will-change: transform;
        }
        .rof-orbit-reverse {
          animation: rofOrbitReverse 92s linear infinite;
          will-change: transform;
        }
        .rof-floor-pulse {
          animation: rofFloorPulse 5.2s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .rof-sheen-sweep {
          animation: rofSheenSweep 1.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          will-change: transform, opacity;
        }
        .rof-scrub-fill {
          transform-origin: left center;
          animation: rofScrubFill 4.4s linear forwards;
        }
        .rof-motion-calm .rof-spotlight-drift,
        .rof-motion-calm .rof-runway-beam,
        .rof-motion-calm .rof-orbit-spin,
        .rof-motion-calm .rof-orbit-reverse,
        .rof-motion-calm .rof-floor-pulse,
        .rof-motion-calm .rof-sheen-sweep,
        .rof-motion-calm .rof-scrub-fill {
          animation: none !important;
        }
      `}</style>
      {/* Main Content Wrapper (Full Fluid Width — Zero Dead Side Whitespace) */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 pt-3 md:pt-5">
        {/* Quiet Editorial Meta Line (Backend Controlled via /api/v1/content) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-2 text-[var(--text-primary)] font-semibold">
            <DiamondMark size={5} filled className="text-[var(--text-primary)]" />
            <span>{heroContent?.brandLabel || 'Roof of Fame (ROF RAGE)'}</span>
          </span>
          <span>{heroContent?.collectionLabel || 'Collection 01 • Five Pieces • Lagos'}</span>
        </div>

        {/* 1. SPLIT-MASK KINETIC HEADLINE + SCROLL DIVERGENCE */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: scrollHeadlineOpacity }}
          className="text-center max-w-5xl mx-auto mt-2 md:mt-3 mb-2 relative z-30"
        >
          <h1
            key={`headline-${unveilKey}`}
            className="font-display text-[clamp(2.85rem,6.2vw,5.4rem)] font-extrabold text-[var(--text-primary)] leading-[0.9] tracking-[-0.04em]"
          >
            <motion.span
              style={prefersReduced ? undefined : { x: scrollHeadlineLeft }}
              className="inline-block overflow-hidden align-bottom pb-1"
            >
              <motion.span
                initial={prefersReduced ? false : { y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: prefersReduced ? 0.01 : 0.78, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block"
              >
                {heroContent?.headlinePrefix || 'Destined for'}
              </motion.span>
            </motion.span>{' '}
            <motion.span
              style={prefersReduced ? undefined : { x: scrollHeadlineRight }}
              className="inline-block overflow-hidden align-bottom pb-1"
            >
              <motion.span
                initial={prefersReduced ? false : { y: '105%' }}
                animate={{ y: '0%' }}
                whileHover={prefersReduced ? undefined : { scale: 1.03, y: -2 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.82, delay: prefersReduced ? 0 : 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="italic font-extrabold text-[var(--acc-adaptive)] inline-block relative"
              >
                {heroContent?.headlineAccent || 'riches.'}
                <motion.span
                  aria-hidden="true"
                  initial={prefersReduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.85, delay: prefersReduced ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="block absolute left-0 -bottom-0.5 h-[4px] rounded-full w-full bg-[var(--acc-adaptive)] origin-left"
                />
              </motion.span>
            </motion.span>
          </h1>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25 }}
            className="mt-3 flex flex-wrap items-center justify-center gap-3"
          >
            <span aria-hidden="true" className="hidden sm:block w-8 h-px bg-[var(--border-strong)]" />
            <p className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-muted)] whitespace-nowrap">
              Lagos Atelier &bull; 320 GSM Cotton &bull; Look{' '}
              <span className="text-[var(--text-primary)] font-bold">
                {String(activePiece.position).padStart(2, '0')}
              </span>
              /{String(pieces.length).padStart(2, '0')}
            </p>
            <span aria-hidden="true" className="hidden sm:block w-8 h-px bg-[var(--border-strong)]" />
          </motion.div>
        </motion.div>
      </div>

      {/* Hero Stage Wrapper — Overflow Visible So Full Circle Sits Cleanly Above & Below */}
      <div className="relative w-full overflow-visible">
        <div className="relative w-full px-4 sm:px-6 lg:px-10 py-3 md:py-5 overflow-visible">
          {/* 2. BALANCED THREE-COLUMN STAGE (Zero Label Truncation, Full Width) */}
          <div className="relative grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)_292px] items-center gap-6 lg:gap-8 xl:gap-12 overflow-visible">
            {/* LEFT RAIL: RUNWAY INDEX (Full Names + Sliding Cobalt Bar) */}
            <div
              role="tablist"
              aria-label="Collection 01 garments"
              className="hidden lg:flex flex-col gap-1.5 text-left relative z-30"
            >
              {/* Runway Index Header + Minimalist Live Indicator */}
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)] font-semibold">
                  {heroContent?.runwayIndexTitle || 'Runway Index'}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoShowcase((v) => !v)}
                  aria-label={autoShowcase ? 'Pause live runway showcase' : 'Play live runway showcase'}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer',
                    isAutoRunwayLive
                      ? 'text-[var(--acc-adaptive)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      autoShowcase ? 'bg-[#2B3BFF] animate-pulse' : 'bg-[var(--text-muted)]/40'
                    )}
                  />
                  <span>{autoShowcase ? 'Live' : 'Paused'}</span>
                </button>
              </div>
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
                      'group relative min-h-[40px] py-1.5 rounded-lg text-left text-[15px] transition-all duration-150 cursor-pointer flex items-center gap-3',
                      isActive
                        ? 'pl-4 pr-2 text-[var(--text-primary)] font-bold'
                        : 'pl-2 pr-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:translate-x-1.5'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'runwayActiveBar'}
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#2B3BFF]"
                      />
                    )}
                    <span className="font-mono text-xs uppercase tracking-[0.1em] shrink-0">
                      {String(piece.position).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="block font-display text-[15px] leading-snug truncate">
                        {piece.name}
                      </span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] opacity-65">
                        {piece.colour}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-2.5 h-2.5 rounded-full border border-[var(--border-strong)] transition-transform duration-150 shrink-0',
                        isActive ? 'scale-110 opacity-100' : 'opacity-60 group-hover:opacity-100'
                      )}
                      style={{ backgroundColor: piece.swatch }}
                    />
                  </button>
                )
              })}

              {/* Quiet Editorial Signature Below Runway Index */}
              <div className="mt-6 pt-4 border-t border-[var(--border-soft)] px-1 space-y-1">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-primary)]">
                  Heavyweight Streetwear
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)] leading-relaxed">
                  Boxy drop-shoulder cut &middot; 1.25&Prime; high-recovery rib
                </p>
              </div>
            </div>

            {/* CENTER: HAND-SCROLLABLE RACK STAGE + CONCENTRIC LUMINOUS SPHERE + 3D RUNWAY DECK */}
            <div
              ref={stageContainerRef}
              style={{ perspective: 1400, minHeight: `${Math.max(stageHeight, 440)}px` }}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={endHandPointer}
              onPointerCancel={endHandPointer}
              className={cn(
                'relative w-full min-w-0 flex flex-col items-center justify-center overflow-visible touch-pan-y',
                isHandDragging ? 'cursor-grabbing' : 'cursor-grab'
              )}
            >
              {/* Dynamic Feedback Pill — Appears Only During Interactive Mode Switches */}
              {(inspect360 || isHandDragging || rackTransitionNote || rackPacked || hungCount < pieces.length) && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-2 bg-[#13161E] text-[#F4F4F0] border border-[#2B3BFF]/60 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] shadow-lg rounded-full whitespace-nowrap"
                >
                  {inspect360 ? (
                    <>
                      <Compass className="h-3 w-3 text-[#2B3BFF]" />
                      <span>360° INSPECT &bull; {String(normalizeAngle360(orbitYaw)).padStart(3, '0')}&deg;</span>
                    </>
                  ) : isHandDragging ? (
                    <>
                      <Hand className="h-3 w-3 text-[#2B3BFF]" />
                      <span>HAND SCROLL &bull; {activePiece.lookLabel}</span>
                    </>
                  ) : rackTransitionNote === 'stowing' || rackPacked ? (
                    <>
                      <Package className="h-3 w-3 text-[#8DA2FF]" />
                      <span>{rackTransitionNote === 'stowing' ? 'STOWING INTO BOXES' : 'STOWED IN 05 BOXES'}</span>
                    </>
                  ) : (
                    <>
                      <ArrowUp className="h-3 w-3 text-[#2B3BFF]" />
                      <span>HANGING ON RACK &bull; {String(hungCount).padStart(2, '0')} / {String(pieces.length).padStart(2, '0')}</span>
                    </>
                  )}
                </div>
              )}

              {/* CONCENTRIC ORBITAL SPHERE STAGE (All Elements Strictly Position-Absolute Centered) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center z-0"
              >
                {/* Monumental Kinetic Look Edition Watermark */}
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`edition-bg-${activePiece.id}`}
                    initial={prefersReduced ? { opacity: 0.045 } : { opacity: 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: 0.045, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -18, scale: 1.02 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute select-none font-display font-extrabold uppercase tracking-[-0.04em] text-[clamp(4.5rem,13vw,11.5rem)] leading-none text-[var(--text-primary)] whitespace-nowrap"
                  >
                    {activePiece.shortTitle}
                  </motion.span>
                </AnimatePresence>

                {/* Smooth Colorway Ambient Stage Aura */}
                <div
                  className="absolute w-[340px] h-[340px] sm:w-[490px] sm:h-[490px] lg:w-[590px] lg:h-[590px] aspect-square shrink-0 rounded-full blur-3xl opacity-30 transition-all duration-700"
                  style={{
                    background: `radial-gradient(circle, ${activePiece.swatch} 0%, rgba(43,59,255,0.5) 48%, transparent 74%)`,
                  }}
                />

                {!prefersReduced && !rackPacked && (
                  <div
                    style={{ clipPath: 'polygon(36% 0%, 64% 0%, 94% 100%, 6% 100%)' }}
                    className="rof-spotlight-drift absolute -top-6 w-[380px] sm:w-[480px] h-[96%] bg-gradient-to-b from-[#2B3BFF]/38 via-[#8DA2FF]/12 to-transparent"
                  />
                )}

                {/* Atelier Lens Aperture Pulse on Piece Switch */}
                {!prefersReduced && !rackPacked && (
                  <motion.span
                    key={`pulse-${activePiece.id}`}
                    initial={{ scale: 0.9, opacity: 0.55 }}
                    animate={{ scale: 1.24, opacity: 0 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute w-[290px] h-[290px] sm:w-[400px] sm:h-[400px] lg:w-[476px] lg:h-[476px] aspect-square shrink-0 rounded-full border-2 border-[#8DA2FF]/75"
                  />
                )}

                {/* Outer Hairline Precision Ring (Scroll Lens Expansion) */}
                <motion.div
                  style={prefersReduced ? undefined : { scale: scrollOuterRingScale }}
                  className="pointer-events-none absolute flex items-center justify-center"
                >
                  <div className="rof-orbit-reverse w-[332px] h-[332px] sm:w-[454px] sm:h-[454px] lg:w-[538px] lg:h-[538px] aspect-square shrink-0 rounded-full border border-dashed border-[var(--text-primary)]/15" />
                </motion.div>

                {/* Inner Architectural Bezel Ring */}
                <motion.div
                  style={prefersReduced ? undefined : { scale: scrollCircleScale }}
                  className="pointer-events-none absolute flex items-center justify-center"
                >
                  <div className="rof-orbit-spin w-[312px] h-[312px] sm:w-[428px] sm:h-[428px] lg:w-[508px] lg:h-[508px] aspect-square shrink-0 rounded-full border border-[#2B3BFF]/35 relative">
                    <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-[2px] h-2.5 bg-[#2B3BFF]" />
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[2px] h-2.5 bg-[#2B3BFF]" />
                    <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-[2px] w-2.5 bg-[#2B3BFF]" />
                    <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-[2px] w-2.5 bg-[#2B3BFF]" />
                  </div>
                </motion.div>

                {/* Solid Centered Cobalt Sphere (#2B3BFF) + Sculpted Conic Rim Halo */}
                <motion.div
                  key={`sphere-${unveilKey}`}
                  initial={prefersReduced ? false : { scale: 0.94, opacity: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  style={
                    !isTouch && !prefersReduced
                      ? { x: circleParallaxX, y: circleParallaxY, scale: scrollCircleScale, willChange: 'transform' }
                      : { willChange: 'transform' }
                  }
                  className="relative w-[290px] h-[290px] sm:w-[400px] sm:h-[400px] lg:w-[476px] lg:h-[476px] aspect-square shrink-0 rounded-full bg-[#2B3BFF] overflow-hidden ring-2 ring-inset ring-[#F4F4F0]/35 shadow-[0_0_96px_-18px_rgba(43,59,255,0.68)]"
                >
                  {/* Luminous Rotating Studio Conic Sheen Inside Sphere */}
                  {!prefersReduced && (
                    <span
                      aria-hidden="true"
                      style={{
                        background:
                          'conic-gradient(from 0deg at 50% 50%, rgba(244,244,240,0.22) 0deg, transparent 70deg, rgba(141,162,255,0.18) 180deg, transparent 260deg, rgba(244,244,240,0.22) 360deg)',
                      }}
                      className="rof-orbit-spin pointer-events-none absolute -inset-4 opacity-55"
                    />
                  )}
                  {!prefersReduced && !isTouch && (
                    <motion.span
                      aria-hidden="true"
                      style={{
                        left: loupeLeft,
                        top: loupeTop,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-[#F4F4F0]/15 blur-2xl"
                    />
                  )}
                  {!prefersReduced && (
                    <span
                      key={`sheen-${unboxSequence}-${unveilKey}`}
                      className="rof-sheen-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-[#F4F4F0]/25"
                    />
                  )}
                </motion.div>
              </div>

              {/* Open-Air Staging Guarantee: Removed Blocking Shutter So Box-to-Rack Hang Motion Is Always Visible */}

              {/* Subtle Editorial Atelier Spec Stamps (Non-Cluttering Static Signatures) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mx-auto max-w-[640px] z-30"
              >
                <span className="hidden sm:inline-flex items-center gap-1.5 absolute top-[5%] right-1 rotate-[4deg] bg-[var(--card-surface)]/85 backdrop-blur-sm text-[var(--text-primary)] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] rounded-lg shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2B3BFF]" />
                  <span>{heroContent?.collectionBadge || 'COLLECTION 01'}</span>
                </span>

                <span className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-[12%] left-1 -rotate-[4deg] bg-[var(--card-surface)]/85 backdrop-blur-sm text-[var(--text-primary)] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] rounded-lg shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2B3BFF]" />
                  <span>{heroContent?.specBadge || '320 GSM SPEC'}</span>
                </span>
              </div>

              {/* Ghost Numeral (~22vw) Clipped Strictly Within Hero Center Area */}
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
                    className="font-display font-extrabold text-[22vw] leading-none text-[var(--text-primary)] tracking-[-0.05em]"
                  >
                    {String(activePiece.position).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
              </motion.div>

              {/* Interactive Architectural Steel Garment Rail (Draws Outward Smoothly Before Tees Hook On) */}
              <motion.div
                key={`rail-${unveilKey}`}
                initial={prefersReduced ? false : { scaleX: 0.12, opacity: 0.35 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.72, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-[94%] max-w-[740px] mt-3 z-20 flex items-center origin-center"
              >
                <span aria-hidden="true" className="w-2.5 h-4 rounded-full bg-[var(--text-primary)]/85 shrink-0" />
                <div className="relative flex-1 h-[3px] rounded-full bg-[var(--text-primary)]/75 overflow-visible">
                  {/* Live Auto-Showcase Rail Scrubber Timeline */}
                  {isAutoRunwayLive && !prefersReduced && (
                    <span
                      key={`rail-scrub-${unboxSequence}-${activePiece.id}`}
                      aria-hidden="true"
                      className="rof-scrub-fill absolute inset-0 rounded-full bg-gradient-to-r from-[#8DA2FF] to-[#2B3BFF] pointer-events-none"
                    />
                  )}
                  {!prefersReduced && !rackPacked && hoveredIdx !== null && (() => {
                    let hDiff = hoveredIdx - activeIndex
                    while (hDiff > 2) hDiff -= pieces.length
                    while (hDiff < -2) hDiff += pieces.length
                    return (
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: hDiff * spreadStep }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-1.5 rounded-full bg-[#2B3BFF]/70 pointer-events-none"
                      />
                    )
                  })()}
                  <motion.span
                    aria-hidden="true"
                    initial={prefersReduced ? false : { y: -18, scale: 0.65 }}
                    animate={{ y: 0, scale: rackPacked ? 0.85 : 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20, delay: prefersReduced ? 0 : 0.2 }}
                    style={!prefersReduced ? { x: dragOffsetX } : undefined}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-3.5 bg-[#2B3BFF] border border-[var(--border-strong)] rounded-full pointer-events-none flex items-center justify-center shadow-[0_4px_12px_rgba(43,59,255,0.45)]"
                  >
                    <span className="w-4 h-[2px] rounded-full bg-[#F4F4F0]" />
                  </motion.span>
                </div>
                <span aria-hidden="true" className="w-2.5 h-4 rounded-full bg-[var(--text-primary)]/85 shrink-0" />
              </motion.div>

              {/* 5 Full-Opacity Tees Hung Smoothly Onto Brushed Steel Rail (Depth Parallax Layer) */}
              <motion.div
                style={{
                  transformStyle: 'preserve-3d',
                  height: `${stageHeight}px`,
                  y: prefersReduced ? 0 : scrollRailY,
                }}
                className="relative w-full flex items-start justify-center -mt-[2px] z-20"
              >
                {pieces.map((piece, idx) => {
                  const pos = getHangerTransform(idx, piece.id)
                  const isSelected = idx === activeIndex
                  const isFlipped = Boolean(flippedMap[piece.id])
                  const isPutOnRack = !rackPacked && idx < hungCount
                  const isHookedHidden = !isPutOnRack
                  let slotDist = Math.abs(idx - activeIndex)
                  if (slotDist > 2) slotDist = 5 - slotDist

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
                      initial={
                        prefersReduced
                          ? false
                          : {
                              x: pos.x * 1.18,
                              y: 120,
                              z: -40,
                              rotateZ: pos.rotateZ,
                              scale: 0.68,
                              opacity: 0,
                            }
                      }
                      animate={{
                        x: pos.x,
                        y: isHookedHidden ? 220 : pos.y,
                        z: isHookedHidden ? -40 : pos.z,
                        rotateX: isSelected && inspect360 ? orbitPitch : 0,
                        rotateZ: pos.rotateZ,
                        rotateY: pos.rotateY,
                        scale: isHookedHidden ? 0.48 : pos.scale,
                        zIndex: pos.zIndex,
                        opacity: isHookedHidden ? 0 : pos.opacity,
                      }}
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : isSelected && inspect360 && (isHandDragging || autoOrbit)
                          ? { duration: 0 }
                          : rackPacked
                          ? {
                              duration: 0.48,
                              delay: slotDist * 0.06,
                              ease: [0.4, 0, 0.2, 1],
                            }
                          : isRackLoaded
                          ? {
                              type: 'spring',
                              stiffness: 185,
                              damping: 28,
                              mass: 0.95,
                            }
                          : {
                              duration: 0.72,
                              ease: [0.22, 1, 0.36, 1],
                            }
                      }
                      style={{
                        transformStyle: 'preserve-3d',
                        transformOrigin: 'top center',
                        width: `${pieceWidth}px`,
                        willChange: 'transform, opacity',
                      }}
                      className={cn(
                        'group/tee absolute top-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--acc-adaptive)] rounded-xl',
                        isHookedHidden ? 'pointer-events-none' : isSelected && !isFlipped ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                      )}
                    >
                      {/* Clean Garment Container (Zero Competing Keyframes or Unmount Remount Flicker) */}
                      <div
                        style={{ transformStyle: 'preserve-3d', transformOrigin: 'top center' }}
                        className="relative w-full"
                      >
                      {/* FRONT: HANGER + DRAPED TEE + FIT BLUEPRINT + LOUPE */}
                      <div
                        style={{ backfaceVisibility: 'hidden' }}
                        className="relative flex flex-col items-center"
                      >
                        <motion.div
                          style={
                            isSelected && !prefersReduced && !inspect360
                              ? { transformOrigin: 'top center', rotateZ: dragSwingZ, willChange: 'transform' }
                              : { transformOrigin: 'top center' }
                          }
                          className="w-full flex flex-col items-center"
                        >
                          <div className="w-full flex flex-col items-center">
                            <ConcealedAtelierHanger
                              active={isSelected}
                              hovered={!isTouch && hoveredIdx === idx}
                              unveilKey={unveilKey}
                              delay={0}
                              packed={!isPutOnRack}
                              prefersReduced={prefersReduced}
                            />

                          <motion.div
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
                              src={failedImagePieces[piece.id] ? piece.fallbackImage : piece.image}
                              alt={`${piece.name} in ${piece.colour}`}
                              width={520}
                              height={520}
                              loading="eager"
                              fetchPriority={idx === 0 ? 'high' : 'auto'}
                              decoding="async"
                              onError={() =>
                                setFailedImagePieces((prev) =>
                                  prev[piece.id] ? prev : { ...prev, [piece.id]: true }
                                )
                              }
                              style={{
                                filter: isSelected
                                  ? 'drop-shadow(0 20px 18px rgba(10, 10, 10, 0.32))'
                                  : 'drop-shadow(0 12px 10px rgba(10, 10, 10, 0.18))',
                              }}
                              className="w-full h-full object-contain pointer-events-none"
                            />

                            {/* Live Cursor-Tracked Atelier Keylight Sheen Across Centerpiece Fabric */}
                            {isSelected && !isTouch && !prefersReduced && !inspect360 && !isFlipped && (
                              <motion.span
                                aria-hidden="true"
                                style={{ background: teeGlareBg }}
                                className="pointer-events-none absolute inset-4 rounded-2xl mix-blend-soft-light z-20"
                              />
                            )}

                            {/* Interactive Fit Blueprint & Size-Hover Caliper Overlay */}
                            <AnimatePresence>
                              {isSelected && (fitMapOpen || hoveredSize !== null) && !inspect360 && !isFlipped && (() => {
                                const refSize = hoveredSize || selectedSize || 'M'
                                const dim = sizeMeasurements.find((m) => m.size === refSize) || sizeMeasurements[1]
                                if (!dim) return null
                                return (
                                  <motion.div
                                    key={`fitmap-${refSize}`}
                                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                                    transition={{ duration: 0.22 }}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-30"
                                  >
                                    <div className="absolute top-[10%] left-[4%] bg-[#13161E]/95 text-[#F4F4F0] border border-[#2B3BFF] px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider shadow-lg">
                                      1.25&Prime; COLLAR RIB
                                    </div>
                                    <div className="absolute top-[28%] -right-[6%] bg-[#13161E]/95 text-[#F4F4F0] border border-[#2B3BFF] px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider shadow-lg">
                                      {dim.shoulderCm}CM DROP SHOULDER
                                    </div>
                                    <div className="absolute top-[52%] -left-[6%] bg-[#2B3BFF] text-[#F4F4F0] px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider shadow-lg">
                                      {refSize} CHEST {dim.chestCm}CM
                                    </div>
                                    <div className="absolute bottom-[10%] right-[2%] bg-[#13161E]/95 text-[#F4F4F0] border border-[var(--border-strong)] px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider shadow-lg">
                                      LENGTH {dim.lengthCm}CM &bull; 320 GSM
                                    </div>
                                  </motion.div>
                                )
                              })()}
                            </AnimatePresence>

                            {/* Studio Optical Print Loupe (GPU MotionValue — zero React re-renders on move) */}
                            {isSelected && loupeActive && (loupeVisible || isTouch) && (
                              <motion.div
                                aria-hidden="true"
                                style={{
                                  left: loupeLeft,
                                  top: loupeTop,
                                  willChange: 'left, top',
                                }}
                                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[136px] h-[136px] sm:w-[154px] sm:h-[154px] bg-[#F4F4F0] border-2 border-[#0A0A0A] shadow-[0_18px_38px_rgba(10,10,10,0.32)] overflow-hidden z-40 rounded-full"
                              >
                                <motion.div
                                  style={{
                                    backgroundImage: `url(${failedImagePieces[piece.id] ? piece.fallbackImage : piece.image})`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: '235% 235%',
                                    backgroundPosition: loupeBgPos,
                                  }}
                                  className="w-full h-full"
                                />
                              </motion.div>
                            )}
                          </motion.div>
                          </div>
                        </motion.div>
                      </div>

                      {/* REVERSE: LUXURY ATELIER GARMENT LABEL & BACK SPEC PLATE */}
                      {rackPhase === 'settled' &&
                      !(drawingState?.pieceIdx === idx && drawingState.phase === 'lift') ? (
                        <div
                          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                          className="absolute top-8 left-0 right-0 mx-auto w-[92%] max-w-[290px] rounded-2xl p-5 flex flex-col justify-between bg-[var(--card-surface)] text-[var(--text-primary)] border border-[var(--border-soft)] shadow-[0_24px_54px_rgba(10,10,10,0.34)] overflow-hidden min-h-[304px]"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-soft)]">
                            <span className="font-mono text-xs uppercase tracking-[0.1em] font-bold text-[var(--acc-adaptive)]">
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
                              className="text-xs font-mono font-bold text-[var(--text-primary)] underline underline-offset-4 cursor-pointer min-h-[32px] px-1"
                            >
                              FRONT 0&deg;
                            </button>
                          </div>

                          <div className="space-y-2.5 my-auto text-left py-2">
                            <div className="flex items-baseline justify-between gap-2">
                              <div>
                                <h3 className="font-display text-base font-bold leading-tight text-[var(--text-primary)]">
                                  {piece.name}
                                </h3>
                                <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
                                  {piece.colour}
                                </p>
                              </div>
                              <span className="font-sans text-lg font-extrabold text-[var(--text-primary)] shrink-0">
                                {formatNaira(piece.price)}
                              </span>
                            </div>

                            <div className="bg-[var(--card-subtle)] rounded-xl p-2.5 space-y-1 text-[11px] font-mono text-[var(--text-primary)]">
                              <p><span className="text-[var(--text-muted)]">FABRIC:</span> {piece.fabricWeight}</p>
                              <p><span className="text-[var(--text-muted)]">CUT:</span> {piece.fitCut}</p>
                              <p><span className="text-[var(--text-muted)]">PRINT:</span> {piece.printMethod}</p>
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                                  {selectedSize ? `SIZE: ${selectedSize}` : 'SELECT SIZE'}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setIsSizeGuideOpen(true)
                                  }}
                                  className="text-[11px] font-mono font-semibold text-[var(--text-primary)] underline underline-offset-4 cursor-pointer"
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
                                        'min-w-[36px] h-[36px] flex items-center justify-center font-mono text-xs font-bold transition-all cursor-pointer rounded-full',
                                        sz.stock <= 0
                                          ? 'opacity-30 line-through cursor-not-allowed text-[var(--text-muted)]'
                                          : isPicked
                                          ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                                          : 'text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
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
                                className="w-full min-h-[42px] bg-[#2B3BFF] text-[#F4F4F0] font-sans text-xs font-bold uppercase tracking-[0.08em] rounded-xl shadow-[0_10px_22px_-6px_rgba(43,59,255,0.45)] active:scale-[0.98] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                              >
                                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Add Size {selectedSize}</span>
                              </button>
                            ) : (
                              <Link
                                to="/product/$id"
                                params={{ id: piece.slug }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full min-h-[42px] inline-flex items-center justify-center bg-[var(--card-subtle)] border border-[var(--border-soft)] text-[var(--text-primary)] font-sans text-xs font-bold uppercase tracking-[0.08em] rounded-xl hover:bg-[#2B3BFF] hover:text-[#F4F4F0] transition-colors"
                              >
                                Full Product Page &rarr;
                              </Link>
                            )}
                          </div>
                        </div>
                      ) : (
                        <WovenGarmentCrest />
                      )}
                      </div>
                    </motion.div>
                  )
                })}
              </motion.div>

              {/* 3D PERSPECTIVE ILLUMINATED CATWALK DECK + REFLECTIVE GARMENT MIRROR */}
              {!rackPacked && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-10 -mt-6 w-full max-w-[540px] flex flex-col items-center select-none"
                >
                  {/* Perspective Runway Floor Plane */}
                  <div
                    className="relative w-full h-20 flex items-start justify-center overflow-hidden"
                    style={{ perspective: '680px' }}
                  >
                    <div
                      style={{ transform: 'rotateX(68deg)', transformOrigin: 'top center' }}
                      className="relative w-[88%] h-36 rounded-t-3xl border-t border-x border-[#2B3BFF]/30 bg-gradient-to-b from-[#2B3BFF]/18 via-[#2B3BFF]/5 to-transparent overflow-hidden"
                    >
                      {/* Center Catwalk Strip & Converging Rails */}
                      <div className="mx-auto w-[42%] h-full border-x border-[#2B3BFF]/25 bg-gradient-to-b from-[#2B3BFF]/15 to-transparent" />
                      {!prefersReduced && (
                        <span className="rof-floor-pulse absolute top-0 left-0 right-0 mx-auto w-2/3 h-[2px] bg-gradient-to-r from-transparent via-[#8DA2FF] to-transparent" />
                      )}
                    </div>

                    {/* Gloss Floor Reflection of Active Tee */}
                    <div
                      className="absolute top-0 h-16 w-48 sm:w-60 overflow-hidden"
                      style={{
                        maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.14) 50%, transparent 90%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.14) 50%, transparent 90%)',
                      }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={`mirror-${activePiece.id}`}
                          src={failedImagePieces[activePiece.id] ? activePiece.fallbackImage : activePiece.image}
                          alt=""
                          initial={prefersReduced ? false : { opacity: 0 }}
                          animate={{ opacity: 0.34 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: prefersReduced ? 0.01 : 0.32 }}
                          style={{ transform: 'scaleY(-1)' }}
                          className="w-full h-36 sm:h-44 object-contain blur-[1.5px]"
                        />
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Horizon Beam Line Under Catwalk */}
                  <div className="rof-runway-beam -mt-3 w-full max-w-[440px] h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#2B3BFF] to-transparent" />
                </div>
              )}

              {/* Dynamic Ground Shadow Anchor Under Middle Garment */}
              <motion.div
                aria-hidden="true"
                style={!prefersReduced ? { scaleX: shadowScaleX, x: dragOffsetX, willChange: 'transform' } : undefined}
                className="pointer-events-none mt-1 h-1.5 w-36 sm:w-48 bg-[var(--text-primary)]/15 rounded-full z-10"
              />

              {/* Mobile Prev / Next */}
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                onClick={handlePrev}
                aria-label="Previous piece"
                className="lg:hidden absolute left-0 top-1/2 -translate-y-1/2 z-40 h-11 w-11 flex items-center justify-center bg-[var(--card-surface)] border border-[var(--border-soft)] rounded-full text-[var(--text-primary)] cursor-pointer shadow-lg"
              >
                <ChevronLeft className="h-5 w-5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                onClick={handleNext}
                aria-label="Next piece"
                className="lg:hidden absolute right-0 top-1/2 -translate-y-1/2 z-40 h-11 w-11 flex items-center justify-center bg-[var(--card-surface)] border border-[var(--border-soft)] rounded-full text-[var(--text-primary)] cursor-pointer shadow-lg"
              >
                <ChevronRight className="h-5 w-5" />
              </motion.button>
            </div>

            {/* RIGHT RAIL: LOOK DOSSIER */}
            <div className="flex flex-col items-end text-right relative z-30 space-y-4">
              <div className="w-full flex items-baseline justify-end gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] font-semibold inline-flex items-baseline gap-1">
                  <span>Look</span>
                  <span className="relative inline-flex h-[1.15em] min-w-[2ch] overflow-hidden align-baseline justify-center">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={activePiece.position}
                        initial={prefersReduced ? false : { y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { y: -12, opacity: 0 }}
                        transition={{ duration: prefersReduced ? 0.01 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="inline-block tabular-nums text-[var(--text-primary)] font-bold"
                      >
                        {String(activePiece.position).padStart(2, '0')}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span>of {String(pieces.length).padStart(2, '0')}</span>
                </span>
              </div>

              <div className="w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePiece.id}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className="space-y-1.5 text-right"
                  >
                    {/* Masked Price Reveal */}
                    <div className="overflow-hidden">
                      <motion.p
                        variants={{
                          hidden: prefersReduced ? { opacity: 0 } : { y: '100%', opacity: 0 },
                          show: {
                            y: '0%',
                            opacity: 1,
                            transition: { duration: prefersReduced ? 0.01 : 0.34, ease: [0.19, 1, 0.22, 1] },
                          },
                          exit: {
                            y: prefersReduced ? 0 : '-65%',
                            opacity: 0,
                            transition: { duration: prefersReduced ? 0.01 : 0.16 },
                          },
                        }}
                        className="font-sans text-[40px] font-extrabold text-[var(--text-primary)] leading-none tracking-tight"
                      >
                        {formatNaira(activePiece.price)}
                      </motion.p>
                    </div>

                    {/* Trailing Product Name & Colour Spec */}
                    <motion.div
                      variants={{
                        hidden: prefersReduced ? { opacity: 0 } : { y: 10, opacity: 0 },
                        show: {
                          y: 0,
                          opacity: 1,
                          transition: {
                            duration: prefersReduced ? 0.01 : 0.32,
                            delay: prefersReduced ? 0 : 0.05,
                            ease: [0.19, 1, 0.22, 1],
                          },
                        },
                        exit: { opacity: 0, transition: { duration: prefersReduced ? 0.01 : 0.14 } },
                      }}
                    >
                      <p className="font-display text-lg font-medium text-[var(--text-primary)]/90 leading-snug pt-0.5">
                        {activePiece.name}
                      </p>
                      <p className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-[0.1em]">
                        {activePiece.colour} &bull; 320 GSM &bull; Boxy Cut
                      </p>
                    </motion.div>

                    {/* Staggered Print Description */}
                    <motion.p
                      variants={{
                        hidden: prefersReduced ? { opacity: 0 } : { y: 8, opacity: 0 },
                        show: {
                          y: 0,
                          opacity: 1,
                          transition: {
                            duration: prefersReduced ? 0.01 : 0.3,
                            delay: prefersReduced ? 0 : 0.1,
                            ease: [0.19, 1, 0.22, 1],
                          },
                        },
                        exit: { opacity: 0, transition: { duration: prefersReduced ? 0.01 : 0.12 } },
                      }}
                      className="text-xs font-sans text-[var(--text-muted)] leading-relaxed pt-1 max-w-[270px] ml-auto"
                    >
                      {activePiece.print}
                    </motion.p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="space-y-3 w-full flex flex-col items-end">
                <div
                  className="flex flex-nowrap justify-end gap-2 sm:gap-2.5"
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
                        whileHover={out || prefersReduced ? undefined : { y: -2 }}
                        whileTap={out || prefersReduced ? undefined : { scale: 0.92 }}
                        aria-pressed={isPicked}
                        aria-label={out ? `Size ${sz.size} out of stock` : `Select size ${sz.size} (${sz.stock} in stock)`}
                        onMouseEnter={() => !out && !isTouch && setHoveredSize(sz.size)}
                        onMouseLeave={() => setHoveredSize(null)}
                        onClick={() => setSelectedSize((prev) => (prev === sz.size ? null : sz.size))}
                        className={cn(
                          'relative min-w-[44px] h-[44px] rounded-full flex items-center justify-center font-mono text-[15px] font-bold transition-colors cursor-pointer shrink-0',
                          out
                            ? 'opacity-30 line-through cursor-not-allowed text-[var(--text-muted)]'
                            : isPicked
                            ? 'text-[#F4F4F0]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                        )}
                      >
                        {isPicked && (
                          <motion.span
                            layoutId={prefersReduced ? undefined : 'dossierSizePill'}
                            aria-hidden="true"
                            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-[#2B3BFF] -z-10"
                          />
                        )}
                        <span className="relative z-10">{sz.size}</span>
                      </motion.button>
                    )
                  })}
                </div>

                {selectedSize ? (() => {
                  const pickedVariant = activePiece.sizes.find((s) => s.size === selectedSize)
                  const dim = sizeMeasurements.find((m) => m.size === selectedSize)
                  if (!pickedVariant) return null
                  const fillPct = Math.min(100, Math.max(8, Math.round((pickedVariant.stock / 30) * 100)))
                  return (
                    <motion.div
                      key={`${activePiece.id}-${selectedSize}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-right space-y-1.5 w-full max-w-[230px]"
                    >
                      <div className="h-1 w-full rounded-full bg-[var(--border-soft)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2B3BFF] transition-all duration-300"
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                      <p className="text-xs font-mono uppercase tracking-[0.08em] text-[var(--text-muted)]">
                        {pickedVariant.stock <= 4
                          ? `Low stock • ${pickedVariant.stock} left in ${selectedSize}`
                          : `In stock • ${pickedVariant.stock} available in ${selectedSize}`}
                      </p>
                      {dim && (
                        <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-primary)]">
                          Chest {dim.chestCm}cm &times; Length {dim.lengthCm}cm &bull; Shoulder {dim.shoulderCm}cm
                        </p>
                      )}
                    </motion.div>
                  )
                })() : (() => {
                  const totalUnits = activePiece.sizes.reduce((sum, s) => sum + s.stock, 0)
                  return (
                    <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      {totalUnits} units ready across sizes
                    </p>
                  )
                })()}

                {selectedSize && (
                  <motion.button
                    type="button"
                    initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={(e) => handleQuickAdd(activePiece, e)}
                    className={cn(
                      'w-full min-h-[46px] px-4 font-sans text-xs font-bold uppercase tracking-[0.08em] rounded-xl shadow-[0_10px_24px_-6px_rgba(43,59,255,0.45)] active:scale-[0.98] inline-flex items-center justify-center gap-2 transition-all cursor-pointer',
                      justAdded
                        ? 'bg-[var(--card-surface)] border border-[var(--acc-adaptive)] text-[var(--text-primary)]'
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
                    onClick={() => {
                      setInspect360(false)
                      setLoupeActive(false)
                      setFitMapOpen((f) => !f)
                    }}
                    aria-pressed={fitMapOpen}
                    className={cn(
                      'min-h-[44px] lg:min-h-[32px] whitespace-nowrap inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] relative after:content-[\'\'] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:w-full after:bg-[var(--acc-adaptive)] after:origin-left after:transition-transform after:duration-200 cursor-pointer',
                      fitMapOpen
                        ? 'text-[var(--acc-adaptive)] font-bold after:scale-x-100'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] after:scale-x-0 hover:after:scale-x-100'
                    )}
                  >
                    <span>Fit Map</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="min-h-[44px] lg:min-h-[32px] whitespace-nowrap inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-muted)] hover:text-[var(--text-primary)] relative after:content-[''] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:w-full after:bg-[var(--acc-adaptive)] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Size guide</span>
                  </button>

                  <Link
                    to="/product/$id"
                    params={{ id: activePiece.slug }}
                    className="min-h-[44px] lg:min-h-[32px] whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[var(--text-primary)] hover:text-[var(--acc-adaptive)] relative after:content-[''] after:absolute after:left-0 after:bottom-1 after:h-[2px] after:w-full after:bg-[var(--acc-adaptive)] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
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

      <div className="w-full px-4 sm:px-6 lg:px-10">
        {/* SINGLE MINIMALIST ARCHITECTURAL INK DOCK (Rounded & Tactile) */}
        <div className="mt-4 flex flex-col items-center">
          <div
            role="toolbar"
            aria-label="Centerpiece garment controls"
            className="inline-flex items-center bg-[#13161E] text-[#F4F4F0] border border-[var(--border-strong)] shadow-[0_18px_36px_-8px_rgba(0,0,0,0.35)] rounded-2xl overflow-x-auto max-w-full no-scrollbar"
          >
            <AnimatePresence mode="wait" initial={false}>
              {inspect360 ? (
                <motion.div
                  key="orbit-bar"
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center divide-x divide-[#F4F4F0]/15"
                >
                  <span className="px-3.5 min-h-[44px] inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F4F0] tabular-nums whitespace-nowrap">
                    <Compass className="h-3.5 w-3.5 text-[#2B3BFF]" aria-hidden="true" />
                    <span>{String(normalizeAngle360(orbitYaw)).padStart(3, '0')}&deg;</span>
                  </span>

                  {[
                    { label: 'Front', angle: 0 },
                    { label: 'Side', angle: 90 },
                    { label: 'Spec', angle: 180 },
                    { label: 'Profile', angle: 270 },
                  ].map((preset) => {
                    const isCurrentAngle = Math.abs(normalizeAngle360(orbitYaw) - preset.angle) < 15
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setAutoOrbit(false)
                          setOrbitYaw(preset.angle)
                        }}
                        className={cn(
                          'min-h-[44px] px-3 sm:px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors whitespace-nowrap',
                          isCurrentAngle
                            ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                            : 'text-[#F4F4F0]/75 hover:text-[#F4F4F0] hover:bg-[#F4F4F0]/10'
                        )}
                      >
                        {preset.label}
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    onClick={() => setAutoOrbit((a) => !a)}
                    aria-pressed={autoOrbit}
                    className={cn(
                      'min-h-[44px] px-3.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors whitespace-nowrap',
                      autoOrbit
                        ? 'text-[#2B3BFF]'
                        : 'text-[#F4F4F0]/75 hover:text-[#F4F4F0] hover:bg-[#F4F4F0]/10'
                    )}
                  >
                    {autoOrbit ? (
                      <Pause className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Play className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{autoOrbit ? 'Pause' : 'Auto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggle360(false)}
                    className="min-h-[44px] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] bg-[#F4F4F0] text-[#0A0A0A] hover:bg-[#ECECE6] cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Done
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="showroom-bar"
                  initial={prefersReduced ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center divide-x divide-[#F4F4F0]/15"
                >
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous piece"
                    className="min-h-[42px] px-3.5 inline-flex items-center justify-center text-[#F4F4F0]/80 hover:text-[#F4F4F0] hover:bg-[#F4F4F0]/10 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggle360(true)}
                    className="min-h-[42px] px-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F4F0] hover:bg-[#2B3BFF] cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>360&deg;</span>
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
                      'min-h-[42px] px-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] cursor-pointer transition-colors whitespace-nowrap',
                      loupeActive
                        ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                        : 'text-[#F4F4F0]/85 hover:text-[#F4F4F0] hover:bg-[#F4F4F0]/10'
                    )}
                  >
                    {loupeActive ? (
                      <ZoomOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{loupeActive ? 'Exit Zoom' : 'Zoom'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleRackPack}
                    aria-pressed={rackPacked}
                    className={cn(
                      'min-h-[42px] px-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] cursor-pointer transition-colors whitespace-nowrap',
                      rackPacked
                        ? 'bg-[#2B3BFF] text-[#F4F4F0]'
                        : 'text-[#F4F4F0]/85 hover:text-[#F4F4F0] hover:bg-[#F4F4F0]/10'
                    )}
                  >
                    <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{rackPacked ? 'Hang Rack' : 'Box All'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next piece"
                    className="min-h-[42px] px-3.5 inline-flex items-center justify-center text-[#F4F4F0]/80 hover:text-[#F4F4F0] hover:bg-[#F4F4F0]/10 cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-muted)]">
            <span>Drag stage to scrub rack &bull; Double-click garment for spec tag</span>
            <button
              type="button"
              onClick={() => setCalmMotion((c) => !c)}
              className="underline underline-offset-4 hover:text-[var(--text-primary)] cursor-pointer"
            >
              {calmMotion ? 'Enable Motion' : 'Calm Motion'}
            </button>
          </div>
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
                    'relative block h-2 rounded-full overflow-hidden transition-all duration-150',
                    isDotActive
                      ? isAutoRunwayLive
                        ? 'w-11 bg-[var(--text-primary)]/20'
                        : 'w-9 bg-[#2B3BFF]'
                      : 'w-3 bg-[var(--text-primary)]/25 group-hover/dot:w-5 group-hover/dot:bg-[var(--text-primary)]'
                  )}
                >
                  {isDotActive && isAutoRunwayLive && (
                    <span
                      key={`scrub-${unboxSequence}`}
                      aria-hidden="true"
                      className="rof-scrub-fill absolute inset-0 rounded-full bg-[#2B3BFF]"
                    />
                  )}
                </span>
              </button>
            )
          })}
        </div>

        {/* 3. FIVE COLLECTOR BOX CARDS (Full Width Responsive Row, Soft Rounded 16px Corners) */}
        <div className="mt-8 md:mt-10 mb-14 w-full">
          <div
            aria-label="Collection 01 Five Collector Boxes"
            className="flex md:grid md:grid-cols-5 gap-3.5 md:gap-4 overflow-x-auto pt-10 pb-4 px-1 snap-x snap-mandatory no-scrollbar"
          >
            {pieces.map((piece, idx) => {
              const isActive = idx === activeIndex
              const isRouletteHit = rouletteIdx === idx
              const isHoveredBox = hoveredIdx === idx

              return (
                <motion.button
                  key={piece.id}
                  type="button"
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.35,
                    delay: prefersReduced ? 0 : idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => !isTouch && setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => handleSelectPiece(idx)}
                  whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                  aria-label={`Box ${String(piece.position).padStart(2, '0')}: ${piece.name} (${piece.colour}) - ${formatNairaAria(piece.price)}${isActive ? ' — currently on hanger' : ''}`}
                  aria-pressed={isActive}
                  className={cn(
                    'group relative min-w-[152px] md:min-w-0 shrink-0 snap-start flex flex-col justify-between text-left rounded-2xl transition-all duration-200 cursor-pointer overflow-visible pt-1.5 pb-3.5 px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3BFF]',
                    isActive || isRouletteHit
                      ? 'bg-[#2B3BFF] text-[#F4F4F0] -translate-y-2.5 shadow-[0_18px_36px_-10px_rgba(43,59,255,0.45)] z-10'
                      : 'bg-[var(--card-subtle)]/75 text-[var(--text-primary)] hover:-translate-y-1.5 hover:bg-[var(--card-subtle)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.12)]'
                  )}
                >
                  {/* Large Tee Image Overflowing Past Top Edge (Sinks Inside When Stowed Into Boxes) */}
                  <div className="-mt-8 mb-1.5 h-20 sm:h-24 w-full flex items-center justify-center pointer-events-none">
                    <motion.img
                      src={failedImagePieces[piece.id] ? piece.fallbackImage : piece.image}
                      alt=""
                      loading="lazy"
                      onError={() =>
                        setFailedImagePieces((prev) =>
                          prev[piece.id] ? prev : { ...prev, [piece.id]: true }
                        )
                      }
                      animate={{
                        y: rackPacked ? (isHoveredBox ? -12 : 4) : isActive && !isRouletteHit ? -2 : isHoveredBox ? -8 : 0,
                        rotateZ: isHoveredBox ? 3 : 0,
                        scale: rackPacked ? (isHoveredBox ? 1.04 : 0.94) : isActive ? 0.92 : isHoveredBox ? 1.08 : 1,
                        opacity: rackPacked ? 1 : isActive ? 0.45 : 1,
                      }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      style={{
                        filter: 'drop-shadow(0 10px 14px rgba(10, 10, 10, 0.28))',
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Mono Index Label + Rack Status Pill + Swatch */}
                  <div className="flex items-center justify-between gap-1.5 text-xs font-mono uppercase tracking-[0.1em]">
                    <span
                      className={cn(
                        'font-bold transition-colors',
                        isActive || isRouletteHit
                          ? 'text-[#F4F4F0]'
                          : 'text-[var(--text-muted)] group-hover:text-[var(--acc-adaptive)]'
                      )}
                    >
                      BOX {String(piece.position).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'text-[9px] font-bold px-1.5 py-0.5 rounded-md tracking-[0.08em] transition-colors',
                          rackPacked
                            ? 'bg-[var(--card-subtle)] text-[var(--text-primary)] group-hover:bg-[#2B3BFF] group-hover:text-[#F4F4F0]'
                            : isActive
                            ? 'bg-[#F4F4F0]/20 text-[#F4F4F0]'
                            : 'bg-[var(--card-subtle)] text-[var(--text-muted)] group-hover:text-[#2B3BFF]'
                        )}
                      >
                        {rackPacked ? 'IN BOX ↑' : isActive ? 'ON RACK' : 'HANG ↑'}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2.5 w-2.5 rounded-full shrink-0 border border-[var(--border-strong)]',
                          isActive || isRouletteHit ? 'ring-1 ring-[#F4F4F0]' : ''
                        )}
                        style={{ backgroundColor: piece.swatch }}
                      />
                    </div>
                  </div>

                  {/* Name & Price on Clean Unclipped Row */}
                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <span
                      className={cn(
                        'font-display text-[13px] font-semibold leading-tight transition-colors',
                        isActive || isRouletteHit
                          ? 'text-[#F4F4F0]'
                          : 'text-[var(--text-primary)] group-hover:text-[var(--acc-adaptive)]'
                      )}
                    >
                      {piece.shortTitle}
                    </span>
                    <span
                      className={cn(
                        'font-sans text-[13px] font-extrabold shrink-0 leading-tight',
                        isActive || isRouletteHit ? 'text-[#F4F4F0]' : 'text-[var(--text-primary)]'
                      )}
                    >
                      {formatNaira(piece.price)}
                    </span>
                  </div>

                  {/* Shared Magnetic Underline Gliding Across Active Box */}
                  {isActive && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'collectorActiveUnderline'}
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="mt-2.5 block h-[2px] w-full rounded-full bg-[#F4F4F0]/85"
                    />
                  )}
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* 4. ACTION LINKS & CONVERSION CTAs */}
        <div className="mt-6 pb-16 flex flex-col items-center">
          <AnimatePresence>
            {drawnPiece && (
              <motion.div
                role="status"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                className="mb-4 inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 bg-[var(--card-surface)] border border-[var(--border-soft)] rounded-xl text-xs font-mono text-[var(--text-primary)] shadow-md"
              >
                <span className="uppercase text-[var(--acc-adaptive)] font-bold">UNBOXED:</span>
                <span className="font-bold">
                  {drawnPiece.name} ({drawnPiece.colour}) &mdash; {formatNaira(drawnPiece.price)}
                </span>
                <Link
                  to="/product/$id"
                  params={{ id: drawnPiece.slug }}
                  className="font-bold text-[var(--text-primary)] underline underline-offset-4 inline-flex items-center gap-1"
                >
                  <span>VIEW PIECE</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secondary Text Controls with Icon + Left-to-Right Growing Underline on Hover */}
          <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-10">
            <button
              type="button"
              onClick={handleShuffle}
              aria-label="Shuffle rail pieces"
              className="min-h-[44px] px-1 inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[var(--text-primary)] cursor-pointer relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[var(--acc-adaptive)] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              <motion.span
                animate={prefersReduced ? undefined : { rotate: shuffleSpins * 180 }}
                transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                className="inline-flex"
              >
                <Shuffle className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
              </motion.span>
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              onClick={handleDrawPiece}
              className="min-h-[44px] px-1 inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.1em] text-[var(--text-primary)] cursor-pointer relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[var(--acc-adaptive)] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              <Layers className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
              <span>Draw a Piece</span>
            </button>
          </div>

          {/* Primary CTA + Secondary Brand Story */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto">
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
              className="min-h-[44px] inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.12em] text-[var(--text-primary)] relative after:content-[''] after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-full after:bg-[var(--acc-adaptive)] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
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
    </MotionConfig>
  )
}
