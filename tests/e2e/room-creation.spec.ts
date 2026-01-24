import { test, expect } from '@playwright/test'

test.describe('Room Creation', () => {
  test('should create a room and redirect to room page', async ({ page }) => {
    // Navigate to home
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Pedido de Empanadas' })).toBeVisible()

    // Click "Crear Sala" button
    await page.getByRole('link', { name: 'Crear Sala' }).click()
    await expect(page).toHaveURL('/crear')
    await expect(page.getByRole('heading', { name: 'Crear Sala' })).toBeVisible()

    // Fill in name and submit
    const nameInput = page.getByLabel('Tu nombre')
    await nameInput.fill('Test User')
    await page.getByRole('button', { name: 'Crear Sala' }).click()

    // Wait for redirect to room page
    await expect(page).toHaveURL(/\/sala\/[A-Z0-9]{5}/)

    // Verify room page elements
    await expect(page.getByRole('heading', { name: /Sala:/ })).toBeVisible()
    await expect(page.getByText('Tu Pedido')).toBeVisible()

    // Verify default empanada types are shown
    await expect(page.getByText('Carne')).toBeVisible()
    await expect(page.getByText('Jamon y Queso')).toBeVisible()
    await expect(page.getByText('Pollo')).toBeVisible()
  })

  test('should show validation when name is empty', async ({ page }) => {
    await page.goto('/crear')

    // Button should be disabled when name is empty
    const submitButton = page.getByRole('button', { name: 'Crear Sala' })
    await expect(submitButton).toBeDisabled()

    // Fill in name - button should become enabled
    await page.getByLabel('Tu nombre').fill('Test')
    await expect(submitButton).toBeEnabled()
  })
})
