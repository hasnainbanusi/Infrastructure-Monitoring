
from flask import Flask, jsonify, render_template
import psutil
import time

app = Flask(__name__)

# Initialize monitoring
psutil.cpu_percent(interval=None)

# Network speed tracking
previous_network = psutil.net_io_counters()
previous_time = time.time()

# Server start time
server_start_time = time.time()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/metrics")
def metrics():

    global previous_network, previous_time

    cpu = psutil.cpu_percent(interval=0.5)

    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')

    network = psutil.net_io_counters()

    current_time = time.time()
    time_difference = current_time - previous_time

    upload_speed = (
        network.bytes_sent - previous_network.bytes_sent
    ) / time_difference

    download_speed = (
        network.bytes_recv - previous_network.bytes_recv
    ) / time_difference

    previous_network = network
    previous_time = current_time

    uptime_seconds = int(current_time - server_start_time)

    return jsonify({
        "cpu": cpu,
        "memory": memory.percent,
        "memory_used": round(memory.used / (1024 ** 3), 2),
        "memory_total": round(memory.total / (1024 ** 3), 2),
        "disk": disk.percent,

        "network_sent": network.bytes_sent,
        "network_received": network.bytes_recv,

        "upload_speed": round(upload_speed / (1024 ** 2), 3),
        "download_speed": round(download_speed / (1024 ** 2), 3),

        "uptime": uptime_seconds,

        "timestamp": time.strftime("%H:%M:%S")
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

