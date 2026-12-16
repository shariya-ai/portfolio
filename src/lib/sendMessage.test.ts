import { afterEach, describe, expect, it, vi } from 'vitest'
import { mailtoLink, sendMessage, validate } from './sendMessage'

const good = { name: 'Ada', email: 'ada@example.com', message: 'Hello, I would like to talk.' }
const reply = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })))

afterEach(() => vi.unstubAllGlobals())

describe('validate', () => {
  it('accepts a complete message', () => expect(validate(good)).toEqual({}))
  it('names every field that needs fixing', () => {
    expect(Object.keys(validate({ name: ' ', email: 'nope', message: 'hi' }))).toEqual(['name', 'email', 'message'])
  })
})

describe('sendMessage', () => {
  it('posts JSON to the configured form', async () => {
    reply(200, { ok: true })
    await sendMessage('abc', { ...good, _gotcha: '' })
    const [url, init] = vi.mocked(fetch).mock.calls[0]
    expect(url).toBe('https://formspree.io/f/abc')
    expect(JSON.parse(init!.body as string)).toMatchObject(good)
  })
  it('passes on the reason when the service refuses', async () => {
    reply(422, { errors: [{ message: 'email is invalid' }] })
    await expect(sendMessage('abc', { ...good, _gotcha: '' })).rejects.toThrow('email is invalid')
  })
  it('explains a dropped connection', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('failed'))))
    await expect(sendMessage('abc', { ...good, _gotcha: '' })).rejects.toThrow('connection')
  })
})

it('builds an email draft that keeps line breaks and symbols', () => {
  const link = mailtoLink('me@example.com', { ...good, message: 'A & B\nnext' })
  expect(new URL(link).searchParams.get('body')).toBe('A & B\nnext\n\nAda\nada@example.com')
})
