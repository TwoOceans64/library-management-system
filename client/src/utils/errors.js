export function getErrorMessage(err) {
  if (!err.response) {
    return 'Cannot reach the server. Check that the API is running.'
  }
  const { status, data } = err.response
  if (status === 429) return 'Too many attempts. Wait a minute and try again.'
  const message = data?.message
  if (Array.isArray(message)) return message.join(', ')
  if (typeof message === 'string') return message
  return `Something went wrong (${status}).`
}