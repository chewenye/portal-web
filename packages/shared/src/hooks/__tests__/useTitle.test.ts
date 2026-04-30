import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'

import { APP_NAME } from '../../constants'
import { useTitle } from '../web/useTitle'

describe('useTitle', () => {
  const originalTitle = document.title

  beforeEach(() => {
    document.title = 'Test Page'
  })

  afterEach(() => {
    document.title = originalTitle
  })

  it('should get current title', () => {
    const { title } = useTitle()

    expect(title.value).toBe('Test Page')
  })

  it('should set title with string', async () => {
    const { title, setTitle } = useTitle()

    setTitle('New Title')
    await nextTick()

    expect(title.value).toBe('New Title')
    expect(document.title).toBe('New Title')
  })

  it('should set title with ref', async () => {
    const newTitle = ref('Dynamic Title')
    useTitle(newTitle)

    await nextTick()
    expect(document.title).toBe('Dynamic Title')

    newTitle.value = 'Updated Title'
    await nextTick()
    expect(document.title).toBe('Updated Title')
  })

  it('should reset title to default', async () => {
    const { setTitle, resetTitle } = useTitle()

    setTitle('Custom Title')
    await nextTick()
    expect(document.title).toBe('Custom Title')

    resetTitle()
    await nextTick()
    expect(document.title).toBe(APP_NAME)
  })
})
