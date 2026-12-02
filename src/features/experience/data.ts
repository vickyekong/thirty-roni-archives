import { createContext, use, useCallback, useEffect, useState } from 'react'
import { signMedia, type MediaRef } from '@/lib/media'
import { supabase } from '@/lib/supabase'
import {
  DEFAULT_CHAPTER_ONE,
  DEFAULT_FINALE,
  DEFAULT_MUSIC,
  DEFAULT_OPENING,
  DEFAULT_TIMES,
  parseEditorial,
  timesHasStories,
  type ChapterOneContent,
  type FinaleContent,
  type MusicContent,
  type OpeningContent,
  type TimesContent,
} from './editorial'

export type ChapterKey = 'beginning' | 'becoming' | 'finding_her_way' | 'thirty'

export type ExpMedia = MediaRef & {
  kind: 'image' | 'video' | 'audio' | 'document'
  mime_type: string
  alt_text: string | null
  caption: string | null
  transcript: string | null
  width: number | null
  height: number | null
  /** Smaller copy for chapters and the full-screen view. The original stays at storage_path. */
  display_path?: string | null
  /** Small copy for the picture grid. */
  thumb_path?: string | null
  original_filename?: string | null
  created_at?: string
}

/** A date the file was given, written as YYYY-MM-DD in its name. Nothing is guessed. */
export function dateWrittenOnFile(filename: string | null | undefined): string | null {
  const match = filename?.match(/(?:^|\/)((?:19|20)\d{2})-(\d{2})-(\d{2})(?!\d)/)
  if (!match) return null
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return `${match[1]}-${match[2]}-${match[3]}`
}

/** Newest dated file first. Files with no date follow, newest added first. */
function byNewestFirst(a: ExpMedia, b: ExpMedia) {
  const ad = dateWrittenOnFile(a.original_filename)
  const bd = dateWrittenOnFile(b.original_filename)
  if (ad && bd && ad !== bd) return ad < bd ? 1 : -1
  if (ad && !bd) return -1
  if (!ad && bd) return 1
  if (ad && bd) return (a.original_filename ?? '').localeCompare(b.original_filename ?? '')
  return (b.created_at ?? '').localeCompare(a.created_at ?? '')
}

/** Where an item came from. Only loaded for curators, to label the preview. */
export type Source = {
  sample: boolean
  contributor: string | null
  relationship: string | null
  contributionId: string | null
}

export type Chapter = {
  key: ChapterKey
  kicker: string
  title: string
  period: string
  description: string | null
  startYear: number
  endYear: number
}

export type Milestone = {
  id: string
  chapter: ChapterKey
  year: number
  age: number | null
  title: string
  description: string | null
  featuredId: string | null
  photoIds: string[]
  memoryIds: string[]
  source?: Source
}

export type Memory = {
  id: string
  title: string
  story: string | null
  caption: string | null
  year: number | null
  approximate: boolean
  chapter: ChapterKey | null
  category: string | null
  attribution: string | null
  featured: boolean
  mediaIds: string[]
  contributorId: string | null
  source?: Source
}

export type Person = {
  id: string
  contributorId: string
  name: string
  relationship: string | null
  message: string | null
  tone: string | null
  portraitId: string | null
  voiceId: string | null
  videoId: string | null
  source?: Source
}

export type Wish = { id: string; author: string | null; message: string; star: number | null; final: boolean; source?: Source }

export type Letter = {
  id: string
  author: string | null
  salutation: string | null
  body: string
  voiceId: string | null
  photoId: string | null
  featured: boolean
  contributorId: string | null
  source?: Source
}

export type Experience = {
  chapters: Chapter[]
  milestones: Milestone[]
  memories: Memory[]
  people: Person[]
  wishes: Wish[]
  letters: Letter[]
  opening: OpeningContent
  finale: FinaleContent
  /** Null when the Roni Times is unpublished or has nothing written in it. */
  times: TimesContent | null
  music: MusicContent | null
  chapterOne: ChapterOneContent
  /** Curators preview Chapter One's saved-but-unpublished arrangement; everyone else gets the published one or the defaults. */
  chapterOneDraft: boolean
  /** Photographs placed in a chapter before it has memories. Keys match `chapter_<chapter key>`. */
  chapterPhotos: Partial<Record<Chapter['key'], string[]>>
  /** Published photographs that have not been placed in a chapter, the countdown, or a story. */
  loosePhotoIds: string[]
  media: Record<string, ExpMedia>
  /** Editorial slots currently filled with sample copy (curators only). */
  sampleEditorial: string[]
}

