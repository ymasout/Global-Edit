# Global Edit

**A powerful and intuitive tool for performing bulk find-and-replace operations across your documents with precision and control.**

## About The Project

Global Edit is a web-based application designed to streamline the process of making widespread text changes across multiple files. Whether you're refactoring code, updating terminology in documentation, or correcting a recurring mistake in reports, Global Edit provides a safe and efficient interface to manage these changes.

It moves beyond a simple "replace all" by presenting every potential change for user review, complete with contextual snippets. This ensures that you have the final say on every modification, preventing accidental or unintended alterations.

## Key Features

*   **Folder-Based Searching:** Target your edits by selecting a specific folder to operate on.
*   **Interactive Review Panel:** All potential changes are displayed in a clean, organized "accordion" view, grouped by file.
*   **Granular Control:**
    *   Approve or reject changes individually.
    *   Use "Select All" checkboxes to approve all changes within a specific file or across the entire result set.
*   **Contextual Snippets:** Each potential change is shown with its surrounding text, clearly highlighting the exact term to be replaced, so you always know the context.
*   **Live Data Simulation:** The app simulates a file system in memory, allowing you to see the effects of your changes in real-time within the session.
*   **Bilingual Interface:** Fully localized for both English and Chinese, with a simple switcher.

## Built With

*   [Next.js](https://nextjs.org/) - React Framework
*   [TypeScript](https://www.typescriptlang.org/) - Typed JavaScript
*   [Tailwind CSS](https://tailwindcss.com/) - Utility-First CSS Framework
*   [ShadCN/UI](https://ui.shadcn.com/) - Re-usable components
*   [Framer Motion](https://www.framer.com/motion/) - Animations

## How It Works

1.  **Select a Folder:** Choose the folder containing the files you want to edit.
2.  **Enter Search and Replace Terms:** Specify the text you want to find and what you want to replace it with. Leaving "Replace with" empty will delete the found term.
3.  **Start Batch Edit:** The app searches through the files and presents all matches.
4.  **Review Changes:** Examine the list of potential changes. Each match is presented with context.
5.  **Confirm & Apply:** Use the checkboxes to select the changes you want to make. You can select individual changes, all changes in a file, or all changes at once.
6.  **Apply Changes:** Click the "Apply" button to perform the replacement on all your selected items. Your files are now updated for the current session!
