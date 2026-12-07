// Use one storage key so every saved application stays under the same localStorage entry.
const STORAGE_KEY = "applyTrackApplications";

// Cache references to the form and controls used throughout the page.
const formSection = document.getElementById("application-form-section");
const applicationForm = document.getElementById("application-form");
const applicationList = document.getElementById("application-list");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");

// Load saved applications immediately so the page starts with existing data.
let applications = loadApplications();

// Read and parse the applications stored in the browser.
function loadApplications() {
  // Retrieve the saved JSON text from localStorage.
  const savedApplications = localStorage.getItem(STORAGE_KEY);

  // Return an empty array when there is no saved data.
  if (!savedApplications) {
    return [];
  }

  // Convert the stored JSON text into a JavaScript array.
  try {
    return JSON.parse(savedApplications);
  } catch (error) {
    // Report malformed saved data and avoid crashing the application.
    console.error("Could not read saved applications:", error);
    return [];
  }
}

// Convert the current applications array to JSON and save it in localStorage.
function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

// Display the form and place keyboard focus in the company field.
function showForm() {
  formSection.hidden = false;
  document.getElementById("company").focus();
}

// Clear the form and restore its fields to the add-application state.
function resetForm() {
  applicationForm.reset();
  document.getElementById("application-id").value = "";
  document.getElementById("form-title").textContent = "Add an application";
  document.getElementById("save-button").textContent = "Save application";
  document.getElementById("form-message").textContent = "";
}

// Hide the form and reset it before closing.
function closeForm() {
  formSection.hidden = true;
  resetForm();
}

// Calculate and display counts for the total and each selected status.
function updateStats() {
  document.getElementById("total-count").textContent = applications.length;
  document.getElementById("interview-count").textContent =
    applications.filter((item) => item.status === "Interview").length;
  document.getElementById("offer-count").textContent =
    applications.filter((item) => item.status === "Offer").length;
  document.getElementById("rejected-count").textContent =
    applications.filter((item) => item.status === "Rejected").length;
}

// Create a DOM element with a CSS class and text content.
function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