/** Presentation copy from the brief. Used when a chapter row has not been published. */
export const CHAPTER_DEFAULTS: Chapter[] = [
  { key: 'beginning', kicker: 'Chapter One — The Beginning', title: 'Before the world knew her name.', period: '1996–2005', description: null, startYear: 1996, endYear: 2005 },
  {
    key: 'becoming',
    kicker: 'Chapter Two — The Becoming',
    title: 'Somewhere between dreams and discoveries.',
    period: '2006–2015',
    description:
      'Between the little girl and the woman, there were years of growing. Dreams and discoveries.\n\nShe was already on her way.',
    startYear: 2006,
    endYear: 2015,
  },
  {
    key: 'finding_her_way',
    kicker: 'Chapter Three — Finding Her Way',
    title: 'The woman she became.',
    period: '2016–2025',
    description:
      'These were the years she stepped further into her own life. Friendships, moments worth keeping, and the person she was still becoming.\n\nAnd still, she was becoming.',
    startYear: 2016,
    endYear: 2025,
  },
  {
    key: 'thirty',
    kicker: 'Chapter Four — Thirty',
    title: 'The next chapter begins.',
    period: '2026',
    description:
      'Thirty is not a finish line. It is the first page of everything still ahead.\n\nThe years behind her are gathered in these pages. The years ahead are still being written.\n\nHere, thirty begins.',
    startYear: 2026,
    endYear: 2026,
  },
]

export const MEMORY_CATEGORIES = [
  { value: 'childhood', label: 'Childhood' },
  { value: 'family', label: 'Family' },
  { value: 'friendship', label: 'Friendship' },
  { value: 'funny', label: 'Funny moments' },
  { value: 'milestone', label: 'Milestones' },
  { value: 'travel', label: 'Travel & adventures' },
  { value: 'celebration', label: 'Celebrations' },
  { value: 'reflection', label: 'Reflections' },
] as const

export const categoryLabel = (value: string) => MEMORY_CATEGORIES.find((c) => c.value === value)?.label ?? value

const MEDIA_COLUMNS =
  'id, bucket, storage_path, display_path, thumb_path, kind, mime_type, alt_text, caption, transcript, width, height'

/** The file a visitor should be given. Photographs use the smaller copy when one exists. */
export function publicPath(item: ExpMedia, which: 'view' | 'thumb' = 'view') {
  if (item.kind !== 'image') return item.storage_path
  if (which === 'thumb') return item.thumb_path || item.display_path || item.storage_path
  return item.display_path || item.storage_path
}

function publicRef(item: ExpMedia, which: 'view' | 'thumb'): MediaRef {
  return { id: item.id, bucket: item.bucket, storage_path: publicPath(item, which) }
}
const bySort = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order

/**
 * Published + verified only, so a curator's preview shows exactly what Roni will see.
 * `draftIds` (curators only) may be unpublished: they belong to a draft the curator is previewing.
 */
async function loadMedia(ids: string[], draftIds: string[] = []) {
  const out: Record<string, ExpMedia> = {}
  const batches: [string[], boolean][] = [
    [[...new Set(ids)], true],
    [[...new Set(draftIds)].filter((id) => !ids.includes(id)), false],
  ]
  for (const [unique, publishedOnly] of batches) {
    for (let i = 0; i < unique.length; i += 100) {
      let query = supabase.from('media_assets').select(MEDIA_COLUMNS).in('id', unique.slice(i, i + 100)).eq('status', 'verified')
      if (publishedOnly) query = query.eq('is_published', true)
      const { data, error } = await query
      if (error) throw error
      for (const m of (data ?? []) as ExpMedia[]) out[m.id] = m
    }
  }
  return out
}

type SourceRow = { is_sample: boolean; contribution_id?: string | null; contributor_id?: string | null }
type ContributorName = { full_name: string; relationship: string | null }

