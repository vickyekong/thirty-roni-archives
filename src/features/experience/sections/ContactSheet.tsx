import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { signMedia } from '@/lib/media'
import { dateWrittenOnFile, publicPath, useExperience, type ResolvedMedia } from '../data'
import { SectionHeader } from '../ui'

const WATCH_MS = 4500

/** Photographs and videos gathered for her that have not been given a story. */
export function ContactSheet() {
  const { data, thumbs } = useExperience()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState<number | null>(null)
  const [watching, setWatching] = useState(false)
  const [direction, setDirection] = useState(1)
  const items = useMemo(
    () =>
      data.loosePhotoIds.flatMap((id) => {
        const row = data.media[id]
        if (!row || (row.kind !== 'image' && row.kind !== 'video')) return []
        return [{ ...row, url: row.kind === 'image' ? (thumbs[id] ?? '') : '' }]
      }),
    [data.loosePhotoIds, data.media, thumbs],
  )
  const groups = useMemo(() => groupByYear(items), [items])
  const setWatchingTo = useCallback((next: boolean) => setWatching(next), [])

  const go = useCallback(
    (step: number) => {
      setIndex((current) => {
        if (current === null) return current
        const next = current + step
        if (next < 0 || next >= items.length) return current
        setDirection(step < 0 ? -1 : 1)
        return next
      })
    },
    [items.length],
  )

  useEffect(() => {
    if (index === null || !watching) return
    const item = items[index]
    if (!item || item.kind === 'video') return
    if (index >= items.length - 1) {
      setWatching(false)
      return
    }
    const timer = window.setTimeout(() => go(1), WATCH_MS)
    return () => window.clearTimeout(timer)
  }, [go, index, items, watching])

  if (data.loosePhotoIds.length === 0) return null
  const openAt = (next: number, watch: boolean) => {
    setDirection(1)
    setWatching(watch)
    setIndex(next)
  }

  return (
    <section id="photographs" aria-labelledby="photographs-title" className="px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          id="photographs-title"
          eyebrow="Gathered, not yet told"
          title="The photographs"
          intro="From the newest to the oldest. Open one and slide through them, or let them play."
        />
        {items.length > 1 && (
          <div className="mb-12 flex justify-center">
            <button
              type="button"
              onClick={() => openAt(0, true)}
              className="min-h-11 cursor-pointer rounded-full border border-gold/40 px-6 text-xs tracking-[0.22em] text-gold-bright uppercase hover:border-gold"
            >
              Watch them
            </button>
          </div>
        )}
        {items.length === 0 ? (
          <p className="text-ivory/60">The photographs are being gathered.</p>
        ) : (
          <div className="flex flex-col gap-16">
            {groups.map((group) => (
              <section key={group.label} aria-label={group.label} className="[contain-intrinsic-size:auto_32rem] [content-visibility:auto]">
                <h3 className="display mb-6 text-5xl text-gold-bright tabular-nums sm:text-6xl">{group.label}</h3>
                <ul className="grid auto-rows-[7.5rem] grid-cols-2 gap-2 sm:auto-rows-[9.5rem] sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
                  {group.items.map(({ item, index: at }, slot) => (
                    <li key={item.id} className={cn('relative', spanFor(slot, group.items.length))}>
                      <button
                        type="button"
                        onClick={() => openAt(at, false)}
                        aria-label={`${labelFor(item)}. Open larger`}
                        className="absolute inset-0 cursor-zoom-in overflow-hidden bg-midnight-raised"
                      >
                        <Frame item={item} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
      <Reel
        items={items}
        index={index}
        watching={watching}
        direction={direction}
        reduce={Boolean(reduce)}
        onClose={() => {
          setWatching(false)
          setIndex(null)
        }}
        onStep={go}
        onWatch={setWatchingTo}
      />
    </section>
  )
}

function groupByYear(items: ResolvedMedia[]) {
  const groups: { label: string; items: { item: ResolvedMedia; index: number }[] }[] = []
  items.forEach((item, index) => {
    const date = dateWrittenOnFile(item.original_filename)
    const label = date ? date.slice(0, 4) : 'Without a year'
    const entry = { item, index }
    const last = groups[groups.length - 1]
    if (last?.label === label) last.items.push(entry)
    else groups.push({ label, items: [entry] })
  })
  return groups
}

function spanFor(index: number, count: number) {
  if (count < 3) return ''
  const slot = index % 8
  if (slot === 0) return 'col-span-2 row-span-2'
  if (slot === 5) return 'col-span-2'
  return ''
}

function labelFor(item: ResolvedMedia) {
  if (item.kind === 'video') return item.caption || item.alt_text || 'Video'
  return item.caption || item.alt_text || 'Photograph'
}

function Frame({ item }: { item: ResolvedMedia }) {
  if (item.kind === 'video') {
    return (
      <span className="absolute inset-0 grid place-items-center bg-midnight">
        <span className="rounded-full bg-midnight/80 px-3 py-1 text-[0.625rem] tracking-[0.18em] text-ivory uppercase">Play</span>
      </span>
    )
  }
  if (!item.url) return null
  return (
    <img
      src={item.url}
      alt=""
      width={item.width ?? undefined}
      height={item.height ?? undefined}
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      className="h-full w-full object-cover"
    />
  )
}

function Reel({
  items,
  index,
  watching,
  direction,
  reduce,
  onClose,
  onStep,
  onWatch,
}: {
  items: ResolvedMedia[]
  index: number | null
  watching: boolean
  direction: number
  reduce: boolean
  onClose: () => void
  onStep: (step: number) => void
  onWatch: (next: boolean) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const titleId = useId()
  const item = index === null ? null : items[index]
  const open = index !== null
  const startX = useRef<number | null>(null)
  const [views, setViews] = useState<Record<string, string>>({})
  const viewUrl = item ? (views[item.id] ?? '') : ''

  useEffect(() => {
    if (!item || views[item.id]) return
    let active = true
    const opened = item
    void signMedia([{ id: opened.id, bucket: opened.bucket, storage_path: publicPath(opened, 'view') }]).then((signed) => {
      const url = signed[opened.id]
      if (active && url) setViews((prev) => (prev[opened.id] ? prev : { ...prev, [opened.id]: url }))
    })
    return () => {
      active = false
    }
  }, [item, views])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!open) {
      if (dialog.open) dialog.close()
      document.documentElement.style.overflow = ''
      return
    }
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!dialog.open) dialog.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      opener?.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (index === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') onStep(1)
      if (event.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, onStep])

  useEffect(() => {
    const video = videoRef.current
    if (!video || item?.kind !== 'video' || !watching) return
    video.muted = true
    const onVolume = () => {
      if (!video.muted) onWatch(false)
    }
    video.addEventListener('volumechange', onVolume)
    void video.play().catch(() => undefined)
    return () => video.removeEventListener('volumechange', onVolume)
  }, [item, onWatch, watching])

  const date = dateWrittenOnFile(item?.original_filename)
  const atEnd = index !== null && index >= items.length - 1
  const atStart = index === 0

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-0 h-dvh max-h-none w-dvw max-w-none bg-black p-0 text-ivory backdrop:bg-black"
    >
      {item && index !== null && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8">
            <p id={titleId} className="font-serif text-lg text-gold-bright tabular-nums">
              <span>{date ? date.slice(0, 4) : 'Without a year'}</span>
              <span className="ml-3 text-sm tracking-[0.18em] text-ivory/60 uppercase">{`, ${index + 1} of ${items.length}`}</span>
            </p>
            <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-full px-4 text-xs tracking-[0.2em] uppercase opacity-70 hover:opacity-100">
              Close
            </button>
          </div>
          <div
            className="relative min-h-0 flex-1"
            onPointerDown={(event) => {
              if (event.target instanceof Element && event.target.closest('button, video')) return
              startX.current = event.clientX
            }}
            onPointerUp={(event) => {
              if (startX.current === null) return
              const delta = event.clientX - startX.current
              startX.current = null
              if (delta > 48) onStep(-1)
              else if (delta < -48) onStep(1)
            }}
          >
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: reduce ? 0 : direction * 56 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full items-center justify-center px-4 sm:px-16"
            >
              {item.kind === 'video' ? (
                viewUrl ? (
                  <video
                    ref={videoRef}
                    key={item.id}
                    controls
                    playsInline
                    preload="metadata"
                    muted={watching}
                    src={viewUrl}
                    aria-label={labelFor(item)}
                    className="max-h-[72dvh] w-full bg-black"
                    onEnded={() => {
                      if (!watching) return
                      if (atEnd) onWatch(false)
                      else onStep(1)
                    }}
                  />
                ) : (
                  <p className="text-sm tracking-[0.16em] text-ivory/60 uppercase">Opening</p>
                )
              ) : (
                <img src={viewUrl || item.url} alt={item.alt_text ?? ''} className="max-h-[72dvh] w-auto max-w-full object-contain" />
              )}
            </motion.div>
          </div>
          <div className="flex flex-col items-center gap-3 px-4 pt-2 pb-6 sm:px-8">
            {(item.caption || item.kind === 'video') && (
              <p className="max-w-xl text-center font-serif text-ivory/75 italic">{item.kind === 'video' && !item.caption ? 'Press play to hear it.' : item.caption}</p>
            )}
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => onStep(-1)} disabled={atStart} className="min-h-11 cursor-pointer rounded-full border border-ivory/20 px-5 text-xs tracking-[0.18em] uppercase disabled:cursor-default disabled:opacity-30">
                Previous
              </button>
              <button
                type="button"
                onClick={() => {
                  if (watching) videoRef.current?.pause()
                  onWatch(!watching)
                }}
                aria-pressed={watching}
                className="min-h-11 cursor-pointer rounded-full border border-gold/50 px-5 text-xs tracking-[0.18em] text-gold-bright uppercase"
              >
                {watching ? 'Pause' : 'Watch'}
              </button>
              <button type="button" onClick={() => onStep(1)} disabled={atEnd} className="min-h-11 cursor-pointer rounded-full border border-ivory/20 px-5 text-xs tracking-[0.18em] uppercase disabled:cursor-default disabled:opacity-30">
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
