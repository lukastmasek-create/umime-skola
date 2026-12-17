import type { PlanDay, PlanTask } from "./plan";

// RFC 5545 counts bytes, so break long lines only between complete characters.
function fold(line: string) {
  const encoder = new TextEncoder();
  let length = 0;
  let result = "";
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) {
      result += "\r\n ";
      length = 1;
    }
    length += bytes;
    result += char;
  }
  return result;
}

function escapeText(text: string) {
  return text.replace(/[\\;,]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");
}

export function studyCalendar(
  plan: PlanDay[],
  time: string,
  label: (task: PlanTask) => { text: string; href: string },
  origin: string,
) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ucime se hrou//UcimePRO//CS"];
  for (const day of plan) {
    const minutes = day.tasks.reduce((sum, task) => sum + task.minutes, 0);
    if (!minutes) continue;
    const description = day.tasks.map(task => {
      const { text, href } = label(task);
      return `${task.minutes} min · ${text}\n${origin}${href}`;
    }).join("\n\n");
    // A floating start keeps the chosen study time local, even across a DST change.
    const date = day.date.replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:study-${date}@ucimesehrou.org`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date}T${time.replace(":", "")}00`,
      `DURATION:PT${minutes}M`,
      `SUMMARY:UčímePRO · ${minutes} min`,
      `DESCRIPTION:${escapeText(description)}`,
      "END:VEVENT",
    );
  }
  return [...lines, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
