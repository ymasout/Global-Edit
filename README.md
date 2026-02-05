# 全局编辑 (Global Edit)

**一个功能强大且直观的工具，可以跨文档精确、可控地执行批量查找和替换操作。**

## 关于项目

Global Edit 是一款网页应用，旨在简化跨多个文件进行大范围文本更改的流程。无论您是在重构代码、更新文档术语，还是纠正报告中反复出现的错误，Global Edit 都提供了一个安全高效的界面来管理这些变更。

它超越了简单的“全部替换”，通过将每个潜在的变更连同上下文片段一起呈现给用户审查，确保您对每一次修改都拥有最终决定权，从而防止意外或非预期的改动。

## 主要功能

*   **基于文件夹的搜索：** 通过选择特定文件夹来精确定位您的编辑范围。
*   **交互式审查面板：** 所有潜在的变更都以清晰、有组织的“手风琴”视图显示，并按文件分组。
*   **精细的控制粒度：**
    *   可单独批准或拒绝变更。
    *   使用“全选”复选框来批准特定文件或整个结果集中的所有变更。
*   **上下文片段：** 每个潜在的变更都会连同其周围文本一起显示，并清晰高亮待替换的词语，让您始终了解上下文。
*   **实时数据模拟：** 应用在内存中模拟文件系统，让您可以在当前会话中实时查看变更效果。
*   **双语界面：** 完全本地化，支持中英文，并提供简单的切换器。

## 技术栈

*   [Next.js](https://nextjs.org/) - React 框架
*   [TypeScript](https://www.typescriptlang.org/) - 类型化的 JavaScript
*   [Tailwind CSS](https://tailwindcss.com/) - 原子化 CSS 框架
*   [ShadCN/UI](https://ui.shadcn.com/) - 可重用组件库
*   [Framer Motion](https://www.framer.com/motion/) - 动画库

## 如何使用

1.  **选择文件夹：** 选择包含您要编辑的文件的文件夹。
2.  **输入查找和替换词条：** 指定您要查找的文本以及要替换成的内容。将“替换为”留空将删除找到的词条。
3.  **开始批量编辑：** 应用会搜索文件并呈现所有匹配项。
4.  **审查变更：** 检查潜在变更的列表。每个匹配项都会附带上下文。
5.  **确认并应用：** 使用复选框选择您要进行的变更。您可以选择单个变更、文件中的所有变更或一次性选择所有变更。
6.  **应用变更：** 点击“应用”按钮，对所有选定项目执行替换。您的文件现在已在当前会话中更新！

---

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
