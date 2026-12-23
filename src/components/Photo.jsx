// Shows a picture once its file is in public/images/, and takes no space until then.
const pictures = new Set(__PICTURES__);

export default function Photo({ file, note, className = '' }) {
  if (!pictures.has(file)) return null;
  return <figure className={`photo ${className}`}><img src={`/images/${file}`} alt={note} loading="lazy" decoding="async" /></figure>;
}
