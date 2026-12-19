# Real-Time Infrastructure Monitoring Dashboard

A lightweight web-based Linux monitoring project built with Python,
Flask, psutil, HTML, CSS, JavaScript, and Chart.js.

> **Current status:** The core dashboard has been implemented and
> verified in the browser. It displays live CPU, RAM, disk, and
> cumulative network-counter values. The browser refreshes the metrics
> every two seconds. Network throughput (MB/s), server uptime, Docker
> monitoring, and alerts are future enhancements.

## Table of Contents

-   [Overview](#overview)
-   [Features](#features)
-   [Technology Stack](#technology-stack)
-   [Architecture](#architecture)
-   [Project Structure](#project-structure)
-   [Prerequisites](#prerequisites)
-   [Installation](#installation)
-   [Application Source Code](#application-source-code)
-   [Run the Application](#run-the-application)
-   [Test the API](#test-the-api)
-   [How Live Updates Work](#how-live-updates-work)
-   [Metric Details](#metric-details)
-   [Troubleshooting](#troubleshooting)
-   [Limitations](#limitations)
-   [Roadmap](#roadmap)
-   [DevOps Skills](#devops-skills)
-   [Production and Security Notes](#production-and-security-notes)

## Overview

This project collects resource statistics from the Linux environment
running the Flask backend and presents them in a browser dashboard.

The Flask backend uses `psutil` to read operating-system metrics and
exposes them as JSON through an HTTP endpoint. JavaScript calls this
endpoint every two seconds and updates the dashboard without reloading
the page.

### Project objectives

1.  Collect real system metrics from Linux.
2.  Expose metrics through a Flask API.
3.  Display metrics in a clean browser interface.
4.  Automatically refresh values and charts.
5.  Practice API development, frontend/backend integration, and
    troubleshooting.

## Features

  -----------------------------------------------------------------------
  Feature                 Description             Status
  ----------------------- ----------------------- -----------------------
  CPU usage               CPU utilization         Implemented
                          percentage              

  Memory usage            RAM percentage, used    Implemented
                          and total memory        

  Disk usage              Usage percentage of     Implemented
                          Linux root filesystem   
                          `/`                     

  Network counters        Cumulative bytes        Implemented
                          received, displayed in  
                          MB                      

  CPU chart               Recent CPU readings     Implemented
                          plotted with Chart.js   

  Automatic refresh       Browser fetches metrics Implemented
                          every two seconds       

  Network speed           Upload/download rate in Planned
                          MB/s                    

  Server uptime           Host uptime display     Planned

  Docker monitoring       Container names, states Planned
                          and resource usage      

  Alerts                  CPU/RAM threshold       Planned
                          warnings                
  -----------------------------------------------------------------------

## Technology Stack

  Technology       Purpose
  ---------------- -----------------------------------------
  Python 3         Backend language
  Flask            Web server and JSON API
  psutil           Operating-system metrics
  HTML5            Dashboard structure
  CSS3             Dashboard styling and responsive layout
  JavaScript       API polling and dynamic updates
  Chart.js         CPU line chart
  Debian on WSL2   Local Linux environment
  curl             API testing

Chart.js is currently loaded from a public CDN, so the browser needs
internet access to download it.

## Architecture

``` text
+-------------------------------+
|          Web Browser          |
|  HTML + CSS + JavaScript      |
|  Metric cards + CPU chart     |
+---------------+---------------+
                |
                | GET /api/metrics
                | every 2 seconds
                v
+-------------------------------+
|           Flask App           |
|       / and /api/metrics      |
+---------------+---------------+
                |
                | psutil calls
                v
+-------------------------------+
|        Linux Environment      |
|     CPU | RAM | Disk | Network|
+-------------------------------+
```

### Request and data flow

1.  The browser requests `http://127.0.0.1:5000/`.
2.  Flask renders `templates/index.html`.
3.  The browser loads the CSS and JavaScript files.
4.  JavaScript requests `GET /api/metrics`.
5.  Flask reads current system metrics using psutil.
6.  Flask returns a JSON response.
7.  JavaScript updates metric values, progress bars, timestamp, and CPU
    chart.
8.  The JavaScript timer repeats the request every two seconds.

## Project Structure

``` text
devops/
├── app.py                  # Flask backend and metrics API
├── venv/                   # Isolated Python environment
├── templates/
│   └── index.html          # Dashboard HTML
└── static/
    ├── style.css           # Dashboard styles
    └── script.js           # API polling and UI updates
```

-   `app.py`: Defines Flask routes and collects metrics.
-   `templates/`: Stores HTML templates rendered by Flask.
-   `static/`: Stores CSS and JavaScript assets.
-   `venv/`: Holds project-specific Python packages. Do not normally
    commit this directory to Git.

## Prerequisites

-   Windows with WSL2.
-   Debian running in WSL2.
-   Python 3 and pip.
-   Python virtual-environment support.
-   A modern browser.
-   Browser internet access for the Chart.js CDN.

Check Python:

``` bash
python3 --version
```

Check pip:

``` bash
pip3 --version
```

If venv support is missing on Debian:

``` bash
sudo apt update
sudo apt install python3-venv python3-pip
```

## Installation

### 1. Create or enter the project directory

The working project location used during development was
`/mnt/e/docker/devops`.

``` bash
mkdir -p /mnt/e/docker/devops
cd /mnt/e/docker/devops
```

Create the frontend directories:

``` bash
mkdir -p templates static
```

### 2. Create a virtual environment

``` bash
python3 -m venv venv
```

A virtual environment isolates this project's Python dependencies from
system-wide packages and other projects.

Activate it:

``` bash
source venv/bin/activate
```

The terminal prompt should show `(venv)`.

### 3. Install dependencies

``` bash
pip install flask psutil
```

Verify installed packages:

``` bash
pip list
```

### 4. Create or edit project files

``` bash
nano app.py
nano templates/index.html
nano static/style.css
nano static/script.js
```

Nano save sequence: `Ctrl + O`, press `Enter`, then `Ctrl + X`.

## Application Source Code

### Backend --- `app.py`

``` python
from flask import Flask, jsonify, render_template
import psutil
import time

app = Flask(__name__)

# Initialize CPU measurement.
psutil.cpu_percent(interval=None)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/metrics")
def metrics():
    cpu = psutil.cpu_percent(interval=0.5)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    network = psutil.net_io_counters()

    return jsonify({
        "cpu": cpu,
        "memory": memory.percent,
        "memory_used": round(memory.used / (1024 ** 3), 2),
        "memory_total": round(memory.total / (1024 ** 3), 2),
        "disk": disk.percent,
        "network_sent": network.bytes_sent,
        "network_received": network.bytes_recv,
        "timestamp": time.strftime("%H:%M:%S")
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
```

#### Backend explanation

-   `Flask(__name__)` creates the Flask application.
-   `psutil.cpu_percent(interval=None)` initializes CPU measurement.
-   `@app.route("/")` maps the homepage URL to `home()`.
-   `render_template("index.html")` renders the HTML template.
-   `@app.route("/api/metrics")` exposes the metrics API.
-   `psutil.cpu_percent(interval=0.5)` samples CPU usage over a
    half-second interval.
-   `psutil.virtual_memory()` returns RAM statistics.
-   `psutil.disk_usage("/")` returns usage statistics for the Linux root
    filesystem.
-   `psutil.net_io_counters()` returns cumulative network byte counters.
-   `jsonify()` returns the metrics dictionary as JSON.
-   `host="0.0.0.0"` makes the development server listen on available
    interfaces.
-   `port=5000` selects TCP port 5000.
-   `debug=True` enables development debugging and must not be used in
    production.

### HTML --- `templates/index.html`

``` html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Infrastructure Monitor</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <link rel="stylesheet" href="/static/style.css">
</head>
<body>

<div class="container">
    <header>
        <div>
            <h1>Infrastructure Monitor</h1>
            <p>Real-time Linux server monitoring</p>
        </div>
        <span class="status">● SYSTEM ONLINE</span>
    </header>

    <section class="cards">
        <div class="card">
            <h3>CPU Usage</h3>
            <div class="value" id="cpu">--%</div>
            <div class="bar"><div id="cpu-bar"></div></div>
        </div>

        <div class="card">
            <h3>Memory Usage</h3>
            <div class="value" id="memory">--%</div>
            <div class="bar"><div id="memory-bar"></div></div>
            <p id="memory-details">-- / -- GB</p>
        </div>

        <div class="card">
            <h3>Disk Usage</h3>
            <div class="value" id="disk">--%</div>
            <div class="bar"><div id="disk-bar"></div></div>
        </div>

        <div class="card">
            <h3>Network Received</h3>
            <div class="value" id="received">--</div>
            <p>Total received</p>
        </div>
    </section>

    <section class="chart-card">
        <h2>CPU Activity</h2>
        <canvas id="cpuChart"></canvas>
    </section>

    <footer>
        Last updated: <span id="timestamp">Waiting...</span>
        <span>Auto refresh: 2 seconds</span>
    </footer>
</div>

<script src="/static/script.js"></script>
</body>
</html>
```

#### HTML explanation

-   The header displays the dashboard title and a static online label.
-   The cards section contains CPU, memory, disk, and network values.
-   Element IDs such as `cpu`, `memory`, and `disk` let JavaScript
    update the values.
-   The progress-bar child elements are updated by changing their CSS
    width.
-   The `cpuChart` canvas is used by Chart.js.
-   The footer displays the last API timestamp and refresh interval.

### CSS --- `static/style.css`

``` css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    background: #0b1120;
    color: #e2e8f0;
    font-family: Arial, sans-serif;
    padding: 35px;
}

.container {
    max-width: 1200px;
    margin: auto;
}

header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 35px;
}

header h1 {
    font-size: 28px;
    margin-bottom: 8px;
}

header p {
    color: #94a3b8;
}

.status {
    color: #22c55e;
    background: #123524;
    padding: 10px 16px;
    border-radius: 20px;
    font-size: 12px;
}

.cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 25px;
}

.card, .chart-card {
    background: #151f32;
    border: 1px solid #263449;
    border-radius: 12px;
    padding: 24px;
}

.card h3 {
    color: #94a3b8;
    font-size: 14px;
    margin-bottom: 22px;
}

.value {
    font-size: 32px;
    font-weight: bold;
    margin-bottom: 20px;
}

.bar {
    height: 7px;
    background: #263449;
    border-radius: 10px;
    overflow: hidden;
}

.bar div {
    height: 100%;
    width: 0%;
    background: #38bdf8;
    transition: width 0.5s ease;
}

.card p {
    color: #94a3b8;
    font-size: 12px;
    margin-top: 12px;
}

.chart-card h2 {
    font-size: 18px;
    margin-bottom: 20px;
}

.chart-card {
    height: 350px;
}

footer {
    display: flex;
    justify-content: space-between;
    color: #94a3b8;
    font-size: 12px;
    margin-top: 25px;
}

@media (max-width: 900px) {
    .cards {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 550px) {
    body {
        padding: 15px;
    }

    .cards {
        grid-template-columns: 1fr;
    }

    header {
        align-items: flex-start;
        gap: 15px;
        flex-direction: column;
    }
}
```

#### CSS explanation

-   The global selector resets default margins and padding and uses
    `border-box`.
-   The body sets the dark background and base typography.
-   CSS Grid arranges the four metric cards.
-   Media queries make the layout responsive on smaller screens.
-   The progress-bar fill uses a CSS width transition for smoother
    changes.
-   The chart card provides a fixed-height area for the graph.

### JavaScript --- `static/script.js`

``` javascript
const cpuElement = document.getElementById("cpu");
const memoryElement = document.getElementById("memory");
const diskElement = document.getElementById("disk");
const receivedElement = document.getElementById("received");

const chartContext = document.getElementById("cpuChart");

const cpuChart = new Chart(chartContext, {
    type: "line",
    data: {
        labels: [],
        datasets: [{
            label: "CPU Usage (%)",
            data: [],
            borderColor: "#38bdf8",
            backgroundColor: "rgba(56, 189, 248, 0.12)",
            fill: true,
            tension: 0.4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        scales: {
            y: {
                min: 0,
                max: 100,
                ticks: { color: "#94a3b8" },
                grid: { color: "#263449" }
            },
            x: {
                ticks: { color: "#94a3b8" },
                grid: { display: false }
            }
        },
        plugins: {
            legend: {
                labels: { color: "#e2e8f0" }
            }
        }
    }
});

function updateMetric(element, value) {
    element.textContent = value;
}

function updateBar(id, value) {
    document.getElementById(id).style.width = value + "%";
}

function formatBytes(bytes) {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

async function fetchMetrics() {
    try {
        const response = await fetch("/api/metrics");

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        updateMetric(cpuElement, data.cpu.toFixed(1) + "%");
        updateMetric(memoryElement, data.memory.toFixed(1) + "%");
        updateMetric(diskElement, data.disk.toFixed(1) + "%");

        updateMetric(receivedElement, formatBytes(data.network_received));

        document.getElementById("memory-details").textContent =
            data.memory_used + " / " + data.memory_total + " GB";

        updateBar("cpu-bar", data.cpu);
        updateBar("memory-bar", data.memory);
        updateBar("disk-bar", data.disk);

        document.getElementById("timestamp").textContent =
            data.timestamp;

        cpuChart.data.labels.push(data.timestamp);
        cpuChart.data.datasets[0].data.push(data.cpu);

        if (cpuChart.data.labels.length > 20) {
            cpuChart.data.labels.shift();
            cpuChart.data.datasets[0].data.shift();
        }

        cpuChart.update();

    } catch (error) {
        console.error("Monitoring error:", error);
    }
}

fetchMetrics();
setInterval(fetchMetrics, 2000);
```

#### JavaScript explanation

-   `getElementById()` selects dashboard elements that need updating.
-   `new Chart()` creates a CPU line chart.
-   `fetchMetrics()` sends an HTTP request to the metrics endpoint.
-   `response.json()` parses the API response.
-   `textContent` updates visible metric values.
-   `updateBar()` updates progress-bar widths.
-   `formatBytes()` converts cumulative received bytes into megabytes.
-   The chart stores timestamp labels and CPU readings.
-   The chart retains at most 20 readings by removing the oldest point.
-   `cpuChart.update()` redraws the chart.
-   `setInterval(fetchMetrics, 2000)` schedules another request every
    2,000 milliseconds.

## Run the Application

Open a Debian terminal and run these commands:

``` bash
cd /mnt/e/docker/devops
```

``` bash
source venv/bin/activate
```

``` bash
python3 app.py
```

Open the dashboard:

``` text
http://127.0.0.1:5000
```

To stop Flask, return to its terminal and press `Ctrl + C`.

If using a new terminal, activate the virtual environment again before
running the app.

## Test the API

Keep Flask running. Open a second terminal and run:

``` bash
curl http://127.0.0.1:5000/api/metrics
```

Example response captured during development:

``` json
{
  "cpu": 15.8,
  "disk": 2.0,
  "memory": 34.0,
  "memory_total": 7.7,
  "memory_used": 2.61,
  "network_received": 2487347,
  "network_sent": 2349492,
  "timestamp": "18:23:27"
}
```

These are sample readings, not fixed values. Actual metrics change with
system activity.

A successful response confirms that Flask can call psutil and return
metrics as JSON.

## How Live Updates Work

The key JavaScript line is:

``` javascript
setInterval(fetchMetrics, 2000);
```

The delay is in milliseconds:

-   1,000 ms = 1 second.
-   2,000 ms = 2 seconds.
-   5,000 ms = 5 seconds.

The browser periodically requests the API; it does not reload the whole
page.

The CPU function uses `psutil.cpu_percent(interval=0.5)`, so each API
request waits for a half-second CPU sampling interval before returning
its response.

## Metric Details

### CPU

CPU percentage represents processor utilization measured over the
sampling interval. It can change as processes perform work.

### Memory

The API returns memory percentage, used memory, and total memory. The
code divides byte values by `1024 ** 3`, which is technically GiB,
although the current UI labels it GB.

### Disk

`psutil.disk_usage("/")` reports disk utilization for the Linux root
filesystem visible to the process. Under WSL2 this is the Linux
filesystem, not a complete Windows disk inventory.

### Network

`psutil.net_io_counters()` returns cumulative bytes sent and received.
The current UI converts total received bytes into MB.

**Important:** This is not a live network speed measurement. To
calculate MB/s, a future version must compare two counter readings and
divide the byte difference by the elapsed time.

## Troubleshooting

### `python: command not found`

Use Python 3:

``` bash
python3 app.py
```

If necessary, activate the virtual environment first:

``` bash
source venv/bin/activate
```

### Homepage returns 404

Check that `app.py` contains:

``` python
@app.route("/")
def home():
    return render_template("index.html")
```

Confirm that the template exists at `templates/index.html`.

### Metrics endpoint returns 404

Check that the `/api/metrics` route exists and Flask is running on port
5000. Test it with:

``` bash
curl http://127.0.0.1:5000/api/metrics
```

### Dashboard opens but values remain `--`

1.  Confirm Flask is running.
2.  Test the API with curl.
3.  Open browser Developer Tools.
4.  Check the Console for JavaScript errors.
5.  Check the Network tab for the `/api/metrics` request.
6.  Confirm `static/script.js` loaded successfully.

### CPU chart is missing

Chart.js is loaded from a CDN. The browser needs internet access to
retrieve it. Check browser console and network errors.

### JavaScript entered at the Bash prompt

This is JavaScript:

``` javascript
setInterval(fetchMetrics, 2000);
```

It belongs in `static/script.js`, not in the Linux terminal. Open the
file with:

``` bash
nano static/script.js
```

### Port 5000 is already in use

A previous Flask process may still be running. Stop it using `Ctrl + C`
in its terminal before starting another instance. If the original
terminal is unavailable, identify the process using the port before
stopping anything.

## Current Limitations

-   Flask uses its development server and debug mode.
-   The metrics endpoint has no authentication or access control.
-   Network display shows cumulative received bytes, not transfer speed.
-   Server uptime is not displayed yet.
-   Docker containers are not monitored yet.
-   CPU and RAM threshold alerts are not configured.
-   There is no dedicated API connection-status indicator.
-   Chart.js is loaded from an external CDN.
-   The application has not yet been containerized.

## Roadmap

### Phase 2 --- System metrics improvements

-   Calculate download speed in MB/s.
-   Calculate upload speed in MB/s.
-   Display server uptime.
-   Add useful host/system information.

### Phase 3 --- Docker monitoring

-   List containers.
-   Display container names and states.
-   Add container CPU and memory information where available.
-   Handle Docker socket permissions securely.

### Phase 4 --- Alerts and reliability

-   Configure CPU and memory thresholds.
-   Display warning and critical states.
-   Show API connection failures clearly.
-   Improve error handling and refresh behavior.

### Phase 5 --- Containerized deployment

-   Add `requirements.txt`.
-   Create a production-oriented Dockerfile.
-   Add Docker Compose configuration.
-   Use a production WSGI server such as Gunicorn.
-   Disable Flask debug mode.
-   Document ports, volumes, permissions, and deployment checks.

## DevOps Skills Demonstrated

-   Linux command-line navigation and file management.
-   Python virtual environments and dependency installation.
-   Flask backend and HTTP API development.
-   Linux system metric collection with psutil.
-   JSON API testing with curl.
-   Frontend/backend integration.
-   Browser polling and dynamic interface updates.
-   CPU metric visualization with Chart.js.
-   Application log reading and troubleshooting.
-   Organizing a small application into backend, templates, and static
    assets.

## Production and Security Notes

This project is currently a local learning application. Before deploying
it beyond a trusted development environment:

-   Disable Flask debug mode.
-   Use a production WSGI server such as Gunicorn.
-   Do not expose the metrics endpoint publicly without access controls.
-   Restrict network access to the monitoring service.
-   Avoid exposing sensitive host or container details to
    unauthenticated users.
-   Track dependencies in a requirements file and keep them updated.
-   Review permissions carefully before granting an application access
    to the Docker socket.

## Project Completion Checklist

-   [x] Created project directory structure.
-   [x] Created and activated a Python virtual environment.
-   [x] Installed Flask and psutil.
-   [x] Implemented the Flask homepage route.
-   [x] Implemented the `/api/metrics` endpoint.
-   [x] Collected CPU, RAM, disk, and network counters.
-   [x] Created the HTML dashboard.
-   [x] Styled the dashboard with CSS.
-   [x] Implemented JavaScript API polling.
-   [x] Added CPU chart visualization.
-   [x] Tested the API using curl.
-   [x] Opened the dashboard and verified live tracking.
-   [ ] Added live upload/download throughput.
-   [ ] Added server uptime.
-   [ ] Added Docker container monitoring.
-   [ ] Added alerts.
-   [ ] Containerized the application for production-style deployment.

------------------------------------------------------------------------

**Project:** Real-Time Infrastructure Monitoring Dashboard\
**Environment:** Debian on WSL2\
**Project directory:** `/mnt/e/docker/devops`\
**Dashboard:** `http://127.0.0.1:5000`\
**Metrics API:** `http://127.0.0.1:5000/api/metrics`
