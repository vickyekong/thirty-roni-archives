import { useEffect, useState } from 'react'
import { Dialog } from '@/features/experience/ui'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/cn'

type PublicPhoto = {
  id: string
  alt_text: string | null
  caption: string | null
  placement: string
  url: string
}

export function PublicAlbum() {
  const [photos, setPhotos] = useState<PublicPhoto[]>([])
  const [open, setOpen] = useState<PublicPhoto | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      const { data, error } = await supabase.rpc('countdown_public_photos')
      if (!active || error || !data?.length) return
      const rows = data as { id: string; alt_text: string | null; caption: string | null; placement: string; bucket: string; storage_path: string }[]
      const { data: signed } = await supabase.storage.from('archive').createSignedUrls(
        rows.map((row) => row.storage_path),
        60 * 60,
      )
      if (!active || !signed) return
      const urls = new Map(signed.filter((item) => item.path && item.signedUrl).map((item) => [item.path, item.signedUrl]))
      setPhotos(
        rows.flatMap((row) => {
          const url = urls.get(row.storage_path)
          return url ? [{ id: row.id, alt_text: row.alt_text, caption: row.caption, placement: row.placement, url }] : []
        }),
      )
    })()
    return () => {
      active = false
    }
  }, [])

  const featured = photos.find((photo) => photo.placement === 'featured') ?? photos[0]
  const small = photos.filter((photo) => photo !== featured && photo.placement !== 'moment')
  const rest = photos.filter((photo) => photo.placement === 'moment')
  if (!featured) return null

  const frame = (photo: PublicPhoto, className: string, imgClass: string, annotate = false) => (
    <figure className={cn('absolute', className)}>
      <button
        type="button"
        onClick={() => setOpen(photo)}
        aria-label={`${photo.alt_text ?? 'Photograph'}. Open larger`}
        className="block w-full cursor-zoom-in border border-gold/45 bg-[#1a191e] p-2 shadow-[0_35px_70px_-25px_rgba(0,0,0,0.9)]"
      >
        <span className="relative block overflow-hidden">
          <img src={photo.url} alt={photo.alt_text ?? ''} className={cn('block w-full object-cover', imgClass)} />
          {annotate && photo.caption && (
            <span className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-midnight/75 to-transparent px-4 pt-3 pb-10 text-left">
              <span className="block -rotate-2 font-serif text-xl text-gold-bright italic sm:text-2xl">{photo.caption}</span>
            </span>
          )}
        </span>
      </button>
    </figure>
  )

  return (
    <div className="mt-16 w-full">
      <div className={cn('relative mx-auto aspect-[4/5] w-full max-w-md', small[2] && 'mb-16')}>
        {frame(featured, cn('top-0 z-10 -rotate-[1.5deg]', small[0] ? 'left-[8%] w-[74%]' : 'left-[10%] w-[80%]'), 'aspect-[4/5]', true)}
        {small[0] && frame(small[0], 'top-[46%] right-0 z-20 w-[40%] rotate-[3deg]', 'aspect-square')}
        {small[1] && frame(small[1], 'bottom-[-4%] left-0 z-20 w-[36%] -rotate-[4deg]', 'aspect-[4/5]')}
        {small[2] && frame(small[2], 'bottom-[-16%] right-[4%] z-30 w-[34%] rotate-[2deg]', 'aspect-square')}
      </div>
      {rest.length > 0 && (
        <ul className="mx-auto mt-10 flex max-w-md justify-center">
          {rest.map((photo) => (
            <li key={photo.id} className="w-[46%] -rotate-1">
              <button type="button" onClick={() => setOpen(photo)} aria-label={`${photo.alt_text ?? 'Photograph'}. Open larger`} className="block w-full cursor-zoom-in border border-gold/35 bg-[#1a191e] p-2">
                <img src={photo.url} alt={photo.alt_text ?? ''} className="aspect-[4/5] w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={open !== null} onClose={() => setOpen(null)} title={open?.caption ?? 'Photograph'}>
        {open && <img src={open.url} alt={open.alt_text ?? ''} className="max-h-[70dvh] w-full object-contain" />}
      </Dialog>
    </div>
  )
}
