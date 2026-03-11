export function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const inputTime = new Date(dateString).getTime();
  if (isNaN(inputTime)) return "invalid date";
  const diff = now - inputTime;
  const minute = 60 * 1000;
  const hour = 60 * 60*1000;
  const day = 24*60*60*1000;
  if (diff < minute) {
    return "just now";
  }
  const minutes = Math.floor(diff / minute);
  if (minutes < 60) {
    return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  }
  const hours = Math.floor(diff / hour);
  if (hours < 24) {
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  }
  const days = Math.floor(diff/day)
  return days===1? "1 day ago" : `${days} days ago` ;
}
