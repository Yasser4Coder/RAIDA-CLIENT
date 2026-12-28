import { ApiClientError } from '../../lib/api'

/** The server's reasons, with the form's own field names in front. */
export function errorText(err: unknown, fields: { name: string; label: string }[] = []): string {
  if (err instanceof ApiClientError && err.errors?.length) {
    return err.errors
      .map((e) => {
        const field = e.path?.split('.').pop()
        const label = fields.find((f) => f.name === field)?.label
        return label ? `${label}: ${e.message}` : e.message
      })
      .join('، ')
  }
  return err instanceof Error ? err.message : 'تعذّر الحفظ'
}
