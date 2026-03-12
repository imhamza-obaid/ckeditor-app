# CSV to CKEditor React App

This is a simple **React single-page application** that allows a user to:

- Fill in a form (`name`, `surname`)
- Upload a **CSV file**
- Optionally **sort the CSV data**
- Automatically insert the CSV data as a **table inside CKEditor**
- Replace the previous table when a new CSV is uploaded

The CSV is parsed in the browser and rendered inside the rich text editor.

---

# Features

## Form Fields
- **Name**
- **Surname**
- **Description** (CKEditor rich text editor)

## CSV Upload
- Custom **Choose File** button
- Displays the uploaded file name
- Hides the default browser file input

## Sorting
- Checkbox option: **Sort before upload**
- Sorting is done using the **first column of the CSV**
- Supports both:
  - numeric values
  - text values

## CSV Rendering
- CSV is converted into an **HTML table**
- The table is inserted into CKEditor
- Uploading a new CSV **replaces the old table**

## Editor Behavior
- Fixed editor height
- Vertical scrolling enabled
- Horizontal scrolling for large tables

---

# Tech Stack

- React (Vite)
- CKEditor 5
- PapaParse (CSV parsing)
