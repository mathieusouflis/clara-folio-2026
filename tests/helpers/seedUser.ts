import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

function getTestPayload() {
  const db = new URL(process.env.DATABASE_URL || '')
  if (
    !['localhost', '127.0.0.1', '[::1]'].includes(db.hostname) ||
    !db.pathname.endsWith('_test')
  ) {
    throw new Error('Admin fixtures require a local database ending in _test.')
  }
  return getPayload({ config })
}

export const testUser = {
  email: `folio-${randomUUID()}@example.com`,
  password: randomUUID(),
}

/**
 * Seeds a test user for e2e admin tests.
 */
export async function seedTestUser(): Promise<void> {
  const payload = await getTestPayload()

  // Create fresh test user
  await payload.create({
    collection: 'users',
    data: testUser,
  })
}

/**
 * Cleans up test user after tests
 */
export async function cleanupTestUser(): Promise<void> {
  const payload = await getTestPayload()

  await payload.delete({
    collection: 'users',
    where: {
      email: {
        equals: testUser.email,
      },
    },
  })
}
