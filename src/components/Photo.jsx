export default function Photo({ src, sizes, loading, fetchPriority, decoding = 'async', ...props }) {
  const key = src?.split('/').pop().replace(/-[\w-]{8}(?=\.(webp|png)$)/, '')
  const [width, height] = import.meta.env.IMAGE_DIMENSIONS[key] || []
  const logo = key?.endsWith('.png')
  const widths = logo ? [96,192] : [480,800,1200]
  const responsive = import.meta.env.PROD && import.meta.env.BASE_URL === '/' && width && src.startsWith('/assets/')
  const sources = responsive ? [
    ...widths.filter(w => w < width).map(w => src + '.' + w + '.webp ' + w + 'w'),
    src + ' ' + width + 'w',
  ].join(', ') : undefined
  return <img src={src} width={width} height={height} srcSet={sources}
    sizes={sources ? sizes || (logo ? '64px' : '(max-width: 768px) 100vw, 600px') : undefined}
    fetchPriority={fetchPriority} loading={loading || (logo || fetchPriority === 'high' ? 'eager' : 'lazy')}
    decoding={decoding} {...props} />
}