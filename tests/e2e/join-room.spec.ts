import { test, expect } from '@playwright/test'

test.describe('Join Room', () => {
  let roomCode: string

  test.beforeAll(async ({ browser }) => {
    // Create a room first
    const page = await browser.newPage()
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Room Creator')
    await page.getByRole('button', { name: 'Crear Sala' }).click()

    // Extract room code from URL
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    const url = page.url()
    roomCode = url.split('/sala/')[1]

    await page.close()
  })

  test('should join an existing room', async ({ page }) => {
    await page.goto('/unirse')
    await expect(page.getByRole('heading', { name: 'Unirse a Sala' })).toBeVisible()

    // Fill in room code and name
    await page.getByLabel('Codigo de sala').fill(roomCode)
    await page.getByLabel('Tu nombre').fill('New Participant')
    await page.getByRole('button', { name: 'Unirse' }).click()

    // Verify redirect to room
    await expect(page).toHaveURL(`/sala/${roomCode}`)
    await expect(page.getByText('Tu Pedido')).toBeVisible()

    // Verify both participants are visible
    await expect(page.getByText('Room Creator')).toBeVisible()
  })

  test('should show error for non-existent room', async ({ page }) => {
    await page.goto('/unirse')

    await page.getByLabel('Codigo de sala').fill('ZZZZZ')
    await page.getByLabel('Tu nombre').fill('Test User')
    await page.getByRole('button', { name: 'Unirse' }).click()

    // Should show error message
    await expect(page.getByText(/no encontrada|no existe/i)).toBeVisible()
  })

  test('should auto-uppercase room code', async ({ page }) => {
    await page.goto('/unirse')

    const codeInput = page.getByLabel('Codigo de sala')
    await codeInput.fill('abc12')

    // Verify input value is uppercased
    await expect(codeInput).toHaveValue('ABC12')
  })
})
