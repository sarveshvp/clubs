const clubs = {
  "after-school-tutoring": {
    name: "After-school Tutoring",
    description: "Get help reviewing classwork, ask questions, and build study skills in a supportive setting. Check with the club coordinator for available subjects, days, and sign-up details.",
  },
  asl: {
    name: "American Sign Language (ASL)",
    description: "Learn signs, fingerspelling, and everyday phrases while exploring Deaf culture and respectful communication. No prior ASL experience is needed.",
  },
  "battle-of-the-books": {
    name: "Battle of the Books",
    description: "Read books, share recommendations, and team up to practice questions about characters, plots, and details. Ask the coordinator which books and activities are planned.",
  },
  "junior-beta": {
    name: "Junior Beta Club",
    description: "Build leadership skills and take part in service projects that support your school and community. Ask the coordinator about membership requirements and upcoming activities.",
  },
  dance: {
    name: "Dance Club",
    description: "Learn choreography, try different dance styles, and practice as a group. Check with the coordinator for the styles, schedule, and any experience requirements.",
  },
  debate: {
    name: "Debate Club",
    description: "Explore interesting topics, build arguments, practice public speaking, and listen to different points of view in respectful discussions.",
  },
  drama: {
    name: "Drama Club",
    description: "Try acting, improv, and scripts, or help with props, costumes, and other behind-the-scenes parts of a show. There's more than one way to take part.",
  },
};

const clubId = new URLSearchParams(window.location.search).get("club");
const club = clubs[clubId];
const nameElement = document.querySelector("#club-name");
const descriptionElement = document.querySelector("#club-description");
const contactElement = document.querySelector("#club-contact");
const contactSection = document.querySelector("#contact-section");
const studentSchedule = document.querySelector("#student-schedule");
const teacherSchedule = document.querySelector("#teacher-schedule");
const scheduleSummary = document.querySelector("#student-schedule-summary");
const form = document.querySelector("#schedule-form");
const dateInput = document.querySelector("#meeting-date");
const timeInput = document.querySelector("#meeting-time");
const statusElement = document.querySelector("#schedule-status");
let scheduleStorageAvailable = true;

function formatMeetingDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) {
    return null;
  }

  return date.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatMeetingTime(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);

  if (!match) {
    return null;
  }

  const hour = Number(match[1]);
  const minute = match[2];
  return `${hour % 12 || 12}:${minute} ${hour >= 12 ? "PM" : "AM"}`;
}

function updateScheduleSummary() {
  if (!scheduleStorageAvailable) {
    scheduleSummary.textContent = "Schedule details cannot be accessed in this browser.";
    return;
  }

  const date = formatMeetingDate(dateInput.value);
  const time = formatMeetingTime(timeInput.value);

  scheduleSummary.textContent = date && time
    ? `${date} at ${time}`
    : "The meeting date and time have not both been posted yet.";
}

function updateScheduleView() {
  const isTeacher = document.documentElement.dataset.viewMode === "teacher";
  studentSchedule.hidden = isTeacher;
  teacherSchedule.hidden = !isTeacher;

  if (!isTeacher) {
    updateScheduleSummary();
  }
}

if (club) {
  document.title = `${club.name} | Clubs`;
  nameElement.textContent = club.name;
  descriptionElement.textContent = club.description;
  contactElement.textContent = "Club coordinator (contact details to be announced).";

  const storageKey = `clubs:schedule:${clubId}`;

  try {
    dateInput.value = localStorage.getItem(`${storageKey}:date`) ?? "";
    timeInput.value = localStorage.getItem(`${storageKey}:time`) ?? "";
  } catch (error) {
    if (!(error instanceof DOMException)) {
      throw error;
    }

    scheduleStorageAvailable = false;
    statusElement.textContent = "Schedule saving is unavailable in this browser.";
  }

  updateScheduleView();
  document.addEventListener("club-view-change", updateScheduleView);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(`${storageKey}:date`, dateInput.value);
      localStorage.setItem(`${storageKey}:time`, timeInput.value);
      scheduleStorageAvailable = true;
      statusElement.textContent = "Schedule saved in this browser.";
      updateScheduleSummary();
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      scheduleStorageAvailable = false;
      statusElement.textContent = "Could not save the schedule. Please check your browser storage settings.";
      updateScheduleSummary();
    }
  });
} else {
  document.title = "Club not found | Clubs";
  nameElement.textContent = "Club not found";
  descriptionElement.textContent = "That club could not be found. Browse the club list to choose another.";
  contactSection.hidden = true;
  studentSchedule.hidden = true;
  teacherSchedule.hidden = true;
}
