import { useMemo, useRef, useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Heading,
  List,
  Table,
  TableToolbar
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';
import Papa from 'papaparse';
import './App.css';

function App() {
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    description: '',
  });

  const [sortBeforeUpload, setSortBeforeUpload] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [importFormat, setImportFormat] = useState('table');

  const editorConfig = useMemo(
    () => ({
      licenseKey: 'GPL',
      plugins: [
        Essentials,
        Paragraph,
        Bold,
        Italic,
        Heading,
        List,
        Table,
        TableToolbar,
      ],
      toolbar: [
        'undo',
        'redo',
        '|',
        'heading',
        '|',
        'bold',
        'italic',
        '|',
        'bulletedList',
        'numberedList',
        '|',
        'insertTable',
      ],
      table: {
        contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
      },
    }),
    []
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const escapeHtml = (value) => {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const removeEmptyRows = (rows) => {
    return rows.filter(
      (row) =>
        Array.isArray(row) &&
        row.some((cell) => String(cell ?? '').trim() !== '')
    );
  };

  const isNumericValue = (value) => {
    if (value === null || value === undefined) return false;
    const trimmed = String(value).trim();
    if (!trimmed) return false;
    return !Number.isNaN(Number(trimmed));
  };

  const sortCsvRowsByFirstColumn = (rows) => {
    if (!rows || rows.length <= 1) return rows;

    const cleanedRows = removeEmptyRows(rows);
    if (cleanedRows.length <= 1) return cleanedRows;

    const headerRow = cleanedRows[0];
    const bodyRows = cleanedRows.slice(1);

    const sortedBodyRows = [...bodyRows].sort((a, b) => {
      const aValue = String(a?.[0] ?? '').trim();
      const bValue = String(b?.[0] ?? '').trim();

      if (isNumericValue(aValue) && isNumericValue(bValue)) {
        return Number(aValue) - Number(bValue);
      }

      return aValue.localeCompare(bValue, undefined, {
        numeric: true,
        sensitivity: 'base',
      });
    });

    return [headerRow, ...sortedBodyRows];
  };

  const csvRowsToHtmlTable = (rows) => {
    if (!rows || rows.length === 0) {
      return '<p>No CSV data found.</p>';
    }

    const cleanedRows = removeEmptyRows(rows);

    if (cleanedRows.length === 0) {
      return '<p>No CSV data found.</p>';
    }

    const headerRow = cleanedRows[0];
    const bodyRows = cleanedRows.slice(1);

    const thead = `
      <thead>
        <tr>
          ${headerRow.map((cell) => `<th>${escapeHtml(cell)}</th>`).join('')}
        </tr>
      </thead>
    `;

    const tbody = `
      <tbody>
        ${bodyRows
          .map(
            (row) => `
              <tr>
                ${headerRow
                  .map((_, index) => `<td>${escapeHtml(row?.[index] ?? '')}</td>`)
                  .join('')}
              </tr>
            `
          )
          .join('')}
      </tbody>
    `;

    return `
      <h3>Uploaded CSV Data</h3>
      <figure class="table">
        <table>
          ${thead}
          ${tbody}
        </table>
      </figure>
    `;
  };

  const csvRowsToFormattedTextHtml = (rows) => {
    if (!rows || rows.length === 0) {
      return '<p>No CSV data found.</p>';
    }

    const cleanedRows = removeEmptyRows(rows);

    if (cleanedRows.length === 0) {
      return '<p>No CSV data found.</p>';
    }

    const formattedLines = cleanedRows.map((row) =>
      row.map((cell) => String(cell ?? '').trim()).join(' ')
    );

    const htmlLines = formattedLines
      .map((line) => escapeHtml(line))
      .join('<br><br>');

    return `
      <h3>Uploaded CSV Data</h3>
      <p>${htmlLines}</p>
    `;
  };

  const buildEditorContentFromRows = (rows) => {
    if (importFormat === 'formatted') {
      return csvRowsToFormattedTextHtml(rows);
    }

    return csvRowsToHtmlTable(rows);
  };

  const handleChooseFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);

    Papa.parse(file, {
      complete: (results) => {
        let rows = Array.isArray(results.data) ? results.data : [];
        rows = removeEmptyRows(rows);

        if (rows.length === 0) {
          alert('CSV file is empty.');
          setSelectedFileName('');
          e.target.value = '';
          return;
        }

        if (sortBeforeUpload) {
          rows = sortCsvRowsByFirstColumn(rows);
        }

        const editorContent = buildEditorContentFromRows(rows);

        setFormData((prev) => ({
          ...prev,
          description: editorContent,
        }));
      },
      error: (error) => {
        console.error('CSV parse error:', error);
        alert('Failed to parse CSV file.');
        setSelectedFileName('');
      },
      skipEmptyLines: true,
    });

    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowModal(true);
  };

  return (
    <div className="app-container">
      <div className="form-card">
        <h1>User Form</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="surname">Surname</label>
            <input
              id="surname"
              name="surname"
              type="text"
              value={formData.surname}
              onChange={handleInputChange}
              placeholder="Enter surname"
            />
          </div>

          <div className="form-group">
            <label>Attach CSV File</label>

            <input
              ref={fileInputRef}
              id="csvUpload"
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden-file-input"
            />

            <div className="file-upload-row">
              <button
                type="button"
                className="file-upload-btn"
                onClick={handleChooseFileClick}
              >
                Choose File
              </button>

              {selectedFileName ? (
                <span className="selected-file-name">{selectedFileName}</span>
              ) : null}
            </div>
          </div>

          <div className="form-group">
            <label>Import CSV as</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="importFormat"
                  value="table"
                  checked={importFormat === 'table'}
                  onChange={(e) => setImportFormat(e.target.value)}
                />
                <span>Table</span>
              </label>

              <label className="radio-label">
                <input
                  type="radio"
                  name="importFormat"
                  value="formatted"
                  checked={importFormat === 'formatted'}
                  onChange={(e) => setImportFormat(e.target.value)}
                />
                <span>Formatted text</span>
              </label>
            </div>
          </div>

          <div className="form-group checkbox-group">
            <label htmlFor="sortBeforeUpload" className="checkbox-label">
              <input
                id="sortBeforeUpload"
                type="checkbox"
                checked={sortBeforeUpload}
                onChange={(e) => setSortBeforeUpload(e.target.checked)}
              />
              <span>Sort before upload (uses first column)</span>
            </label>
          </div>

          <div className="helper-text">
            Choose whether the CSV should be inserted as a table or as formatted text with spaces instead of commas. Uploading a new CSV replaces the old content in the editor.
          </div>

          <div className="form-group">
            <label>Description</label>
            <div className="editor-wrapper">
              <CKEditor
                editor={ClassicEditor}
                config={editorConfig}
                data={formData.description}
                onChange={(_, editor) => {
                  const data = editor.getData();
                  setFormData((prev) => ({
                    ...prev,
                    description: data,
                  }));
                }}
              />
            </div>
          </div>

          <button type="submit" className="submit-btn">
            Submit
          </button>
        </form>
      </div>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>CKEditor HTML Output</h2>

            <pre className="html-output">
              {formData.description}
            </pre>

            <button
              className="modal-close-btn"
              onClick={() => setShowModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
