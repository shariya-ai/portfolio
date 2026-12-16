import { useEffect, useRef, useState, type FormEvent } from 'react'
import { profile } from '../../data/content'
import { mailtoLink, sendMessage, validate, type FieldErrors, type Message } from '../../lib/sendMessage'
import { Button } from '../ui/Button'

const FORM_ID = import.meta.env.VITE_FORMSPREE_ID as string | undefined

const fields = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
] as const

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLParagraphElement>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [failure, setFailure] = useState('')

  useEffect(() => {
    form.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (status === 'sent') done.current?.focus()
  }, [status])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const message: Message = { name: raw.name, email: raw.email, message: raw.message }
    const found = validate(message)
    setErrors(found)
    setFailure('')
    const first = Object.keys(found)[0]
    if (first) {
      form.current!.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    if (!FORM_ID) {
      location.href = mailtoLink(profile.email, message)
      return
    }
    setStatus('sending')
    try {
      await sendMessage(FORM_ID, { ...message, _gotcha: raw._gotcha })
      setStatus('sent')
    } catch (error) {
      setFailure((error as Error).message)
      setStatus('idle')
    }
  }

  if (status === 'sent') {
    return (
      <p ref={done} tabIndex={-1} role="status" className="font-display text-3xl font-medium outline-none">
        Message sent. Shariya will reply to the email you gave.
      </p>
    )
  }

  const errorProps = (name: keyof Message) => ({
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const errorText = (name: keyof Message) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-2 text-danger">
        {errors[name]}
      </p>
    )

  return (
    <form ref={form} noValidate onSubmit={submit} className="grid gap-6 md:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="mb-2 block font-medium">
            {f.label}
          </label>
          <input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} className="field" {...errorProps(f.name)} />
          {errorText(f.name)}
        </div>
      ))}
      <div className="md:col-span-2">
        <label htmlFor="message" className="mb-2 block font-medium">
          Message
        </label>
        <textarea id="message" name="message" rows={5} className="field resize-y" {...errorProps('message')} />
        {errorText('message')}
      </div>
      {/* Spam trap: people never see it, bots fill it in. */}
      <input name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="flex flex-wrap items-center gap-5 md:col-span-2">
        <Button type="submit" disabled={status === 'sending'} className="disabled:opacity-60">
          {status === 'sending' ? 'Sending' : FORM_ID ? 'Send message' : 'Open in your email app'}
        </Button>
        <p role="alert" className="max-w-[52ch] text-danger">
          {failure}
        </p>
      </div>
    </form>
  )
}
