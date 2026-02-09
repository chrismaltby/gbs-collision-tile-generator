import { convertIconToHex, convertBitsToHex } from "../../src/core/icon.js";
import { PNG } from "pngjs/browser";

// DOM Elements
const resultsContainer = document.getElementById("results-container");
const resultsList = document.getElementById("results-list");
const gridEditor = document.getElementById("grid-editor");
const generateBtn = document.getElementById("generate-btn");
const clearGridBtn = document.getElementById("clear-grid");
const fillGridBtn = document.getElementById("fill-grid");
const manualResult = document.getElementById("manual-result");
const manualHex = document.getElementById("manual-hex");
const manualCopyBtn = document.getElementById("manual-copy-btn");

// Grid state
let gridCells = [];
let isMouseDown = false;
let paintMode = null; // null, 'fill', or 'erase'

/**
 * Setup drag and drop for file zones
 */
function setupDragAndDrop(dropZoneId, fileInputId, onFile) {
  const dropZone = document.getElementById(dropZoneId);
  const fileInput = document.getElementById(fileInputId);

  // Prevent default drag behaviors
  ["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  // Highlight drop zone when item is dragged over it
  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.add("drag-over");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.remove("drag-over");
    });
  });

  // Handle dropped files
  dropZone.addEventListener("drop", (e) => {
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFiles(files, onFile, dropZone);
    }
  });

  // Handle file input change
  fileInput.addEventListener("change", (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleFiles(files, onFile, dropZone);
    }
  });

  // Click to browse
  dropZone.addEventListener("click", (e) => {
    if (!e.target.classList.contains("browse-btn")) {
      fileInput.click();
    }
  });
}

/**
 * Handle multiple files upload
 */
async function handleFiles(files, callback, dropZone) {
  // Clear previous results
  resultsList.innerHTML = "";
  resultsContainer.style.display = "none";

  // Process all files
  const pngFiles = files.filter((file) => file.name.endsWith(".png"));

  if (pngFiles.length === 0) {
    alert("Please upload PNG files only");
    return;
  }

  dropZone.classList.add("has-file");

  for (const file of pngFiles) {
    try {
      await handleFile(file, callback);
    } catch (error) {
      console.error(`Error processing ${file.name}:`, error);
      addErrorItem(file.name, error.message);
    }
  }

  // Show results after all files are processed
  if (resultsList.children.length > 0) {
    resultsContainer.style.display = "block";
  }
}

/**
 * Handle single file upload
 */
async function handleFile(file, callback) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        await callback(file, e.target.result);
        resolve();
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Handle Icon file
 */
