# React Simcha Fund

React Simcha Fund is a demo neighborhood gift-fund application built with ASP.NET Core, EF Core, SQL Server, and a React/Vite front end.

The app helps track money that community members leave on account for future simcha gifts. When a family makes a simcha, the organizer can choose which contributors are participating, record their gift amounts, and have those amounts deducted from each person's balance.

## What It Does

- Tracks contributors, phone numbers, notes, and current balances.
- Records deposits when contributors add money to their account.
- Tracks simchas, gift descriptions, dates, gift costs, and contribution totals.
- Lets the organizer choose contributors for a simcha and enter contribution amounts.
- Shows each contributor's account history by combining deposits and simcha contributions.

## Project Structure

- `ReactSimchaFund.Web` contains the ASP.NET Core web API and React front end.
- `ReactSimchaFund.Web/ClientApp` contains the React/Vite application.
- `ReactSimchaFund.Data` contains the EF Core data context, entities, migrations, and repository classes.

All database code is intentionally kept in the data project. The web project calls repository classes from `ReactSimchaFund.Data`.

## Running Locally

1. Make sure SQL Server Express is running.
2. Apply migrations from the data project:

```powershell
cd ReactSimchaFund.Data
dotnet ef database update
```

3. Run the web project:

```powershell
cd ..\ReactSimchaFund.Web
dotnet watch run
```

In development, the backend starts the Vite front end automatically. The React app runs at `http://localhost:3000`, and the API runs at `http://localhost:5190`.

## AI Message Simulator

The server calls `https://api.lit-ai-demo.com/api/chat` with `llama3.1:8b`.
Set the course key in the web project's environment before starting it.

```powershell
$env:Ollama__CourseKey = "<your course key>"
dotnet watch run
```

Keep the key on the server and out of source control. The base URL can be overridden
with `Ollama__BaseUrl` if needed.

In the simulator, select a contributor and send a message such as
`Please deposit $50 into my account` or
`Please put me in for the Goldberg Kiddush for $10` (using an existing simcha's full name).
Recognized messages show a preview. Confirm to record the transaction or cancel to discard it.
Previews expire after ten minutes and can be used once. They are stored in server memory,
so restarting the server discards them and multiple server instances need shared storage.
The parser requires one numeric
amount and a unique, explicitly named simcha for contributions. Existing contributions
must be changed in the contribution editor.

The simulator uses the selected contributor ID as its identity. A real WhatsApp integration
would need authenticated sender verification and message deduplication before enabling writes.

## Notes For Students

This project intentionally keeps the C# code straightforward:

- Controllers directly create repositories.
- The data project owns EF Core code.
- The AI controller uses `async`/`await` for the Ollama HTTP request.
- The React UI uses custom CSS rather than Bootstrap.