const HER_EXCELLENCY_ID = 'f249cb7e-85d0-41fc-be2a-42797c6b01d6'
const FEDERAL_GOVERNMENT_ID = '8b147098-88d4-42a9-8960-613255c73449'
const DASSIE_ID = '0c011cbe-9ba6-4ce8-9ed6-f5675a73f49a'
const OKPE_ID = 'f3e68dd3-4fc3-4450-83d7-13c392fd781a'
const PREVIOUS_MUM_MESSAGE = `Happy 30th birthday, Veronica!
Watching you grow into the strong, kind woman you are today is my greatest pride.
Thirty isn't a deadline-it's a launchpad, and your best chapters are just beginning.
Step into this new decade with confidence, knowing I am always in your corner.
With all my love,
Mum`
const MUM_MESSAGE = `So this is 30 already! 💃💃💃. When it comes to you I can never lack words to describe you. From conception to delivery, I had the easiest labour ever because my angel 😇 was already thinking 🤔 of not stressing me from the womb.😂. You can be so coordinated I would wonder who's the senior amongst us. I think 🤔 you became the senior in everything even before you were conceived. The way you will lay your tiny fingers on my tommy and pay for your siblings to come out sound and okay. The way you will run around, most times unnoticed because you were so tiny, picking things up and putting them back in their original positions. I would watch you secretly smiling 😃 😊 to myself and thinking this one is already becoming a woman before her tiny legs can even carry her. When your brother came along, you loved to sit and watch me bath him bringing everything I would need and placing them in the other of preference I would need them in the process. I wish phones were in existence then 😕. Now you are already 30 and I'm wondering 🤔 how the years went by so fast. You are a daughter that would make every woman proud to be called a mother. In every way, you have become a second version of me I'm so grateful are my own daughter. I love you beyond the true meaning behind the word itself. You will keep getting better in all that you do and become going forward. As you have touched everyone's life in one way or the other, I pray you never get hurt in this life or next. (If there's one) 😂`

/** Keeps the published cards correct until migration 20261202113000 is applied. */
function correctFamilyCards(people: Person[]): Person[] {
  const corrected = people.map((person) => {
    if (person.id === HER_EXCELLENCY_ID && person.message === PREVIOUS_MUM_MESSAGE) return { ...person, message: MUM_MESSAGE }
    if (person.id === FEDERAL_GOVERNMENT_ID && person.message) return { ...person, message: person.message.replace('Adiah Udo', 'Adiaha Udo') }
    if (person.id === DASSIE_ID && person.message) {
      return { ...person, message: person.message.replaceAll('titagaggg', 'tittaaaa').replaceAll('titaggag', 'tittaaaa') }
    }
    return person
  })
  const okpe = corrected.findIndex((person) => person.id === OKPE_ID)
  const dassie = corrected.findIndex((person) => person.id === DASSIE_ID)
  if (okpe > dassie && dassie >= 0) {
    const [brother] = corrected.splice(okpe, 1)
    if (brother) corrected.splice(dassie, 0, brother)
  }
  return corrected
}

/**
 * Loads the published Original Thirty. Row-level security already limits what each viewer
 * may read; the explicit `is_published` filters keep a curator's preview identical to
 * Roni's view, because curators can read drafts too.
 *
 * `curator` adds clearly labelled sample content and where each item came from. Samples are
 * also hidden from everyone else by row-level security.
 */
