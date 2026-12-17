// "6:00 AM - 8:00 AM" + date -> Date object for 8:00 AM (end) or 6:00 AM (start) of that date
// NOTE: uses the server's timezone, so set TZ=Asia/Kolkata in .env (see server.js)
const parsePart = (date, part) => {
  if (!part) return null;
  const match = part.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hours !== 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
};

exports.getSlotEnd = (date, timeSlot) => parsePart(date, timeSlot.split("-")[1]);
exports.getSlotStart = (date, timeSlot) => parsePart(date, timeSlot.split("-")[0]);
