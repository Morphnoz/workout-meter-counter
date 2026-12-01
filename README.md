# Musikhjälpen Meter Counter

A small local website for the exercise bike challenge. Riders enter how many meters they cycled, and the page shows the running total, the latest rides and a Top 3 list.

It runs entirely on one computer: no internet connection, database or accounts needed.

## Requirements

- Windows
- [Node.js](https://nodejs.org) version 18 or newer (the "LTS" download is fine)

That's all. The project has no other dependencies, so there is no `npm install` step.

## Start the counter

1. Install Node.js if you haven't already.
2. Double-click **`start.bat`**.
3. The counter opens in your browser at http://localhost:3000 after a couple of seconds.

Developers can also run `npm start` (or `node server.js`) from a terminal in this folder.

## Stop the counter

Close the black **Bike Meter Counter** window, or click in it and press **Ctrl + C**.

## Your data

- Every ride is saved to `data.json` in this folder as soon as it's added, so stopping and starting the counter keeps the total.
- To start over, click **Reset counter** at the bottom of the page and confirm. This removes all rides and cannot be undone.
- `data.json` is not committed to the repository, so each computer starts with its own empty counter.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Node.js is not installed" | Install Node.js from https://nodejs.org, then double-click `start.bat` again. |
| "Node.js 18 or newer is required" | Install the current LTS version from https://nodejs.org. |
| `EADDRINUSE` in the window | The counter is already running in another window. Use that one, or close it first. |
| Page says it can't reach the server | The black window was closed. Double-click `start.bat` again. |

To use a different port, run `set PORT=3001` before `node server.js` in a Command Prompt.

## Files

- `start.bat` – starts the server and opens the browser
- `server.js` – the local web server; stores rides in `data.json`
- `public/` – the web page (`index.html`, `style.css`, `app.js`)