export async function loadExperience({ curator = false }: { curator?: boolean } = {}): Promise<Experience> {
  const { data: collection, error: collectionError } = await supabase
    .from('archive_collections')
    .select('id')
    .eq('kind', 'original_thirty')
    .single()
  if (collectionError || !collection) throw collectionError ?? new Error('Archive not found')
  const cid = collection.id as string

  const samples = curator ? [true, false] : [false]

  const [chapters, milestones, memories, people, wishes, letters, content, chapterOneRow] = await Promise.all([
    supabase.from('chapters').select('key, kicker, title, period_label, description, start_year, end_year, sort_order').eq('is_published', true),
    supabase
      .from('timeline_milestones')
      .select('id, chapter, year, age, title, description, featured_media_id, sort_order, is_sample, milestone_media(media_id, sort_order), milestone_memories(memory_id, sort_order)')
      .eq('collection_id', cid)
      .eq('is_published', true)
      .in('is_sample', samples)
      .order('year')
      .order('sort_order'),
    supabase
      .from('memories')
      .select('id, title, story, caption, year, date_precision, chapter, category, attribution, is_featured, sort_order, is_sample, contribution_id, contributor_id, memory_media(media_id, sort_order)')
      .eq('collection_id', cid)
      .eq('is_published', true)
      .in('is_sample', samples)
      .order('sort_order')
      .order('year', { nullsFirst: false }),
    supabase
      .from('contributor_profiles')
      .select('id, display_name, relationship_label, message, tone, portrait_media_id, voice_media_id, video_media_id, is_sample, contributor_id')
      .eq('is_published', true)
      .in('is_sample', samples)
      .order('sort_order'),
    supabase
      .from('birthday_wishes')
      .select('id, author_display, message, star_index, is_final_star, is_sample, contribution_id, contributor_id')
      .eq('collection_id', cid)
      .eq('is_published', true)
      .in('is_sample', samples)
      .order('star_index', { nullsFirst: false }),
    supabase
      .from('letters')
      .select('id, author_display, salutation, body, voice_media_id, photo_media_id, is_featured, sort_order, is_sample, contribution_id, contributor_id')
      .eq('collection_id', cid)
      .eq('is_published', true)
      .in('is_sample', samples)
      .order('sort_order'),
    supabase.from('experience_content').select('key, content, is_sample').eq('is_published', true).in('is_sample', samples),
    curator
      ? supabase.from('experience_content').select('content, is_published').eq('key', 'chapter_one').maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ])
  for (const r of [chapters, milestones, memories, people, wishes, letters, content, chapterOneRow]) if (r.error) throw r.error

  // Contributors' real names (they may be shown differently, or not at all) are for curators only.
  const names = new Map<string, ContributorName>()
  if (curator) {
    const ids = [...new Set([memories, people, wishes, letters].flatMap((r) => (r.data ?? []).map((x) => x.contributor_id as string | null)))]
    const { data: rows } = await supabase
      .from('contributors')
      .select('id, full_name, relationship')
      .in('id', ids.filter((x): x is string => Boolean(x)))
    for (const c of rows ?? []) names.set(c.id as string, c as ContributorName)
  }
  const tag = (row: SourceRow): Source | undefined => {
    if (!curator) return undefined
    const who = row.contributor_id ? names.get(row.contributor_id) : undefined
    return { sample: row.is_sample, contributor: who?.full_name ?? null, relationship: who?.relationship ?? null, contributionId: row.contribution_id ?? null }
  }
  const editorial = new Map((content.data ?? []).map((row) => [row.key as string, row.content as unknown]))
  const opening = editorial.has('opening') ? parseEditorial('opening', editorial.get('opening')) : DEFAULT_OPENING
  const finale = editorial.has('finale') ? parseEditorial('finale', editorial.get('finale')) : DEFAULT_FINALE
  const rawTimes = editorial.has('roni_times') ? parseEditorial('roni_times', editorial.get('roni_times')) : null
  const times = rawTimes && timesHasStories(rawTimes) ? { ...DEFAULT_TIMES, ...rawTimes } : null
  const rawMusic = editorial.has('music') ? parseEditorial('music', editorial.get('music')) : DEFAULT_MUSIC
  const music = rawMusic.mediaId ? rawMusic : null
  const chapterOneDraft = Boolean(chapterOneRow.data && !chapterOneRow.data.is_published)
  const chapterPhotos: Experience['chapterPhotos'] = {}
  for (const key of ['becoming', 'finding_her_way', 'thirty'] as const) {
    const raw = editorial.get(`chapter_${key}`)
    const ids = raw && typeof raw === 'object' && Array.isArray((raw as { mediaIds?: unknown }).mediaIds) ? (raw as { mediaIds: unknown[] }).mediaIds : []
    const photos = ids.filter((id): id is string => typeof id === 'string')
    if (photos.length) chapterPhotos[key] = photos
  }
  const chapterOne = chapterOneDraft
    ? parseEditorial('chapter_one', chapterOneRow.data!.content)
    : editorial.has('chapter_one')
      ? parseEditorial('chapter_one', editorial.get('chapter_one'))
      : DEFAULT_CHAPTER_ONE

  const publishedChapters = new Map((chapters.data ?? []).map((c) => [c.key as ChapterKey, c]))
  const chapterList: Chapter[] = CHAPTER_DEFAULTS.map((d) => {
    const row = publishedChapters.get(d.key)
    if (!row) return d
    return {
      key: d.key,
      kicker: row.kicker || d.kicker,
      title: row.title || d.title,
      period: row.period_label || d.period,
      description: row.description,
      startYear: row.start_year ?? d.startYear,
      endYear: row.end_year ?? d.endYear,
    }
  })

  const milestoneList: Milestone[] = (milestones.data ?? []).map((m) => ({
    id: m.id,
    chapter: m.chapter as ChapterKey,
    year: m.year,
    age: m.age,
    title: m.title,
    description: m.description,
    featuredId: m.featured_media_id,
    photoIds: [...(m.milestone_media ?? [])].sort(bySort).map((x) => x.media_id as string),
    memoryIds: [...(m.milestone_memories ?? [])].sort(bySort).map((x) => x.memory_id as string),
    source: tag(m),
  }))

  const memoryList: Memory[] = (memories.data ?? []).map((m) => ({
    id: m.id,
    title: m.title,
    story: m.story,
    caption: m.caption,
    year: m.year,
    approximate: m.date_precision === 'approximate_year',
    chapter: m.chapter as ChapterKey | null,
    category: m.category,
    attribution: m.attribution,
    featured: m.is_featured,
    mediaIds: [...(m.memory_media ?? [])].sort(bySort).map((x) => x.media_id as string),
    contributorId: m.contributor_id,
    source: tag(m),
  }))

  const peopleList = correctFamilyCards((people.data ?? []).map((p) => ({
    id: p.id,
    contributorId: p.contributor_id,
    name: p.display_name,
    relationship: p.relationship_label,
    message: p.message,
    tone: p.tone,
    portraitId: p.portrait_media_id,
    voiceId: p.voice_media_id,
    videoId: p.video_media_id,
    source: tag(p),
  })))

  const wishList: Wish[] = (wishes.data ?? []).map((w) => ({
    id: w.id,
    author: w.author_display,
    message: w.message,
    star: w.star_index,
    final: w.is_final_star,
    source: tag(w),
  }))

  const letterList: Letter[] = (letters.data ?? []).map((l) => ({
    id: l.id,
    author: l.author_display,
    salutation: l.salutation,
    body: l.body,
    voiceId: l.voice_media_id,
    photoId: l.photo_media_id,
    featured: l.is_featured,
    contributorId: l.contributor_id,
    source: tag(l),
  }))

  const mediaIds = [
    ...milestoneList.flatMap((m) => [m.featuredId, ...m.photoIds]),
    ...memoryList.flatMap((m) => m.mediaIds),
    ...peopleList.flatMap((p) => [p.portraitId, p.voiceId, p.videoId]),
    ...letterList.flatMap((l) => [l.voiceId, l.photoId]),
    times?.coverStory.mediaId,
    ...(times ? [...times.familyMemories, ...times.friendshipChronicles, ...times.photoFeatures].map((s) => s.mediaId) : []),
    music?.mediaId,
    ...Object.values(chapterPhotos).flat(),
  ].filter((x): x is string => Boolean(x))
  const chapterOneMedia = [
    ...chapterOne.album.map((a) => a.mediaId),
    ...chapterOne.moments.flatMap((m) => [...m.mediaIds, m.narrationId]),
  ].filter((x): x is string => Boolean(x))
  const placed = new Set<string>([...mediaIds, ...chapterOneMedia])
  const galleryRaw = editorial.get('picture_gallery')
  const galleryIds =
    galleryRaw && typeof galleryRaw === 'object' && Array.isArray((galleryRaw as { mediaIds?: unknown }).mediaIds)
      ? new Set((galleryRaw as { mediaIds: unknown[] }).mediaIds.filter((id): id is string => typeof id === 'string'))
      : new Set<string>()
  const collectPlaced = (value: unknown) => {
    if (typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) placed.add(value)
    else if (Array.isArray(value)) value.forEach(collectPlaced)
    else if (value && typeof value === 'object') Object.values(value).forEach(collectPlaced)
  }
  editorial.forEach(collectPlaced)
  const { data: library, error: libraryError } = await supabase
    .from('media_assets')
    .select(`${MEDIA_COLUMNS}, original_filename, created_at`)
    .eq('collection_id', cid)
    .in('kind', ['image', 'video'])
    .eq('status', 'verified')
    .eq('is_published', true)
    .eq('is_sample', false)
  if (libraryError) throw libraryError
  const loose = ((library ?? []) as ExpMedia[]).filter((image) => !placed.has(image.id) || galleryIds.has(image.id)).sort(byNewestFirst)
  const media = chapterOneDraft ? await loadMedia(mediaIds, chapterOneMedia) : await loadMedia([...mediaIds, ...chapterOneMedia])
  for (const image of loose) media[image.id] = image

  return {
    chapters: chapterList,
    milestones: milestoneList,
    memories: memoryList,
    people: peopleList,
    wishes: wishList,
    letters: letterList,
    opening,
    finale,
    times,
    music: music && media[music.mediaId!] ? music : null,
    chapterOne,
    chapterOneDraft,
    chapterPhotos,
    loosePhotoIds: loose.map((image) => image.id),
    media,
    sampleEditorial: (content.data ?? []).filter((row) => row.is_sample).map((row) => row.key as string),
  }
}

