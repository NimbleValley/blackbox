const controlPanel = document.getElementById('control-panel');

const startButton = document.getElementById("start-button");
startButton.addEventListener('click', () => {
    console.warn("Beginning recording...");
    controlPanel.style.backgroundColor = "rgb(0, 100, 0)";
});

const stopButton = document.getElementById("stop-button");
stopButton.addEventListener('click', () => {
    controlPanel.style.backgroundColor = "rgb(39, 39, 39)";
});

//./mjpg_streamer   -i "./input_uvc.so -n -f 30 -r 1080x720"   -o "./output_http.so -w ./www -p 8080"
