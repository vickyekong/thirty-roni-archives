import { useState } from 'react'
import { useExperience, useMedia, type ResolvedMedia } from '../data'
import { Dialog, Photo, SectionHeader } from '../ui'

/** Photographs gathered for her that have not been given a year or a story. */
export function ContactSheet() {
  const { data } = useExperience()
  const media = useMedia()
  const [open, setOpen] = useState<ResolvedMedia | null>(null)
  const photos = data.loosePhotoIds.map(media).filter((photo) => photo !== null)
  if (data.loosePhotoIds.length === 0) return null

  return (
    <section id="photographs" aria-labelledby="photographs-title" className="px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          id="photographs-title"
          eyebrow="Gathered, not yet told"
          title="The photographs"
          intro="No year has been written on these, and no story has been attached. They are simply here."
        />
        {photos.length === 0 ? (
          <p className="text-ivory/60">The photographs are being gathered.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {photos.map((photo) => (
              <li key={photo.id}>
                <button
                  type="button"
                  onClick={() => setOpen(photo)}
                  aria-label={`${photo.alt_text ?? 'Photograph'}. Open larger`}
                  className="block w-full cursor-zoom-in bg-midnight-raised"
                >
                  <Photo media={photo} className="aspect-square" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Dialog open={open !== null} onClose={() => setOpen(null)} title={open?.alt_text ?? 'Photograph'}>
        {open && <Photo media={open} eager className="max-h-[70dvh] object-contain" />}
      </Dialog>
    </section>
  )
}
