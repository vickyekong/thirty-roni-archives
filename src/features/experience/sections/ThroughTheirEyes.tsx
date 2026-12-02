import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useExperience, useMedia, type Person } from '../data'
import { Dialog, MediaPlayer, monogram, Photo, PreviewEmpty, SectionHeader, SourceTag } from '../ui'

/** A message this long is a letter. Shorter notes stay on the card. */
const LETTER_LENGTH = 800
const LETTER_PREVIEW_LENGTH = 160

function letterPreview(message: string) {
  const opening = message.split(/\n/).map((line) => line.trim()).find(Boolean) ?? message.trim()
  if (opening.length <= LETTER_PREVIEW_LENGTH) return opening

  const excerpt = opening.slice(0, LETTER_PREVIEW_LENGTH + 1)
  const lastSpace = excerpt.lastIndexOf(' ')
  return `${excerpt.slice(0, lastSpace > 0 ? lastSpace : LETTER_PREVIEW_LENGTH).trimEnd()}…`
}

function PersonCard({ person, index, onOpenLetter }: { person: Person; index: number; onOpenLetter: (person: Person) => void }) {
  const media = useMedia()
  const reduce = useReducedMotion()
  const portrait = media(person.portraitId)
  const voice = media(person.voiceId)
  const video = media(person.videoId)
  const initial = monogram(person.name, '·')
  const letter = Boolean(person.message && person.message.length > LETTER_LENGTH)

  return (
    <motion.li
      initial={{ opacity: 0, y: reduce ? 0 : 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : (index % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col overflow-hidden rounded-3xl border border-ivory/10 bg-midnight-raised/80"
    >
      <article aria-labelledby={`person-${person.id}`} className="flex flex-1 flex-col">
        {portrait ? (
          <Photo media={portrait} className="aspect-[4/5]" />
        ) : (
          <div aria-hidden="true" className="grid aspect-[4/5] place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(87,44,61,0.7),transparent_70%)]">
            <span className="display text-8xl text-gold/70">{initial}</span>
          </div>
        )}
        <div className="flex flex-1 flex-col p-6">
          <h3 id={`person-${person.id}`} className="font-serif text-3xl text-ivory">
            {person.name}
          </h3>
          {person.relationship && <p className="mt-1 text-xs tracking-[0.25em] text-gold uppercase">{person.relationship}</p>}
          {person.message && (
            <blockquote className="mt-5 font-serif text-xl leading-relaxed whitespace-pre-line text-ivory/85 italic">
              “{letter ? letterPreview(person.message) : person.message}”
            </blockquote>
          )}
          {letter && (
            <button
              type="button"
              onClick={() => onOpenLetter(person)}
              className="mt-6 cursor-pointer rounded-sm bg-[#f3ecdf] px-5 py-4 text-left text-midnight"
            >
              <span className="text-xs tracking-[0.22em] text-burgundy uppercase">A letter</span>
              <span className="mt-1 block font-serif text-2xl">Open the letter from {person.name}</span>
            </button>
          )}
          {voice && (
            <div className="mt-6">
              <p className="mb-2 text-xs tracking-[0.25em] text-grey uppercase">In their voice</p>
              <MediaPlayer media={voice} label={`Voice message from ${person.name}`} />
            </div>
          )}
          {video && (
            <div className="mt-6">
              <MediaPlayer media={video} label={`Video message from ${person.name}`} />
            </div>
          )}
          <SourceTag source={person.source} edit={`/admin/people?edit=${person.id}`} className="mt-6" />
        </div>
      </article>
    </motion.li>
  )
}

export function ThroughTheirEyes() {
  const { data, preview } = useExperience()
  const [letter, setLetter] = useState<Person | null>(null)
  if (data.people.length === 0 && !preview) return null
  return (
    <section id="people" aria-labelledby="people-title" className="px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeader id="people-title" eyebrow="The people who love her" title="Through Their Eyes" />
        {data.people.length === 0 ? (
          <PreviewEmpty to="/admin/people">No contributor cards are published yet. Cards are created when you add approved submissions to the archive.</PreviewEmpty>
        ) : (
          <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.people.map((p, i) => (
              <PersonCard key={p.id} person={p} index={i} onOpenLetter={setLetter} />
            ))}
          </ul>
        )}
      </div>
      <Dialog open={letter !== null} onClose={() => setLetter(null)} title={letter ? `A letter from ${letter.name}` : ''} tone="paper">
        {letter?.message && (
          <article className="font-serif">
            <p className="text-xl leading-relaxed whitespace-pre-line">{letter.message}</p>
            <p className="mt-8 text-right text-2xl italic">— {letter.name}</p>
          </article>
        )}
      </Dialog>
    </section>
  )
}
