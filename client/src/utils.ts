export function formatDate(date: string) {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
  }
  const dateString = date
  const dateObject = new Date(dateString)
  return dateObject.toLocaleDateString(undefined, options)
}

export function getPeriod() {
  const today = new Date().getDate()
  const year = new Date().getFullYear()
  const month = new Date().getMonth()
  let period
  if (today >= 16) period = 2
  else period = 1
  return `${year}-${(month + 1).toString().padStart(2, "0")}-${period}`
}

export function getPreviousPeriod() {
  const now = new Date()
  const today = now.getDate()
  let year = now.getFullYear()
  const thisMonth = now.getMonth() + 1

  if (today >= 16) {
    return `${year}-${thisMonth.toString().padStart(2, "0")}-1`
  }

  let lastMonth = thisMonth - 1
  if (lastMonth === 0) {
    lastMonth = 12
    year = year - 1
  }
  return `${year}-${lastMonth.toString().padStart(2, "0")}-2`
}
