# BloodConnect – Blood Donor & Emergency Blood Availability Portal

A responsive college-project prototype built with HTML, CSS, JavaScript, Node.js, Express and SQLite.

## Run on Windows 10/11

1. Install Node.js (LTS) from https://nodejs.org/
2. Extract this ZIP folder.
3. Open the folder in Google Antigravity.
4. Open the integrated terminal in the project folder.
5. Run:

   ```bash
   npm install
   npm start
   ```

6. Open http://localhost:3000 in your browser.

The SQLite database `bloodconnect.db` is created automatically on first run.

## Included features

- Donor registration (18+ validation)
- Search donors by blood group and city
- Emergency blood request submission
- Recent request list and basic dashboard counts
- SQLite persistence

## Important project limitations

This is an educational prototype, not a verified emergency medical service. It has no login, identity verification, donor consent workflow, SMS/WhatsApp notifications, hospital integration, or medical eligibility checks. Do not publish real donor phone numbers or rely on this prototype for an actual emergency. Add authentication, consent, privacy controls, secure deployment and medical/hospital verification before any real-world use.

## Suggested Antigravity task

Ask Antigravity to inspect the entire project, run it, fix errors, improve accessibility and mobile responsiveness, and add a secure admin login with role-based access. Do not remove the existing donor and emergency request workflows.