/** The experience with nothing published: every section falls back to its placeholder. */
const EMPTY_EXPERIENCE: Experience = {
  chapters: CHAPTER_DEFAULTS,
  milestones: [],
  memories: [],
  people: [],
  wishes: [],
  letters: [],
  opening: DEFAULT_OPENING,
  finale: DEFAULT_FINALE,
  times: null,
  music: null,
  chapterOne: DEFAULT_CHAPTER_ONE,
  chapterOneDraft: false,
  chapterPhotos: {},
  loosePhotoIds: [],
  media: {},
  sampleEditorial: [],
}

// Signed URLs last an hour; refresh well before that for visitors who linger.
const RESIGN_EVERY_MS = 45 * 60 * 1000

/** `peek` never touches the database, so the public sneak peek cannot reveal any content. */
export function useExperienceData({ peek = false, curator = false }: { peek?: boolean; curator?: boolean } = {}) {
  const [data, setData] = useState<Experience | null>(peek ? EMPTY_EXPERIENCE : null)
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (peek) return
    let active = true
    loadExperience({ curator })
      .then(async (exp) => {
        const loose = new Set(exp.loosePhotoIds)
        const priority = Object.values(exp.media).filter((item) => !loose.has(item.id)).map((item) => publicRef(item, 'view'))
        const signed = await signMedia(priority)
        if (!active) return
        setUrls(signed)
        setData(exp)
        const pictures = exp.loosePhotoIds.map((id) => exp.media[id]).filter((item): item is ExpMedia => item?.kind === 'image')
        for (let start = 0; start < pictures.length; start += 24) {
          const more = await signMedia(pictures.slice(start, start + 24).map((item) => publicRef(item, 'thumb')))
          if (!active) return
          setThumbs((prev) => ({ ...prev, ...more }))
        }
      })
      .catch(() => active && setError('The archive could not be loaded. Please refresh to try again.'))
    return () => {
      active = false
    }
  }, [peek, curator])

  useEffect(() => {
    if (!data) return
    const loose = new Set(data.loosePhotoIds)
    const id = window.setInterval(() => {
      const placed = Object.values(data.media).filter((item) => !loose.has(item.id)).map((item) => publicRef(item, 'view'))
      const pictures = data.loosePhotoIds.map((mediaId) => data.media[mediaId]).filter((item): item is ExpMedia => item?.kind === 'image')
      void signMedia(placed).then((next) => setUrls((prev) => ({ ...prev, ...next })))
      void signMedia(pictures.map((item) => publicRef(item, 'thumb'))).then((next) => setThumbs((prev) => ({ ...prev, ...next })))
    }, RESIGN_EVERY_MS)
    return () => window.clearInterval(id)
  }, [data])

  return { data, urls, thumbs, error }
}

type ExperienceContextValue = {
  data: Experience
  urls: Record<string, string>
  /** Small copies for the picture grid. A video has no entry until it is opened. */
  thumbs: Record<string, string>
  /** Curator preview: empty sections show labelled placeholders that Roni never sees. */
  preview: boolean
  /** Public sneak peek before launch: placeholders only, no curator links. */
  peek: boolean
  /** Roni herself, who can carry on in her personal archive. */
  roni: boolean
}

export const ExperienceContext = createContext<ExperienceContextValue | null>(null)

export function useExperience() {
  const value = use(ExperienceContext)
  if (!value) throw new Error('useExperience must be used inside the experience')
  return value
}

/** Resolves a media id to its row and signed URL; returns null for anything unpublished. */
export function useMedia() {
  const { data, urls } = useExperience()
  return useCallback(
    (id: string | null | undefined) => {
      if (!id) return null
      const media = data.media[id]
      const url = urls[id]
      return media && url ? { ...media, url } : null
    },
    [data.media, urls],
  )
}

export type ResolvedMedia = ExpMedia & { url: string }