// Filter, sort, and render the applications as cards.
function renderApplications() {
  // Normalize the search text for a case-insensitive match.
  const searchTerm = searchInput.value.toLowerCase().trim();
  // Read the currently selected status filter.
  const selectedStatus = statusFilter.value;

  // Keep only applications that match both the search and status filters.
  const filteredApplications = applications.filter((item) => {
    const matchesSearch =
      item.company.toLowerCase().includes(searchTerm) ||
      item.jobTitle.toLowerCase().includes(searchTerm);

    const matchesStatus =
      selectedStatus === "All" || item.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  // Remove previously rendered cards before rebuilding the list.
  applicationList.innerHTML = "";

  // Show an empty state when no applications match the current view.
  if (filteredApplications.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";

    const heading = document.createElement("h3");
    heading.textContent = applications.length === 0
      ? "No applications yet"
      : "No matching applications";

    const message = document.createElement("p");
    message.textContent = applications.length === 0
      ? "Add your first job application to get started."
      : "Try changing your search or status filter.";

    emptyState.append(heading, message);
    applicationList.appendChild(emptyState);
    updateStats();
    return;
  }

  // Sort matching applications newest-first by application date.
  filteredApplications.sort((a, b) => b.applicationDate.localeCompare(a.applicationDate));

  // Build and append a card for every matching application.
  filteredApplications.forEach((item) => {
    // Create the outer card element.
    const card = document.createElement("article");
    card.className = "application-item";

    // Group the title, company, notes, and link in the main card area.
    const main = document.createElement("div");
    main.className = "application-main";

    // Create and populate the job title and company/date text.
    const title = createTextElement("h3", "", item.jobTitle);
    const company = createTextElement("p", "application-meta",
      `${item.company} · Applied on ${item.applicationDate}`);

    main.append(title, company);

    // Add notes only when the application has a notes value.
    if (item.notes) {
      main.appendChild(createTextElement("p", "application-notes", item.notes));
    }

    // Add a secure external link when a job posting URL is available.
    if (item.jobLink) {
      const link = document.createElement("a");
      link.className = "application-link";
      link.href = item.jobLink;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View job posting";
      main.appendChild(link);
    }

    // Create the status label.
    const status = createTextElement("span", "status", item.status);

    // Create the container for edit and delete actions.
    const actions = document.createElement("div");
    actions.className = "item-actions";

    // Create the edit button and connect it to editApplication.
    const editButton = createTextElement("button", "small-button", "Edit");
    editButton.type = "button";
    editButton.addEventListener("click", () => editApplication(item.id));

    // Create the delete button and connect it to deleteApplication.
    const deleteButton = createTextElement("button", "small-button delete-button", "Delete");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => deleteApplication(item.id));

    // Assemble the action buttons and complete card.
    actions.append(editButton, deleteButton);
    card.append(main, status, actions);
    applicationList.appendChild(card);
  });

  // Refresh the displayed counts after rendering cards.
  updateStats();
}

// Handle form submission for both creating and updating applications.
applicationForm.addEventListener("submit", (event) => {
  // Prevent the browser from submitting and refreshing the page.
  event.preventDefault();

  // Check whether the hidden ID identifies an existing application.
  const id = document.getElementById("application-id").value;
  // Collect and trim the values entered in the form.
  const application = {
    id: id || String(Date.now()),
    company: document.getElementById("company").value.trim(),
    jobTitle: document.getElementById("job-title").value.trim(),
    applicationDate: document.getElementById("application-date").value,
    status: document.getElementById("status").value,
    jobLink: document.getElementById("job-link").value.trim(),
    notes: document.getElementById("notes").value.trim()
  };

  // Stop submission if a required field is missing.
  if (!application.company || !application.jobTitle || !application.applicationDate) {
    document.getElementById("form-message").textContent =
      "Please complete all required fields.";
    return;
  }

  // Replace the existing record when editing; otherwise add a new record.
  if (id) {
    applications = applications.map((item) =>
      item.id === id ? application : item
    );
  } else {
    applications.push(application);
  }

  // Persist the updated array and redraw the application list.
  saveApplications();
  renderApplications();
  closeForm();
});

// Populate the form with an existing application's values.
function editApplication(id) {
  const application = applications.find((item) => item.id === id);

  // Exit when no application matches the supplied ID.
  if (!application) {
    return;
  }

  // Copy each saved value into its corresponding form control.
  document.getElementById("application-id").value = application.id;
  document.getElementById("company").value = application.company;
  document.getElementById("job-title").value = application.jobTitle;
  document.getElementById("application-date").value = application.applicationDate;
  document.getElementById("status").value = application.status;
  document.getElementById("job-link").value = application.jobLink;
  document.getElementById("notes").value = application.notes;

  // Change form labels to indicate edit mode.
  document.getElementById("form-title").textContent = "Edit application";
  document.getElementById("save-button").textContent = "Update application";
  showForm();
}

// Ask for confirmation and delete a matching application.
function deleteApplication(id) {
  const shouldDelete = confirm("Delete this application?");

  // Cancel deletion when the user declines confirmation.
  if (!shouldDelete) {
    return;
  }

  // Remove the selected record from the applications array.
  applications = applications.filter((item) => item.id !== id);
  // Save and render the remaining applications.
  saveApplications();
  renderApplications();
}

// Reset and open the form when the add button is clicked.
document.getElementById("show-form-button").addEventListener("click", () => {
  resetForm();
  showForm();
});

// Close and reset the form when the cancel button is clicked.
document.getElementById("cancel-form-button").addEventListener("click", closeForm);

// Clear form fields when the clear button is clicked.
document.getElementById("clear-button").addEventListener("click", resetForm);

// Re-render the list whenever the search text changes.
searchInput.addEventListener("input", renderApplications);
// Re-render the list whenever the status filter changes.
statusFilter.addEventListener("change", renderApplications);

// Perform the first render after the script and DOM listeners are initialized.
renderApplications();
