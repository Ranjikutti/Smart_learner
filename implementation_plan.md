# Implementation Plan: AI Document QA Engine (RAG)

This plan outlines the steps to add the "Document QA" feature, allowing users to upload a text document and ask the AI questions based strictly on that document.

## 1. Backend Modifications (Python/Flask)
**Files to change:** `backend/requirements.txt`, `backend/app.py`, `backend/.env.example`
- **Dependencies:** Add `google-generativeai` and `python-dotenv` for API key management.
- **State Management:** Add an in-memory dictionary or variable `uploaded_document_context` to store the text content of the uploaded document.
- **Endpoints:**
  - `POST /api/documents/upload`: Accepts a `.txt` file, decodes it to a UTF-8 string, and saves it in the backend memory.
  - `POST /api/documents/ask`: Accepts a JSON payload `{ "question": "..." }`. Constructs a rigid prompt combining the user's question and the `uploaded_document_context`. Sends this to `google.generativeai.GenerativeModel('gemini-pro')` and returns the response.

## 2. Frontend Modifications (React/Vite)
**Files to change:** `src/components/FocusBrowser.jsx`
- **UI Update:** Add a new button in the mode-switcher called "Doc Q&A".
- **Upload Interface:** When "Doc Q&A" mode is active, display an `<input type="file" accept=".txt" />` and an "Upload Document" button.
- **Chat Interface:** Once a document is successfully uploaded to the backend, display a chat input area and a response box.
- **API Integration:** Connect the React component to the new Flask endpoints via `fetch` requests, handling loading states and rendering the AI's response using standard text or Markdown.

## 3. Configuration
- The user will need to provide a Google Gemini API Key in a backend `.env` file for the RAG feature to function.

## Verification
- Run both backend and frontend servers.
- Upload a sample text file (e.g., a chapter of a textbook).
- Ask a specific question whose answer is only found in that text file.
- Verify the AI answers correctly and refuses to answer questions outside the provided context.
