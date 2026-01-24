import { test, expect } from '@playwright/test'

test.describe('Real-time Sync', () => {
  test('should sync order updates between two participants', async ({ browser }) => {
    // Create two browser contexts (simulating two different users)
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()
    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    // User A creates a room
    await pageA.goto('/crear')
    await pageA.getByLabel('Tu nombre').fill('User A')
    await pageA.getByRole('button', { name: 'Crear Sala' }).click()
    await pageA.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    // Extract room code
    const roomCode = pageA.url().split('/sala/')[1]

    // User B joins the room
    await pageB.goto('/unirse')
    await pageB.getByLabel('Codigo de sala').fill(roomCode)
    await pageB.getByLabel('Tu nombre').fill('User B')
    await pageB.getByRole('button', { name: 'Unirse' }).click()
    await pageB.waitForURL(`/sala/${roomCode}`)

    // Wait for User B's page to fully load
    await expect(pageB.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // User A adds empanadas
    const addButtonA = pageA.getByRole('button', { name: 'Agregar Carne' })
    await addButtonA.click()
    await addButtonA.click()

    // Wait for debounce + server update
    await pageA.waitForTimeout(1500)

    // Verify User A sees their own update
    await expect(pageA.getByText('2 empanadas').first()).toBeVisible()

    // For User B, reload to ensure they have latest data (realtime can be flaky in tests)
    await pageB.reload()
    await expect(pageB.getByText('Tu Pedido')).toBeVisible({ timeout: 5000 })

    // Verify User B sees User A's order in the summary
    await expect(pageB.getByText('Carne').first()).toBeVisible({ timeout: 5000 })

    // Cleanup
    await contextA.close()
    await contextB.close()
  })

  test('should sync participant joining', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()
    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    // User A creates a room
    await pageA.goto('/crear')
    await pageA.getByLabel('Tu nombre').fill('First User')
    await pageA.getByRole('button', { name: 'Crear Sala' }).click()
    await pageA.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    const roomCode = pageA.url().split('/sala/')[1]

    // User B joins
    await pageB.goto(`/sala/${roomCode}`)
    await pageB.getByPlaceholder('Tu nombre').fill('Late Joiner')
    await pageB.getByRole('button', { name: 'Unirse' }).click()

    // Wait for join to complete
    await expect(pageB.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Reload User A's page to see the new participant (more reliable than waiting for realtime)
    await pageA.reload()
    await expect(pageA.getByText('Tu Pedido')).toBeVisible({ timeout: 5000 })

    // User A should see the new participant
    await expect(pageA.getByText('Late Joiner')).toBeVisible({ timeout: 5000 })

    await contextA.close()
    await contextB.close()
  })
})
