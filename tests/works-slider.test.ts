import { expect, test } from 'bun:test'
import { createContentSelector } from '../src/components/scene/content-selector'

test('eases to the requested work and stops', () => {
  const s = createContentSelector(8, 0)
  s.move(2)
  s.frame(0.1)
  expect(s.value).toBeGreaterThan(0)
  expect(s.value).toBeLessThan(2)
  s.frame(3)
  expect(s.value).toBe(2)
  expect(s.active).toBe(false)
})

test('retargets an in-progress move from its current position', () => {
  const s = createContentSelector(8, 0)
  s.move(4)
  s.frame(0.4)
  const middle = s.value
  s.move(0)
  s.frame(0.4)
  expect(s.value).toBeLessThan(middle)
  s.frame(3)
  expect(s.value).toBe(0)
})

test('reverses horizontal drag', () => {
  const s = createContentSelector(8, 2)
  s.catch()
  s.drag(-200)
  expect(s.value).toBeCloseTo(2.1)
  s.drag(200)
  expect(s.value).toBeCloseTo(2)
})

test('clamps the selection at both ends', () => {
  const s = createContentSelector(8, 0)
  s.catch()
  s.drag(10000)
  expect(s.value).toBe(0)
  s.drag(-50000)
  expect(s.value).toBe(7)
})

test('settles on a work after a flick', () => {
  const s = createContentSelector(8, 0)
  s.catch()
  s.drag(-600)
  s.release(-40)
  let iterations = 0
  while (s.active && iterations < 1200) {
    s.frame(1 / 60)
    iterations++
  }
  expect(s.active).toBe(false)
  expect(s.value).toBeGreaterThan(0)
  expect(Number.isInteger(s.value)).toBe(true)
})

test('integrates release motion equally at 30 and 120 Hz', () => {
  const simulate = (hz: number) => {
    const s = createContentSelector(8, 0)
    s.catch()
    s.drag(-600)
    s.release(-40)
    for (let i = 0; i < hz / 2; i++) s.frame(1 / hz)
    return s.value
  }
  const v1 = simulate(30)
  const v2 = simulate(120)
  expect(v1).toBeCloseTo(v2, 8)
})
