import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { gsap } from '@/lib/gsap'
import { useArchive } from '../archive-context'
import { useExperience, useMedia, type Chapter, type Memory, type Milestone, type ResolvedMedia } from '../data'
import { Dialog, Photo, PreviewEmpty, SectionHeader, SourceTag } from '../ui'
import { ChapterOne } from './ChapterOne'

const TINTS: Record<Chapter['key'], string> = {
  beginning: 'rgba(198,166,107,0.10)',
  becoming: 'rgba(87,44,61,0.35)',
  finding_her_way: 'rgba(61,31,43,0.45)',
  thirty: 'rgba(216,189,134,0.14)',
}

function MilestoneItem({ m, memories, onOpen }: { m: Milestone; memories: Memory[]; onOpen: (photo: ResolvedMedia) => void }) {
  const media = useMedia()
  const { openMemory } = useArchive()
  const featured = media(m.featuredId)
  const photos = [featured, ...m.photoIds.map(media)].filter((x): x is ResolvedMedia => x !== null && x.kind === 'image')
  const seen = new Set<string>()
  const frames = photos.filter((photo) => (seen.has(photo.id) ? false : (seen.add(photo.id), true)))
  const linked = m.memoryIds.map((id) => memories.find((x) => x.id === id)).filter((x): x is Memory => Boolean(x))

  return (
    <li className="tl-item relative pb-20 last:pb-0">
      <span aria-hidden="true" className="absolute top-4 -left-[2.3rem] size-2.5 rounded-full bg-gold shadow-[0_0_18px_rgba(216,189,134,0.8)]" />
      <p className="tl-year display text-6xl text-gold-bright tabular-nums sm:text-7xl">{m.year}</p>
      {m.age !== null && <p className="mt-1 text-xs tracking-[0.3em] text-grey uppercase">Age {m.age}</p>}
      <h4 className="mt-4 font-serif text-3xl text-ivory">{m.title}</h4>
      {m.description && <p className="mt-3 max-w-prose leading-relaxed whitespace-pre-line text-ivory/75">{m.description}</p>}
      <SourceTag source={m.source} edit={`/admin/timeline?edit=${m.id}`} className="mt-4 max-w-prose" />
      {frames.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {frames.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onOpen(p)}
                aria-label={`${p.caption || p.alt_text || 'Photograph'}. Open larger`}
                className="block w-full cursor-zoom-in border border-gold/40 bg-[#1a191e] p-2 text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]"
              >
                <Photo media={p} className="aspect-[3/4]" />
                {p.caption && <span className="mt-2 block px-1 font-serif text-sm text-ivory/70 italic">{p.caption}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {linked.length > 0 && (
        <div className="mt-6">
          <p className="text-xs tracking-[0.25em] text-grey uppercase">Remembered by</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {linked.map((mem) => (
              <li key={mem.id}>
                <button
                  type="button"
                  onClick={() => openMemory(mem.id)}
                  className="min-h-11 cursor-pointer rounded-full border border-gold/30 px-4 text-sm text-ivory/90 transition-colors hover:border-gold hover:text-gold-bright"
                >
                  {mem.title}
                  {mem.attribution && <span className="text-grey"> · {mem.attribution}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}

function ChapterBlock({ chapter, milestones, memories }: { chapter: Chapter; milestones: Milestone[]; memories: Memory[] }) {
  const { data } = useExperience()
  const media = useMedia()
  const { openMemory } = useArchive()
  const [open, setOpen] = useState<ResolvedMedia | null>(null)
  const chapterMemories = memories.filter((m) => m.chapter === chapter.key)
  const unlinked = chapterMemories.filter((m) => !milestones.some((ms) => ms.memoryIds.includes(m.id)))
  const onTimeline = new Set(milestones.flatMap((m) => [m.featuredId, ...m.photoIds]).filter((id): id is string => Boolean(id)))
  const photos = (data.chapterPhotos[chapter.key] ?? []).flatMap((id) => {
    const photo = media(id)
    return photo && !onTimeline.has(photo.id) ? [photo] : []
  })
  const empty = milestones.length === 0 && chapterMemories.length === 0 && photos.length === 0

  return (
    <article
      id={`chapter-${chapter.key}`}
      aria-labelledby={`chapter-${chapter.key}-title`}
      className="tl-chapter relative py-24 sm:py-32"
      style={{ background: `radial-gradient(70% 60% at 20% 30%, ${TINTS[chapter.key]}, transparent 70%)` }}
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-20">
        <div className="self-start md:sticky md:top-28">
          <p className="eyebrow">{chapter.kicker}</p>
          <h3 id={`chapter-${chapter.key}-title`} className="display mt-5 text-5xl text-ivory sm:text-6xl">
            {chapter.title}
          </h3>
          <p className="mt-5 font-serif text-2xl text-gold tabular-nums">{chapter.period}</p>
          {chapter.description && (
            <div className="mt-8 flex max-w-md flex-col gap-4">
              {chapter.description
                .split(/\n\s*\n/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph, index, all) => (
                  <p
                    key={index}
                    className={cn(
                      'leading-relaxed',
                      index === all.length - 1 && all.length > 1 ? 'font-serif text-2xl text-gold-bright italic' : 'text-lg text-ivory/75',
                    )}
                  >
                    {paragraph}
                  </p>
                ))}
            </div>
          )}
        </div>
        <div>
          {milestones.length > 0 && (
            <div className="relative mb-16 pl-9">
              <span aria-hidden="true" className="absolute top-0 left-0 h-full w-px bg-ivory/10" />
              <span aria-hidden="true" className="tl-line absolute top-0 left-0 h-full w-px origin-top bg-gradient-to-b from-gold-bright to-gold/40" />
              <ol>
                {milestones.map((m) => (
                  <MilestoneItem key={m.id} m={m} memories={data.memories} onOpen={setOpen} />
                ))}
              </ol>
            </div>
          )}
          {photos.length > 0 && (
            <ul className="grid gap-6 sm:grid-cols-2">
              {photos.map((photo, index) => (
                <li key={photo.id} className={index % 2 ? 'sm:mt-10' : undefined}>
                  <button
                    type="button"
                    onClick={() => setOpen(photo)}
                    aria-label={`${photo.alt_text ?? 'Photograph'}. Open larger`}
                    className="block w-full cursor-zoom-in border border-gold/40 bg-[#1a191e] p-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]"
                  >
                    <Photo media={photo} className="aspect-[3/4]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {chapter.key === 'finding_her_way' && (
            <p className="mt-10">
              <a href="#photographs" className="text-xs tracking-[0.22em] text-gold uppercase underline-offset-4 hover:text-gold-bright hover:underline">
                The photographs still without a story
              </a>
            </p>
          )}
          <Dialog open={open !== null} onClose={() => setOpen(null)} title={open?.caption || open?.alt_text || 'Photograph'}>
            {open && <Photo media={open} eager className="max-h-[70dvh] object-contain" />}
          </Dialog>
          {empty ? (
            <PreviewEmpty to="/admin/timeline">
              No published milestones or memories in {chapter.kicker.split('—')[1]?.trim() ?? 'this chapter'} yet. Approved memories and
              milestones will appear here.
            </PreviewEmpty>
          ) : (
            <>
              {unlinked.length > 0 && (
                <div className={milestones.length > 0 ? 'mt-16' : undefined}>
                  <p className="eyebrow">Memories from this chapter</p>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {unlinked.map((mem) => (
                      <li key={mem.id} className="tl-item">
                        <button
                          type="button"
                          onClick={() => openMemory(mem.id)}
                          className="block min-h-11 w-full cursor-pointer rounded-2xl border border-ivory/10 p-5 text-left transition-colors hover:border-gold/50"
                        >
                          <span className="block font-serif text-xl text-ivory">{mem.title}</span>
                          {(mem.year || mem.attribution) && (
                            <span className="mt-1 block text-sm text-grey">
                              {[mem.year && `${mem.approximate ? 'c. ' : ''}${mem.year}`, mem.attribution].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export function Timeline() {
  const { data, preview } = useExperience()
  const root = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()

  // Chapter One always opens the timeline: its editorial introduction stands even before memories arrive.
  const visible = data.chapters.filter(
    (c) =>
      c.key === 'beginning' ||
      Boolean(c.description) ||
      preview ||
      data.milestones.some((m) => m.chapter === c.key) ||
      data.memories.some((m) => m.chapter === c.key) ||
      (data.chapterPhotos[c.key]?.length ?? 0) > 0,
  )

  useLayoutEffect(() => {
    if (reduce || !root.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.tl-line').forEach((line) => {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: line.parentElement, start: 'top 70%', end: 'bottom 70%', scrub: 0.6 } },
        )
      })
      gsap.utils.toArray<HTMLElement>('.tl-item').forEach((item) => {
        gsap.from(item, { opacity: 0, y: 48, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray<HTMLElement>('.tl-year').forEach((year) => {
        gsap.fromTo(year, { yPercent: 18 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: year, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, root)
    return () => ctx.revert()
  }, [reduce, visible.length])

  if (visible.length === 0) return null

  return (
    <section ref={root} id="timeline" aria-labelledby="timeline-title" className="relative pt-28">
      <div className="px-6">
        <SectionHeader
          id="timeline-title"
          eyebrow="Thirty years"
          title="The Timeline"
          intro="Four chapters, from the beginning to the next one."
        />
      </div>
      {visible.map((c) =>
        c.key === 'beginning' ? (
          <ChapterOne key={c.key} chapter={c} milestones={data.milestones.filter((m) => m.chapter === c.key)} />
        ) : (
          <ChapterBlock key={c.key} chapter={c} milestones={data.milestones.filter((m) => m.chapter === c.key)} memories={data.memories} />
        ),
      )}
    </section>
  )
}
