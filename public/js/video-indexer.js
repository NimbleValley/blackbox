const recordingsContainer = document.getElementById('recordings-container');

var recordings = [];

setInterval(function () {
    fetch('../recordings.json')
        .then((response) => response.json())
        .then((json) => checkForUpdates(json));
}, 2000);

function checkForUpdates(json) {
    if (recordings.length != json.recordings.length) {
        recordings = json.recordings;
        updateRecordingsUI();
    }
}

function updateRecordingsUI() {
    recordingsContainer.innerHTML = '';

    for (let i = recordings.length - 1; i >= 0; i--) {
        let tempVideoContainer = document.createElement('div');
        tempVideoContainer.className = 'video-container';
        let tempVideo = document.createElement('video');
        tempVideo.innerHTML = `<source src="/video-dump/${recordings[i]}" type="video/mp4" />`;
        tempVideo.controls = true;
        tempVideoContainer.appendChild(tempVideo);
        let tempDeleteButton = document.createElement('button');
        tempDeleteButton.className = 'delete-button';
        tempDeleteButton.innerText = 'Delete';
        tempDeleteButton.addEventListener('click', function() {
            if(confirm(`Are you sure you wish to delete ${recordings[i]}?`)) {
                deleteVideo(recordings[i]);
            }
        });
        tempVideoContainer.appendChild(tempDeleteButton);
        recordingsContainer.appendChild(tempVideoContainer);
    }
}

function deleteVideo(filename) {
    fetch(`/delete-video/${filename}`, {
        method: 'DELETE'
    })
        .then(res => {
            if (res.ok) {
                alert(`Deleted ${filename}`);
                location.reload(); // or dynamically remove from DOM
            } else {
                alert('Failed to delete video.');
            }
        });
}