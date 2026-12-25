import type { Environment } from '@inkdropapp/types'

let captured: Environment | undefined

export function setEnv(env: Environment): void {
  captured = env
}

export function getEnv(): Environment {
  if (!captured) {
    throw new Error('The environment instance accessed before activate()')
  }
  return captured
}
