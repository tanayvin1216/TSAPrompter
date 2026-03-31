import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { exportTxt } from './exportTxt'

describe('exportTxt', () => {
  let createObjectURLSpy: ReturnType<typeof vi.fn>
  let revokeObjectURLSpy: ReturnType<typeof vi.fn>
  let clickSpy: ReturnType<typeof vi.fn>
  let mockAnchor: { href: string; download: string; click: ReturnType<typeof vi.fn> }

  beforeEach(() => {
    createObjectURLSpy = vi.fn(() => 'blob:mock-url')
    revokeObjectURLSpy = vi.fn()
    clickSpy = vi.fn()
    mockAnchor = { href: '', download: '', click: clickSpy }

    Object.defineProperty(globalThis, 'URL', {
      value: {
        createObjectURL: createObjectURLSpy,
        revokeObjectURL: revokeObjectURLSpy,
      },
      writable: true,
    })

    vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLElement)
    // Suppress real DOM mutations — return the node to satisfy the signature
    vi.spyOn(document.body, 'appendChild').mockReturnValue(mockAnchor as unknown as ChildNode)
    vi.spyOn(document.body, 'removeChild').mockReturnValue(mockAnchor as unknown as ChildNode)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('creates a Blob with the script content', () => {
    const blobSpy = vi.spyOn(globalThis, 'Blob')
    exportTxt('My script content', 'my-script')
    expect(blobSpy).toHaveBeenCalledWith(['My script content'], { type: 'text/plain' })
  })

  it('triggers a download with the correct filename', () => {
    exportTxt('content', 'my-script')
    expect(mockAnchor.download).toBe('my-script.txt')
  })

  it('triggers anchor click to initiate download', () => {
    exportTxt('content', 'test')
    expect(clickSpy).toHaveBeenCalledTimes(1)
  })

  it('revokes the object URL after download', () => {
    exportTxt('content', 'test')
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url')
  })
})
