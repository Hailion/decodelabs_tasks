# Job Tracker

A simple web application for tracking and managing job applications. Built using HTML, CSS, and JavaScript as part of the Decode Labs Full Stack Development Internship.

The interface is branded **ApplyTrack** in the page itself.

## About the Project

Job Tracker helps users organize their job applications and keep track of their application progress in one place.

The application uses browser **localStorage** to save job application data, so information remains available even after refreshing or reopening the browser.

## Technologies Used

- HTML5
- CSS3
- JavaScript (no frameworks, no build step)
- Browser localStorage

## Project Structure

```
job-tracker/
├── index.html   # Page markup and the application form
├── style.css    # Layout, components and responsive styles
└── script.js    # Application logic and localStorage persistence
```

## Features

- **Add applications** with company name, job title and application date, plus an optional status, job link and notes.
- **Edit applications** — the form is pre-filled with the saved values and the record is updated in place.
- **Delete applications**, with a confirmation prompt before removal.
- **Track status** through Applied, Interview, Offer and Rejected.
- **Summary counters** for total applications, interviews, offers and rejections.
- **Search** applications by company name or job title.
- **Filter** the list by status.
- **Newest-first ordering** by application date.
- **Persistent storage** in localStorage, so data survives a refresh or reopening the browser.
- **Helpful empty states** for when no applications exist or no filters match.
- **Responsive layout** for desktop, tablet and mobile screens.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Hailion/job-tracker.git
```

### 2. Open the project

Navigate to the project folder:

```bash
cd job-tracker
```

### 3. Run the application

Open `index.html` in your browser.

No additional installation, dependencies or build step are required.

## Data Storage

This project uses the browser's localStorage API for client-side data persistence.

Saved applications are stored as a JSON array under the localStorage key `applyTrackApplications`.

Application data is stored locally in the user's browser and is not synchronized across devices.

## Project Context

Developed as part of the **Decode Labs Full Stack Development Internship**.

## Author

**Haileamlak Gashaw Alebachew**

- GitHub: [@Hailion](https://github.com/Hailion)
- Portfolio: [haileamlak-gashaw.vercel.app](https://haileamlak-gashaw.vercel.app/)

---

*Built with HTML, CSS, and JavaScript.*
