'use strict'

// Only the public profile calendar is requested. No repository or event details.
const { writeFileSync } = require('node:fs')
const assert = require('node:assert/strict')
const DAY = 86_400_000
const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
const query = `
  query ProfileCalendar($owner: String!) {
    user(login: $owner) {
      login
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount contributionLevel }
          }
        }
      }
    }
  }
`

function calendarFor(payload, owner, now = Date.now()) {
  if (payload?.errors?.length) throw new Error('GitHub rejected the calendar query. Check API permissions and rate limits.')
  const user = payload?.data?.user
  assert(user?.login === owner, 'Missing or unexpected GitHub profile')
  const cal = user.contributionsCollection?.contributionCalendar
  assert(Array.isArray(cal?.weeks) && cal.weeks.length >= 52 && cal.weeks.length <= 54, 'Incomplete contribution calendar')

  const days = []
  let prev
  let total = 0
  for (const week of cal.weeks) {
    const rows = week?.contributionDays
    assert(Array.isArray(rows) && rows.length >= 1 && rows.length <= 7, 'Invalid calendar week')
    for (const { date, contributionCount: count, contributionLevel } of rows) {
      const time = Date.parse(date + 'T00:00:00Z')
      assert(Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date, 'Invalid date in calendar')
      assert(prev === undefined || time === prev + DAY, 'Missing, duplicate or unordered day')
      const level = levels.indexOf(contributionLevel)
      assert(Number.isSafeInteger(count) && count >= 0, 'Invalid contribution count')
      assert(level >= 0 && (count === 0) === (level === 0), 'Invalid contribution level')
      days.push({ date, count, level })
      total += count
      prev = time
    }
  }
  assert(Number.isSafeInteger(cal.totalContributions) && cal.totalContributions >= 0, 'Invalid calendar total')
  assert(days.length >= 365, 'Incomplete contribution year')
  assert(Math.abs(prev - Math.floor(now / DAY) * DAY) <= DAY, 'Unexpected calendar end date')

  // Keep the current partial week. Stop at GitHub's earliest available Sunday
  // rather than inventing zero contributions for days outside its rolling year.
  const wanted = 52 * 7 + new Date(prev).getUTCDay() + 1
  const first = days.findIndex(day => new Date(day.date).getUTCDay() === 0)
  const window = days.slice(Math.max(first, days.length - wanted))
  assert(first >= 0 && (window.length === wanted || window.length === wanted - 7), 'Not enough weeks to draw the scan')

  // When the calendar rolls over, GitHub's summary can still include the previous
  // week. The renderer sums only the validated days shown in the scan.
  if (total !== cal.totalContributions) {
    console.warn(`GitHub summary: ${cal.totalContributions}. Daily sum: ${total}. Using the displayed days.`)
  }
  return { user: owner, days: window }
}

async function main() {
  const owner = process.env.GITHUB_REPOSITORY_OWNER
  const token = process.env.GITHUB_TOKEN
  const output = process.argv[2]
  assert(owner === 'YufeiWang-cn', 'This action is specific to the YufeiWang-cn profile')
  assert(token && output, 'Expected the GitHub Actions token and a path for the calendar JSON')
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
      'User-Agent': 'YufeiWang-cn-profile-calendar'
    },
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({ query, variables: { owner } })
  })
  if (!response.ok) throw new Error('GitHub GraphQL request failed with HTTP ' + response.status)
  const result = calendarFor(await response.json(), owner)
  writeFileSync(output, JSON.stringify(result) + '\n', { flag: 'wx' })
  console.log('Validated ' + result.days.length + ' days through ' + result.days.at(-1).date)
}

module.exports = { calendarFor }
if (require.main === module) main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