async function handleIconFile(file, data) {
  return new Promise((resolve, reject) => {
    const iconData = new Uint8Array(data);

    new PNG({ filterType: 4 }).parse(iconData, function (error, pngData) {
      if (error) {
        console.error(`Error parsing ${file.name}:`, error);
        reject(error);
        return;
      }

      try {
        const hex = convertIconToHex(pngData);
        addResultItem(file.name, data, hex);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });
}

/**
 * Add a result item to the results list
 */
function addResultItem(filename, imageData, hex) {
  const resultItem = document.createElement("div");
  resultItem.className = "result-item";

  // Create image element
  const img = document.createElement("img");
  img.className = "result-image";
  const blob = new Blob([imageData], { type: "image/png" });
  img.src = URL.createObjectURL(blob);

  // Create content container
  const content = document.createElement("div");
  content.className = "result-content";

  const filenameDiv = document.createElement("div");
  filenameDiv.className = "result-filename";
  filenameDiv.textContent = filename;

  const hexContainer = document.createElement("div");
  hexContainer.className = "result-hex-container";

  const hexDiv = document.createElement("div");
  hexDiv.className = "result-hex";
  hexDiv.textContent = hex;

  const copyBtn = document.createElement("button");
  copyBtn.className = "copy-btn";
  copyBtn.textContent = "Copy";
  copyBtn.onclick = () => copyToClipboard(hex, copyBtn);

  hexContainer.appendChild(hexDiv);
  hexContainer.appendChild(copyBtn);

  content.appendChild(filenameDiv);
  content.appendChild(hexContainer);

  resultItem.appendChild(img);
  resultItem.appendChild(content);

  resultsList.appendChild(resultItem);
}

/**
 * Add an error item to the results list
 */
function addErrorItem(filename, errorMessage) {
  const resultItem = document.createElement("div");
  resultItem.className = "result-item result-item-error";

  // Create error icon
  const errorIcon = document.createElement("div");
  errorIcon.className = "result-error-icon";
  errorIcon.textContent = "⚠️";

  // Create content container
  const content = document.createElement("div");
  content.className = "result-content";

  const filenameDiv = document.createElement("div");
  filenameDiv.className = "result-filename";
  filenameDiv.textContent = filename;

  const errorDiv = document.createElement("div");
  errorDiv.className = "result-error";
  errorDiv.textContent = errorMessage;

  content.appendChild(filenameDiv);
  content.appendChild(errorDiv);

  resultItem.appendChild(errorIcon);
  resultItem.appendChild(content);

  resultsList.appendChild(resultItem);
}

/**
 * Copy text to clipboard
 */
async function copyToClipboard(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    const originalText = button.textContent;
    button.textContent = "Copied!";
    button.classList.add("copied");

    setTimeout(() => {
      button.textContent = originalText;
      button.classList.remove("copied");
    }, 2000);
  } catch (err) {
    console.error("Failed to copy:", err);
    alert("Failed to copy to clipboard");
  }
}

/**
 * Initialize grid editor
 */
function initGridEditor() {
  // Create 8x8 grid of cells
  for (let i = 0; i < 64; i++) {
    const cell = document.createElement("div");
    cell.className = "grid-cell";
    cell.dataset.index = i;

    // Mouse events for drawing
    cell.addEventListener("mousedown", (e) => {
      e.preventDefault();
      isMouseDown = true;
      const isActive = cell.classList.contains("active");
      paintMode = isActive ? "erase" : "fill";
      toggleCell(cell);
    });

    cell.addEventListener("mouseenter", () => {
      if (isMouseDown) {
        if (paintMode === "fill") {
          cell.classList.add("active");
        } else if (paintMode === "erase") {
          cell.classList.remove("active");
        }
      }
    });

    cell.addEventListener("mouseup", () => {
      isMouseDown = false;
      paintMode = null;
    });

    gridEditor.appendChild(cell);
    gridCells.push(cell);
  }

  // Global mouse up to stop drawing
  document.addEventListener("mouseup", () => {
    isMouseDown = false;
    paintMode = null;
  });

  // Generate button
  generateBtn.addEventListener("click", generateHexFromGrid);

  // Clear button
  clearGridBtn.addEventListener("click", () => {
    gridCells.forEach((cell) => cell.classList.remove("active"));
    manualResult.style.display = "none";
  });

  // Fill button
  fillGridBtn.addEventListener("click", () => {
    gridCells.forEach((cell) => cell.classList.add("active"));
    manualResult.style.display = "none";
  });

  // Manual copy button
  manualCopyBtn.addEventListener("click", () => {
    copyToClipboard(manualHex.textContent, manualCopyBtn);
  });
}

/**
 * Toggle cell state
 */
function toggleCell(cell) {
  if (paintMode === "fill") {
    cell.classList.add("active");
  } else if (paintMode === "erase") {
    cell.classList.remove("active");
  } else {
    cell.classList.toggle("active");
  }
}

/**
 * Generate hex from grid
 */
function generateHexFromGrid() {
  const bits = gridCells.map((cell) =>
    cell.classList.contains("active") ? 1 : 0,
  );

  try {
    const hex = convertBitsToHex(bits);
    manualHex.textContent = hex;
    manualResult.style.display = "block";
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
}

/**
 * Initialize app
 */
function init() {
  // Setup drag and drop
  setupDragAndDrop("icon-drop-zone", "icon-file", handleIconFile);

  // Initialize grid editor
  initGridEditor();

  console.log("Web App initialized");
}

// Start the app when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
