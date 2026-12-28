/** Web addresses inside official notices become links; nothing else is interpreted. */
export function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noreferrer" className="break-all underline underline-offset-4"><bdi>{part}</bdi></a>
    ) : (
      part
    ),
  )
}
