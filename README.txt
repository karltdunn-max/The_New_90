THE NEW 90 - how to run and publish
1. Unzip the folder. Double-click index.html to open it in Chrome, Edge, Safari or Firefox. Pages: index (3D body), foods, supplements, videos.
2. To publish: upload the whole folder (keep the folder structure) to any web host, GitHub Pages, Netlify or Cloudflare Pages.
3. Before launch, edit:
   - Footer line "Dr. [Your Name], [Practice Name]" on all four pages.
   - assets/data.js: all medical text, and DOCTOR_PICKS (paste YouTube video IDs).
   - Have a clinician review every claim. Cancer numbers are ACS 2026 estimates; check for newer releases.
4. The 3D organs are built in code (assets/body.js). A 3D artist can replace any organ with a licensed glTF model.
5. Fonts load from Google Fonts; three.js is included in vendor/ so the 3D works offline.
