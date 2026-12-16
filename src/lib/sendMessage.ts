export interface Message {
  name: string
  email: string
  message: string
}

export type FieldErrors = Partial<Record<keyof Message, string>>

export function validate({ name, email, message }: Message): FieldErrors {
  const errors: FieldErrors = {}
  if (!name.trim()) errors.name = 'Add your name so Shariya knows who is writing.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter an email address like name@example.com.'
  if (message.trim().length < 10) errors.message = 'Write at least 10 characters.'
  return errors
}

/** Posts to Formspree. Throws an Error whose message can be shown to the visitor. */
export async function sendMessage(formId: string, data: Message & { _gotcha: string }): Promise<void> {
  let response: Response
  try {
    response = await fetch(`https://formspree.io/f/${formId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    })
  } catch {
    throw new Error('The message did not go out. Check your connection and send it again.')
  }
  if (response.ok) return
  const body = (await response.json().catch(() => null)) as { errors?: { message?: string }[] } | null
  const reason = body?.errors?.map((e) => e.message).filter(Boolean).join(', ')
  throw new Error(reason ? `The message was not accepted: ${reason}.` : 'The form service is not responding. Try again in a minute.')
}

export const mailtoLink = (to: string, { name, email, message }: Message) =>
  `mailto:${to}?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`
