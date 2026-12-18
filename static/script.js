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
        animation: {
            duration: 400
        },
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


function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${days}d ${hours}h ${minutes}m ${secs}s`;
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

        updateMetric(
            receivedElement,
            formatBytes(data.network_received)
        );
	updateMetric(
	    document.getElementById("upload-speed"),
	    data.upload_speed.toFixed(3) + " MB/s"
	);

	updateMetric(
	    document.getElementById("download-speed"),
	    data.download_speed.toFixed(3) + " MB/s"
	);

	updateMetric(
	    document.getElementById("uptime"),
	    formatUptime(data.uptime)
	);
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

