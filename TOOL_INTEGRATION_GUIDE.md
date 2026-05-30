# EduRank Tool Integration Guide

This guide explains how to take a tool you built locally (using standard HTML, CSS, and Node.js) and integrate it into the EduRank Next.js platform.

## The Core Concept
Because the platform is built on **Next.js**, you cannot just upload raw HTML or Express files. The system is split into two parts:
1. **The Codebase:** The actual React code and backend logic that runs the tool.
2. **The Database (Admin Panel):** The metadata that tells the website the tool exists, what category it belongs to, its icon, and its SEO details.

---

## Step 1: Migrate Frontend (HTML/CSS to React)

You need to convert your raw HTML/CSS into a Next.js page.

1. Navigate to your frontend tools directory: `src/app/tools/`
2. Create a new folder named exactly what you want the URL slug to be (e.g., `pdf-merger`).
3. Inside that new folder, create a file named `page.tsx`.
4. Copy your HTML into this file and wrap it in a React component. Remember to change all `class=""` attributes to `className=""`.

**Example (`src/app/tools/pdf-merger/page.tsx`):**
```tsx
// "use client"; // Required if your tool uses browser JavaScript like onClick events

// import "./tool-style.css"; // (Optional) You can import your custom CSS file here

// export default function PdfMergerTool() {
//   return (
//     <div className="container">
//        <h1>PDF Merger</h1>
       
//        {/* Your migrated HTML interface goes here */}
//        <div className="tool-interface">
//           <input type="file" />
//           <button className="btn btn-primary">Merge PDFs</button>
//        </div>
//     </div>
//   );
// }
```

---

## Step 2: Migrate Backend Logic (Node.js to Next.js API)

If your tool has a Node.js backend (Express server) to process files, calculate data, or connect to an AI, you must move it to Next.js API routes.

1. Navigate to the API directory: `src/app/api/`
2. Create a folder for your specific logic (e.g., `process-pdf`).
3. Inside it, create a `route.ts` file.

**Example (`src/app/api/process-pdf/route.ts`):**
```typescript
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  // 1. Get the data sent from your frontend page
  const data = await request.formData();
  
  // 2. Paste your Node.js processing logic here
  // const file = data.get('file');
  // ... do some processing ...

  // 3. Return the result back to the frontend
  return NextResponse.json({ success: true, message: "File processed successfully!" });
}
```
*Note: Your frontend React component (from Step 1) will use `fetch('/api/process-pdf', { method: 'POST' ... })` to communicate with this logic.*

---

## Step 3: Register Tool in Admin Panel (Crucial!)

Even though your code exists in the project, the website doesn't know it's there yet. You must register it so it generates cards, search results, and category distributions.

1. Start your local server: `npm run dev -- --hostname 127.0.0.1 --port 3000`
2. Open your browser to the Admin Panel: `http://127.0.0.1:3000/admin/tools/new`
3. Fill out the **Add New Tool** form.
4. **MOST IMPORTANT:** Make sure the **URL Slug** field in the admin panel EXACTLY matches the folder name you created in Step 1 (e.g., `pdf-merger`).
5. Assign a Category, Icon, Accent Color, and SEO Data.
6. Check the **Active** box and click **Publish Tool**.

As soon as you click Publish, the system will instantly generate premium tool cards on the main website, and clicking them will route the user to the code you wrote in Step 1!
